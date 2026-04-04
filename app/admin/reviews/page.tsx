"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { createBrowserClient } from "@supabase/ssr";
import toast, { Toaster } from "react-hot-toast";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface Course {
  id: string;
  title: string;
  subtitle: string | null;
  instructor_id: string | null;
  created_at: string;
  instructor?: {
    full_name: string;
  };
  modules_count?: number;
  lessons_count?: number;
}

export default function AdminReviewsPage() {
  const { userId } = useAuth();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<Course[]>([]);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    async function checkAdmin() {
      if (!userId) {
        router.push("/sign-in");
        return;
      }

      const { data: userData } = await supabase
        .from("users")
        .select("role")
        .eq("id", userId)
        .single();

      if (userData?.role !== "admin") {
        router.push("/dashboard");
        return;
      }

      setIsAdmin(true);
      fetchPendingCourses();
    }

    checkAdmin();
  }, [userId, router]);

  async function fetchPendingCourses() {
    try {
      // Get courses pending review
      const { data: coursesData, error } = await supabase
        .from("courses")
        .select(`
          id,
          title,
          subtitle,
          instructor_id,
          created_at,
          instructor:users!inner(full_name)
        `)
        .eq("review_requested", true)
        .eq("is_published", false)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Get module and lesson counts
      const coursesWithCounts = await Promise.all(
        (coursesData || []).map(async (course: any) => {
          const { count: modulesCount } = await supabase
            .from("modules")
            .select("*", { count: "exact", head: true })
            .eq("course_id", course.id);

          const { count: lessonsCount } = await supabase
            .from("lessons")
            .select("*", { count: "exact", head: true })
            .eq("course_id", course.id);

          return {
            ...course,
            modules_count: modulesCount || 0,
            lessons_count: lessonsCount || 0,
          };
        })
      );

      setCourses(coursesWithCounts);
    } catch (error) {
      console.error("Error fetching pending courses:", error);
      toast.error("Failed to load pending reviews");
    } finally {
      setLoading(false);
    }
  }

  async function handleApprove(courseId: string) {
    if (!confirm("Are you sure you want to approve this course? It will be published.")) {
      return;
    }

    setProcessing(courseId);
    try {
      // Update course to published
      const { error } = await supabase
        .from("courses")
        .update({
          is_published: true,
          review_requested: false,
        })
        .eq("id", courseId);

      if (error) throw error;

      // Trigger the platform-auto workflow via API
      try {
        await fetch("/api/agents/platform-auto", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "review_course",
            payload: { courseId, approved: true },
          }),
        });
      } catch (apiError) {
        console.error("API call failed:", apiError);
        // Continue anyway - course is already published
      }

      setCourses(courses.filter((c) => c.id !== courseId));
      toast.success("Course approved and published!");
    } catch (error) {
      console.error("Error approving course:", error);
      toast.error("Failed to approve course");
    } finally {
      setProcessing(null);
    }
  }

  async function handleReject() {
    if (!selectedCourse || !rejectReason.trim()) {
      toast.error("Please provide a reason for rejection");
      return;
    }

    setProcessing(selectedCourse.id);
    try {
      // Update course review status
      const { error } = await supabase
        .from("courses")
        .update({
          review_requested: false,
        })
        .eq("id", selectedCourse.id);

      if (error) throw error;

      // Send feedback email via API
      try {
        await fetch("/api/agents/platform-auto", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "review_course",
            payload: {
              courseId: selectedCourse.id,
              approved: false,
              feedback: rejectReason,
            },
          }),
        });
      } catch (apiError) {
        console.error("API call failed:", apiError);
        // Continue anyway
      }

      setCourses(courses.filter((c) => c.id !== selectedCourse.id));
      setRejectModalOpen(false);
      setSelectedCourse(null);
      setRejectReason("");
      toast.success("Course rejected and feedback sent to instructor");
    } catch (error) {
      console.error("Error rejecting course:", error);
      toast.error("Failed to reject course");
    } finally {
      setProcessing(null);
    }
  }

  const openRejectModal = (course: Course) => {
    setSelectedCourse(course);
    setRejectModalOpen(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0f1a] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#00d4aa]"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0a0f1a]">
      <Toaster position="top-right" />

      <div className="p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Pending Reviews</h1>
          <p className="text-gray-400 mt-2">Courses awaiting content review</p>
        </div>

        {/* Courses Grid */}
        {courses.length === 0 ? (
          <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-12 text-center">
            <svg
              className="w-16 h-16 text-gray-600 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h3 className="text-xl font-semibold text-white mb-2">No Pending Reviews</h3>
            <p className="text-gray-500">All courses have been reviewed</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <div
                key={course.id}
                className="bg-[#111827] border border-[#1e293b] rounded-xl p-6"
              >
                {/* Course Info */}
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-white mb-2">{course.title}</h3>
                  {course.subtitle && (
                    <p className="text-gray-400 text-sm mb-2">{course.subtitle}</p>
                  )}
                  <p className="text-gray-500 text-sm">
                    Instructor: {course.instructor?.full_name || "Unknown"}
                  </p>
                </div>

                {/* Course Stats */}
                <div className="flex items-center gap-4 mb-6 text-sm">
                  <div className="flex items-center gap-1 text-gray-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                      />
                    </svg>
                    <span>{course.modules_count} modules</span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                      />
                    </svg>
                    <span>{course.lessons_count} lessons</span>
                  </div>
                </div>

                {/* Submitted Date */}
                <p className="text-gray-500 text-xs mb-6">
                  Submitted for review:{" "}
                  {new Date(course.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={() => handleApprove(course.id)}
                    disabled={processing === course.id}
                    className="flex-1 bg-[#00d4aa] text-black px-4 py-2 rounded-lg font-medium hover:bg-[#00b894] transition-colors disabled:opacity-50"
                  >
                    {processing === course.id ? "Processing..." : "Approve"}
                  </button>
                  <button
                    onClick={() => openRejectModal(course)}
                    disabled={processing === course.id}
                    className="flex-1 bg-red-900/50 text-red-400 px-4 py-2 rounded-lg font-medium hover:bg-red-900/70 transition-colors disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Reject Modal */}
        {rejectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-6 max-w-md w-full">
              <h3 className="text-xl font-semibold text-white mb-4">Reject Course</h3>
              <p className="text-gray-400 mb-4">
                Provide feedback for the instructor on why this course was rejected.
              </p>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Enter rejection reason..."
                className="w-full h-32 bg-[#0a0f1a] border border-[#1e293b] rounded-lg p-3 text-white placeholder-gray-500 focus:outline-none focus:border-[#00d4aa] resize-none"
              />
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setRejectModalOpen(false);
                    setSelectedCourse(null);
                    setRejectReason("");
                  }}
                  className="flex-1 bg-[#1e293b] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#2d3a4f] transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReject}
                  disabled={processing === selectedCourse?.id || !rejectReason.trim()}
                  className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  {processing === selectedCourse?.id ? "Sending..." : "Send Rejection"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
