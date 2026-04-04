"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { createBrowserClient } from "@supabase/ssr";
import toast, { Toaster } from "react-hot-toast";
import RichTextEditor from "@/components/admin/RichTextEditor";
import FileUploader from "@/components/admin/FileUploader";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface CourseData {
  title: string;
  subtitle: string;
  description: string;
  path_id: string;
  difficulty: string;
  language: string;
  estimated_duration: string;
  thumbnail_url: string;
  trailer_url: string;
  outcomes: string[];
  requirements: string[];
  target_audience: string;
  tags: string[];
  price_type: "free" | "paid";
  price: number;
  certificate: boolean;
  min_completion_pct: number;
  requires_quiz_pass: boolean;
  requires_all_labs: boolean;
  prerequisites: string[];
  is_published: boolean;
  review_requested: boolean;
  meta_title: string;
  meta_description: string;
  created_at: string;
  updated_at: string;
}

export default function EditCoursePage() {
  const { userId } = useAuth();
  const router = useRouter();
  const params = useParams();
  const courseId = params.courseId as string;

  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [courseData, setCourseData] = useState<CourseData | null>(null);
  const [paths, setPaths] = useState<{ id: string; title: string }[]>([]);
  const [prerequisiteCourses, setPrerequisiteCourses] = useState<{ id: string; title: string }[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [activeTab, setActiveTab] = useState<"basics" | "content" | "settings" | "seo">("basics");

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
      fetchData();
    }

    checkAdmin();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, router]);

  async function fetchData() {
    try {
      // Fetch course
      const { data: course, error } = await supabase
        .from("courses")
        .select("*")
        .eq("id", courseId)
        .single();

      if (error || !course) {
        toast.error("Course not found");
        router.push("/admin/courses");
        return;
      }

      // Fetch outcomes
      const { data: outcomes } = await supabase
        .from("course_outcomes")
        .select("outcome")
        .eq("course_id", courseId)
        .order("order_index");

      // Fetch requirements
      const { data: requirements } = await supabase
        .from("course_requirements")
        .select("requirement")
        .eq("course_id", courseId)
        .order("order_index");

      setCourseData({
        title: course.title,
        subtitle: course.subtitle || "",
        description: course.description || "",
        path_id: course.path_id || "",
        difficulty: course.difficulty || "beginner",
        language: course.language || "English",
        estimated_duration: course.estimated_duration || "",
        thumbnail_url: course.thumbnail_url || "",
        trailer_url: course.trailer_url || "",
        outcomes: outcomes?.map((o) => o.outcome) || [""],
        requirements: requirements?.map((r) => r.requirement) || [""],
        target_audience: course.target_audience || "",
        tags: course.tags || [],
        price_type: course.price === 0 ? "free" : "paid",
        price: course.price || 0,
        certificate: course.certificate ?? false,
        min_completion_pct: course.min_completion_pct || 80,
        requires_quiz_pass: course.requires_quiz_pass ?? true,
        requires_all_labs: course.requires_all_labs ?? true,
        prerequisites: course.prerequisites || [],
        is_published: course.is_published,
        review_requested: course.review_requested,
        meta_title: course.meta_title || "",
        meta_description: course.meta_description || "",
        created_at: course.created_at,
        updated_at: course.updated_at,
      });

      // Fetch paths for the dropdown
      const { data: pathsData } = await supabase
        .from("learning_paths")
        .select("id, title")
        .eq("is_published", true);

      if (pathsData) setPaths(pathsData);

      // Fetch published courses as prerequisites
      const { data: coursesData } = await supabase
        .from("courses")
        .select("id, title")
        .eq("is_published", true)
        .neq("id", courseId);

      if (coursesData) setPrerequisiteCourses(coursesData);
    } catch (error) {
      console.error("Error fetching course:", error);
      toast.error("Failed to load course");
    } finally {
      setLoading(false);
    }
  }

  const updateField = useCallback((field: keyof CourseData, value: any) => {
    setCourseData((prev) => (prev ? { ...prev, [field]: value } : null));
  }, []);

  const addOutcome = () => {
    if (courseData && courseData.outcomes.length < 8) {
      setCourseData((prev) => (prev ? { ...prev, outcomes: [...prev.outcomes, ""] } : null));
    }
  };

  const removeOutcome = (index: number) => {
    setCourseData((prev) =>
      prev ? { ...prev, outcomes: prev.outcomes.filter((_, i) => i !== index) } : null
    );
  };

  const updateOutcome = (index: number, value: string) => {
    setCourseData((prev) =>
      prev ? { ...prev, outcomes: prev.outcomes.map((o, i) => (i === index ? value : o)) } : null
    );
  };

  const addRequirement = () => {
    if (courseData && courseData.requirements.length < 6) {
      setCourseData((prev) => (prev ? { ...prev, requirements: [...prev.requirements, ""] } : null));
    }
  };

  const removeRequirement = (index: number) => {
    setCourseData((prev) =>
      prev ? { ...prev, requirements: prev.requirements.filter((_, i) => i !== index) } : null
    );
  };

  const updateRequirement = (index: number, value: string) => {
    setCourseData((prev) =>
      prev
        ? {
            ...prev,
            requirements: prev.requirements.map((r, i) => (i === index ? value : r)),
          }
        : null
    );
  };

  const addTag = () => {
    if (tagInput.trim() && courseData && !courseData.tags.includes(tagInput.trim())) {
      setCourseData((prev) =>
        prev ? { ...prev, tags: [...prev.tags, tagInput.trim()] } : null
      );
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => {
    setCourseData((prev) =>
      prev ? { ...prev, tags: prev.tags.filter((t) => t !== tag) } : null
    );
  };

  const saveCourse = async () => {
    if (!courseData) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from("courses")
        .update({
          title: courseData.title,
          subtitle: courseData.subtitle,
          description: courseData.description,
          path_id: courseData.path_id || null,
          difficulty: courseData.difficulty,
          language: courseData.language,
          estimated_duration: courseData.estimated_duration,
          thumbnail_url: courseData.thumbnail_url,
          trailer_url: courseData.trailer_url || null,
          price: courseData.price_type === "free" ? 0 : courseData.price,
          meta_title: courseData.meta_title,
          meta_description: courseData.meta_description,
          tags: courseData.tags,
          min_completion_pct: courseData.min_completion_pct,
          requires_quiz_pass: courseData.requires_quiz_pass,
          requires_all_labs: courseData.requires_all_labs,
          updated_at: new Date().toISOString(),
        })
        .eq("id", courseId);

      if (error) throw error;

      // Update outcomes
      await supabase.from("course_outcomes").delete().eq("course_id", courseId);
      const outcomesData = courseData.outcomes
        .filter((o) => o.trim())
        .map((outcome, index) => ({
          course_id: courseId,
          outcome,
          order_index: index + 1,
        }));
      if (outcomesData.length > 0) {
        await supabase.from("course_outcomes").insert(outcomesData);
      }

      // Update requirements
      await supabase.from("course_requirements").delete().eq("course_id", courseId);
      const requirementsData = courseData.requirements
        .filter((r) => r.trim())
        .map((requirement, index) => ({
          course_id: courseId,
          requirement,
          order_index: index + 1,
        }));
      if (requirementsData.length > 0) {
        await supabase.from("course_requirements").insert(requirementsData);
      }

      setLastSaved(new Date().toLocaleTimeString());
      toast.success("Course saved!");
    } catch (error) {
      console.error("Error saving course:", error);
      toast.error("Failed to save course");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0f1a] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#00d4aa]"></div>
      </div>
    );
  }

  if (!isAdmin || !courseData) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0a0f1a]">
      <Toaster position="top-right" />

      <div className="p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push("/admin/courses")}
                className="p-2 text-gray-400 hover:text-white"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <h1 className="text-3xl font-bold text-white">Edit Course</h1>
            </div>
            {lastSaved && (
              <p className="text-gray-500 text-sm mt-2 ml-14">
                Last saved at {lastSaved}
              </p>
            )}
          </div>
          <div className="flex gap-3 mt-4 sm:mt-0 ml-14 sm:ml-0">
            <button
              onClick={saveCourse}
              disabled={saving}
              className="px-6 py-2 bg-[#00d4aa] text-black rounded-lg font-medium hover:bg-[#00b894] disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {(["basics", "content", "settings", "seo"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors ${
                activeTab === tab
                  ? "bg-[#00d4aa] text-black"
                  : "bg-[#1e293b] text-gray-400 hover:text-white"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-6">
          {/* Basics Tab */}
          {activeTab === "basics" && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-white">Course Basics</h2>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Course Title *
                </label>
                <input type="text" placeholder="Enter course title" value={courseData.title} onChange={(e) => updateField("title", e.target.value)} className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]"/>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Subtitle *
                </label>
                <input
                  type="text"
                  placeholder="Enter course subtitle"
                  value={courseData.subtitle}
                  onChange={(e) => updateField("subtitle", e.target.value.slice(0, 120))}
                  maxLength={120}
                  className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Full Description
                </label>
                <RichTextEditor
                  content={courseData.description}
                  onChange={(content) => updateField("description", content)}
                  minHeight="200px"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
