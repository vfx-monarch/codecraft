"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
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
  slug: string;
  difficulty: string | null;
  thumbnail_url: string | null;
  is_published: boolean;
  review_requested: boolean;
  created_at: string;
  path?: {
    title: string;
  };
  enrollments_count?: number;
}

type FilterTab = "all" | "published" | "draft" | "pending";

export default function AdminCoursesListPage() {
  const { userId } = useAuth();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<Course[]>([]);
  const [filter, setFilter] = useState<FilterTab>("all");
  const [deleting, setDeleting] = useState<string | null>(null);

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
      fetchCourses();
    }

    checkAdmin();
  }, [userId, router]);

  async function fetchCourses() {
    try {
      let query = supabase
        .from("courses")
        .select(`
          *,
          path:learning_paths(title)
        `)
        .order("created_at", { ascending: false });

      const { data, error } = await query;

      if (error) throw error;

      // Get enrollment counts for each course
      const coursesWithCounts = await Promise.all(
        (data || []).map(async (course) => {
          const { count } = await supabase
            .from("enrollments")
            .select("*", { count: "exact", head: true })
            .eq("course_id", course.id);

          return {
            ...course,
            enrollments_count: count || 0,
          };
        })
      );

      setCourses(coursesWithCounts);
    } catch (error) {
      console.error("Error fetching courses:", error);
      toast.error("Failed to load courses");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(courseId: string) {
    if (!confirm("Are you sure you want to delete this course? This action cannot be undone.")) {
      return;
    }

    setDeleting(courseId);
    try {
      const { error } = await supabase
        .from("courses")
        .delete()
        .eq("id", courseId);

      if (error) throw error;

      setCourses(courses.filter((c) => c.id !== courseId));
      toast.success("Course deleted successfully");
    } catch (error) {
      console.error("Error deleting course:", error);
      toast.error("Failed to delete course");
    } finally {
      setDeleting(null);
    }
  }

  const filteredCourses = courses.filter((course) => {
    if (filter === "published") return course.is_published && !course.review_requested;
    if (filter === "draft") return !course.is_published && !course.review_requested;
    if (filter === "pending") return course.review_requested;
    return true;
  });

  const getStatusPill = (course: Course) => {
    if (course.review_requested) {
      return <span className="px-3 py-1 text-xs font-medium rounded-full bg-yellow-900/50 text-yellow-400">Pending Review</span>;
    }
    if (course.is_published) {
      return <span className="px-3 py-1 text-xs font-medium rounded-full bg-green-900/50 text-green-400">Published</span>;
    }
    return <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-700 text-gray-300">Draft</span>;
  };

  const getDifficultyColor = (difficulty: string | null) => {
    switch (difficulty) {
      case "beginner":
        return "text-green-400";
      case "intermediate":
        return "text-yellow-400";
      case "advanced":
        return "text-red-400";
      default:
        return "text-gray-400";
    }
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
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Courses</h1>
            <p className="text-gray-400 mt-2">Manage all courses in CyberVault</p>
          </div>
          <Link
            href="/admin/courses/new"
            className="mt-4 sm:mt-0 inline-flex items-center gap-2 bg-[#00d4aa] text-black px-4 py-2 rounded-lg font-medium hover:bg-[#00b894] transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create New Course
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {(["all", "published", "draft", "pending"] as FilterTab[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors ${
                filter === tab
                  ? "bg-[#00d4aa] text-black"
                  : "bg-[#1e293b] text-gray-400 hover:text-white"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              {tab === "pending" && courses.filter(c => c.review_requested).length > 0 && (
                <span className="ml-2 px-2 py-0.5 text-xs bg-yellow-500 text-black rounded-full">
                  {courses.filter(c => c.review_requested).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Courses Table */}
        <div className="bg-[#111827] border border-[#1e293b] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#1e293b]">
                  <th className="text-left text-sm font-medium text-gray-400 p-4">Course</th>
                  <th className="text-left text-sm font-medium text-gray-400 p-4 hidden md:table-cell">Learning Path</th>
                  <th className="text-left text-sm font-medium text-gray-400 p-4 hidden lg:table-cell">Difficulty</th>
                  <th className="text-left text-sm font-medium text-gray-400 p-4">Status</th>
                  <th className="text-left text-sm font-medium text-gray-400 p-4 hidden sm:table-cell">Enrolled</th>
                  <th className="text-left text-sm font-medium text-gray-400 p-4 hidden lg:table-cell">Created</th>
                  <th className="text-right text-sm font-medium text-gray-400 p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCourses.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-500">
                      No courses found
                    </td>
                  </tr>
                ) : (
                  filteredCourses.map((course) => (
                    <tr key={course.id} className="border-b border-[#1e293b] last:border-0 hover:bg-[#1e293b]/50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {course.thumbnail_url ? (
                            <Image
                              src={course.thumbnail_url}
                              alt={course.title}
                              width={48}
                              height={48}
                              className="w-12 h-12 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-[#1e293b] flex items-center justify-center">
                              <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                              </svg>
                            </div>
                          )}
                          <div>
                            <h3 className="text-white font-medium">{course.title}</h3>
                            {course.subtitle && (
                              <p className="text-sm text-gray-500 truncate max-w-xs">{course.subtitle}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-4 hidden md:table-cell">
                        <span className="text-gray-300">{course.path?.title || "—"}</span>
                      </td>
                      <td className="p-4 hidden lg:table-cell">
                        <span className={`text-sm font-medium capitalize ${getDifficultyColor(course.difficulty)}`}>
                          {course.difficulty || "—"}
                        </span>
                      </td>
                      <td className="p-4">
                        {getStatusPill(course)}
                      </td>
                      <td className="p-4 hidden sm:table-cell">
                        <span className="text-gray-300">{course.enrollments_count || 0}</span>
                      </td>
                      <td className="p-4 hidden lg:table-cell">
                        <span className="text-gray-500 text-sm">
                          {new Date(course.created_at).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/courses/${course.id}`}
                            className="p-2 text-gray-400 hover:text-[#00d4aa] transition-colors"
                            title="Edit"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </Link>
                          {course.is_published && (
                            <Link
                              href={`/courses/${course.slug}`}
                              target="_blank"
                              className="p-2 text-gray-400 hover:text-white transition-colors"
                              title="View"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </Link>
                          )}
                          <button
                            onClick={() => handleDelete(course.id)}
                            disabled={deleting === course.id}
                            className="p-2 text-gray-400 hover:text-red-400 transition-colors disabled:opacity-50"
                            title="Delete"
                          >
                            {deleting === course.id ? (
                              <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                            ) : (
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