<div>
  <label className="block text-sm font-medium text-gray-400 mb-2">
    Learning Path
  </label>
   <select
    id="path_id"
    value={courseData.path_id}
    onChange={(e) => updateField("path_id", e.target.value)}
    className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]"
  >
    <option value="">Select a learning path</option>
    {paths.map((path) => (
      <option key={path.id} value={path.id}>
        {path.title}
      </option>
    ))}
  </select>
</div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Difficulty
                  </label>
                  <select
                    value={courseData.difficulty}
                    onChange={(e) => updateField("difficulty", e.target.value)}
                    className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Language
                  </label>
                  <select
                    value={courseData.language}
                    onChange={(e) => updateField("language", e.target.value)}
                    className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]"
                  >
                    <option value="English">English</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                    <option value="German">German</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Estimated Duration
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., 40 hours"
                    value={courseData.estimated_duration}
                    onChange={(e) => updateField("estimated_duration", e.target.value)}
                    className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Thumbnail Image
                </label>
                <FileUploader
                  bucket="course-thumbnails"
                  filePath={courseData.thumbnail_url}
                  onUploadComplete={(url) => updateField("thumbnail_url", url)}
                  accept="image/*"
                  maxSizeMB={5}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Trailer Video URL
                </label>
                <input
                  type="url"
                  placeholder="https://example.com/video.mp4"
                  value={courseData.trailer_url}
                  onChange={(e) => updateField("trailer_url", e.target.value)}
                  className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]"
                />
              </div>
            </div>
          )}

          {/* Content Tab */}
          {activeTab === "content" && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-white">What Learners Will Get</h2>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-400">
                    What you will learn
                  </label>
                  {courseData.outcomes.length < 8 && (
                    <button
                      type="button"
                      onClick={addOutcome}
                      className="text-sm text-[#00d4aa] hover:underline"
                    >
                      + Add Outcome
                    </button>
                  )}
                </div>
                <div className="space-y-2">
                  {courseData.outcomes.map((outcome, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="What you will learn"
                        value={outcome}
                        onChange={(e) => updateOutcome(index, e.target.value)}
                        className="flex-1 bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#00d4aa]"
                      />
                      {courseData.outcomes.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeOutcome(index)}
                          className="p-2 text-gray-400 hover:text-red-400"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-400">
                    Requirements
                  </label>
                  {courseData.requirements.length < 6 && (
                    <button
                      type="button"
                      onClick={addRequirement}
                      className="text-sm text-[#00d4aa] hover:underline"
                    >
                      + Add Requirement
                    </button>
                  )}
                </div>
                <div className="space-y-2">
                  {courseData.requirements.map((requirement, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Add a requirement"
                        value={requirement}
                        onChange={(e) => updateRequirement(index, e.target.value)}
                        className="flex-1 bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#00d4aa]"
                      />
                      {courseData.requirements.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeRequirement(index)}
                          className="p-2 text-gray-400 hover:text-red-400"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Who this course is for
                </label>
                <textarea
                  placeholder="Describe the target audience for this course"
                  value={courseData.target_audience}
                  onChange={(e) => updateField("target_audience", e.target.value)}
                  className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa] h-24"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Tags
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    placeholder="Enter a tag and press Enter"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    className="flex-1 bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#00d4aa]"
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="px-4 py-2 bg-[#1e293b] text-white rounded-lg hover:bg-[#2d3a4f]"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {courseData.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-[#1e293b] text-white rounded-full text-sm"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="text-gray-400 hover:text-red-400"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === "settings" && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-white">Pricing and Settings</h2>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Price Type</label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => updateField("price_type", "free")}
                    className={`flex-1 py-3 rounded-lg border ${
                      courseData.price_type === "free"
                        ? "border-[#00d4aa] bg-[#00d4aa]/10 text-[#00d4aa]"
                        : "border-[#1e293b] text-gray-400"
                    }`}
                  >
                    Free
                  </button>
                  <button
                    type="button"
                    onClick={() => updateField("price_type", "paid")}
                    className={`flex-1 py-3 rounded-lg border ${
                      courseData.price_type === "paid"
                        ? "border-[#00d4aa] bg-[#00d4aa]/10 text-[#00d4aa]"
                        : "border-[#1e293b] text-gray-400"
                    }`}
                  >
                    Paid
                  </button>
                </div>
              </div>

              {courseData.price_type === "paid" && (
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">Price (USD)</label>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={courseData.price}
                    onChange={(e) => updateField("price", parseFloat(e.target.value))}
                    className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Minimum Completion: {courseData.min_completion_pct}%
                </label>
                <input
                  type="range"
                  value={courseData.min_completion_pct}
                  onChange={(e) => updateField("min_completion_pct", parseInt(e.target.value))}
                  min="0"
                  max="100"
                  className="w-full"
                />
              </div>

              <div className="flex items-center justify-between py-4 border-t border-[#1e293b]">
                <div>
                  <p className="text-white">Published</p>
                  <p className="text-sm text-gray-500">
                    {courseData.is_published ? "Course is live" : "Course is not published"}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-sm ${
                    courseData.is_published
                      ? "bg-green-900/50 text-green-400"
                      : "bg-gray-700 text-gray-300"
                  }`}
                >
                  {courseData.is_published ? "Published" : "Draft"}
                </span>
              </div>

              {courseData.review_requested && (
                <div className="bg-yellow-900/20 border border-yellow-700 rounded-lg p-4">
                  <p className="text-yellow-400 font-medium">Pending Review</p>
                  <p className="text-sm text-gray-400">
                    This course is waiting for content review
                  </p>
                </div>
              )}
            </div>
          )}

          {/* SEO Tab */}
          {activeTab === "seo" && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-white">SEO Settings</h2>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Meta Title
                </label>
                <input
                  type="text"
                  placeholder="Enter meta title (max 60 characters)"
                  value={courseData.meta_title}
                  onChange={(e) => updateField("meta_title", e.target.value.slice(0, 60))}
                  maxLength={60}
                  className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Meta Description
                </label>
                <textarea
                  value={courseData.meta_description}
                  onChange={(e) => updateField("meta_description", e.target.value.slice(0, 160))}
                  maxLength={160}
                  placeholder="Enter meta description (max 160 characters)"
                  className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa] h-24"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
