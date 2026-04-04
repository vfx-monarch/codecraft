"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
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
  status: "draft" | "published";
  meta_title: string;
  meta_description: string;
}

const initialCourseData: CourseData = {
  title: "",
  subtitle: "",
  description: "",
  path_id: "",
  difficulty: "beginner",
  language: "English",
  estimated_duration: "",
  thumbnail_url: "",
  trailer_url: "",
  outcomes: [""],
  requirements: [""],
  target_audience: "",
  tags: [],
  price_type: "free",
  price: 0,
  certificate: true,
  min_completion_pct: 80,
  requires_quiz_pass: true,
  requires_all_labs: true,
  prerequisites: [],
  status: "draft",
  meta_title: "",
  meta_description: "",
};

const steps = [
  { id: 1, name: "Basics", description: "Course details" },
  { id: 2, name: "What You'll Learn", description: "Outcomes & requirements" },
  { id: 3, name: "Pricing", description: "Price and settings" },
  { id: 4, name: "SEO", description: "Search optimization" },
  { id: 5, name: "Content", description: "Modules & lessons" },
  { id: 6, name: "Review", description: "Final review" },
];

export default function NewCoursePage() {
  const { userId } = useAuth();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [courseData, setCourseData] = useState<CourseData>(initialCourseData);
  const [paths, setPaths] = useState<{ id: string; title: string }[]>([]);
  const [prerequisiteCourses, setPrerequisiteCourses] = useState<{ id: string; title: string }[]>([]);
  const [tagInput, setTagInput] = useState("");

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
  }, [userId, router]);

  async function fetchData() {
    try {
      // Fetch learning paths
      const { data: pathsData } = await supabase
        .from("learning_paths")
        .select("id, title")
        .eq("is_published", true);

      if (pathsData) setPaths(pathsData);

      // Fetch published courses as prerequisites
      const { data: coursesData } = await supabase
        .from("courses")
        .select("id, title")
        .eq("is_published", true);

      if (coursesData) setPrerequisiteCourses(coursesData);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }

  const updateField = useCallback((field: keyof CourseData, value: any) => {
    setCourseData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const addOutcome = () => {
    if (courseData.outcomes.length < 8) {
      setCourseData((prev) => ({ ...prev, outcomes: [...prev.outcomes, ""] }));
    }
  };

  const removeOutcome = (index: number) => {
    setCourseData((prev) => ({
      ...prev,
      outcomes: prev.outcomes.filter((_, i) => i !== index),
    }));
  };

  const updateOutcome = (index: number, value: string) => {
    setCourseData((prev) => ({
      ...prev,
      outcomes: prev.outcomes.map((o, i) => (i === index ? value : o)),
    }));
  };

  const addRequirement = () => {
    if (courseData.requirements.length < 6) {
      setCourseData((prev) => ({ ...prev, requirements: [...prev.requirements, ""] }));
    }
  };

  const removeRequirement = (index: number) => {
    setCourseData((prev) => ({
      ...prev,
      requirements: prev.requirements.filter((_, i) => i !== index),
    }));
  };

  const updateRequirement = (index: number, value: string) => {
    setCourseData((prev) => ({
      ...prev,
      requirements: prev.requirements.map((r, i) => (i === index ? value : r)),
    }));
  };

  const addTag = () => {
    if (tagInput.trim() && !courseData.tags.includes(tagInput.trim())) {
      setCourseData((prev) => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => {
    setCourseData((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tag),
    }));
  };

  const generateSlug = (title: string) => {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  };

  const saveAsDraft = async () => {
    setSaving(true);
    try {
      const slug = generateSlug(courseData.title);
      
      const { data: course, error } = await supabase
        .from("courses")
        .insert({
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
          is_published: false,
          review_requested: false,
          slug,
          meta_title: courseData.meta_title,
          meta_description: courseData.meta_description,
          tags: courseData.tags,
          min_completion_pct: courseData.min_completion_pct,
          requires_quiz_pass: courseData.requires_quiz_pass,
          requires_all_labs: courseData.requires_all_labs,
          instructor_id: userId,
        })
        .select()
        .single();

      if (error) throw error;

      // Save outcomes
      const outcomesData = courseData.outcomes
        .filter((o) => o.trim())
        .map((outcome, index) => ({
          course_id: course.id,
          outcome,
          order_index: index + 1,
        }));

      if (outcomesData.length > 0) {
        await supabase.from("course_outcomes").insert(outcomesData);
      }

      // Save requirements
      const requirementsData = courseData.requirements
        .filter((r) => r.trim())
        .map((requirement, index) => ({
          course_id: course.id,
          requirement,
          order_index: index + 1,
        }));

      if (requirementsData.length > 0) {
        await supabase.from("course_requirements").insert(requirementsData);
      }

      toast.success("Course saved as draft!");
      router.push(`/admin/courses/${course.id}`);
    } catch (error) {
      console.error("Error saving course:", error);
      toast.error("Failed to save course");
    } finally {
      setSaving(false);
    }
  };

  const submitForReview = async () => {
    setSaving(true);
    try {
      const slug = generateSlug(courseData.title);
      
      const { data: course, error } = await supabase
        .from("courses")
        .insert({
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
          is_published: false,
          review_requested: true,
          slug,
          meta_title: courseData.meta_title,
          meta_description: courseData.meta_description,
          tags: courseData.tags,
          min_completion_pct: courseData.min_completion_pct,
          requires_quiz_pass: courseData.requires_quiz_pass,
          requires_all_labs: courseData.requires_all_labs,
          instructor_id: userId,
        })
        .select()
        .single();

      if (error) throw error;

      // Save outcomes
      const outcomesData = courseData.outcomes
        .filter((o) => o.trim())
        .map((outcome, index) => ({
          course_id: course.id,
          outcome,
          order_index: index + 1,
        }));

      if (outcomesData.length > 0) {
        await supabase.from("course_outcomes").insert(outcomesData);
      }

      // Save requirements
      const requirementsData = courseData.requirements
        .filter((r) => r.trim())
        .map((requirement, index) => ({
          course_id: course.id,
          requirement,
          order_index: index + 1,
        }));

      if (requirementsData.length > 0) {
        await supabase.from("course_requirements").insert(requirementsData);
      }

      toast.success("Course submitted for review!");
      router.push("/admin/courses");
    } catch (error) {
      console.error("Error submitting course:", error);
      toast.error("Failed to submit course for review");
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

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#0a0f1a]">
      <Toaster position="top-right" />

      <div className="p-6 lg:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Create New Course</h1>
          <p className="text-gray-400 mt-2">Fill in the details to create a new course</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full font-medium ${
                    currentStep > step.id
                      ? "bg-[#00d4aa] text-black"
                      : currentStep === step.id
                      ? "bg-[#00d4aa]/20 text-[#00d4aa] border-2 border-[#00d4aa]"
                      : "bg-[#1e293b] text-gray-500"
                  }`}
                >
                  {currentStep > step.id ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    step.id
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`hidden sm:block w-20 lg:w-32 h-0.5 mx-2 ${
                      currentStep > step.id ? "bg-[#00d4aa]" : "bg-[#1e293b]"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2">
            {steps.map((step) => (
              <div
                key={step.id}
                className={`text-xs text-center ${
                  currentStep >= step.id ? "text-[#00d4aa]" : "text-gray-500"
                }`}
              >
                <span className="hidden sm:block">{step.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-6">
          {/* Step 1: Basics */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-white">Course Basics</h2>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Course Title *
                </label>
                <input
                  type="text"
                  value={courseData.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]"
                  placeholder="e.g., Ethical Hacking Fundamentals"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Subtitle * <span className="text-gray-500">(max 120 characters)</span>
                </label>
                <input
                  type="text"
                  value={courseData.subtitle}
                  onChange={(e) => updateField("subtitle", e.target.value.slice(0, 120))}
                  maxLength={120}
                  className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]"
                  placeholder="e.g., Master the fundamentals of ethical hacking"
                />
                <span className="text-xs text-gray-500">{courseData.subtitle.length}/120</span>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Full Description *
                </label>
                <RichTextEditor
                  content={courseData.description}
                  onChange={(content) => updateField("description", content)}
                  placeholder="Enter a detailed description of your course..."
                  minHeight="200px"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Learning Path
                  </label>
                  <select
                  aria-label="Learning Path"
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
                aria-label="Difficulty"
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
                 aria-label="Language"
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
                    value={courseData.estimated_duration}
                    onChange={(e) => updateField("estimated_duration", e.target.value)}
                    className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]"
                    placeholder="e.g., 6 hours or 3 weeks"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Thumbnail Image
                </label>
                <FileUploader
                  bucket="course-thumbnails"
                  onUploadComplete={(url) => updateField("thumbnail_url", url)}
                  accept="image/*"
                  maxSizeMB={5}
                  label="Upload thumbnail"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Trailer Video URL
                </label>
                <input
                  type="url"
                  value={courseData.trailer_url}
                  onChange={(e) => updateField("trailer_url", e.target.value)}
                  className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]"
                  placeholder="https://youtube.com/watch?v=... or https://vimeo.com/..."
                />
              </div>
            </div>
          )}

          {/* Step 2: What You'll Learn */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-white">What Learners Will Get</h2>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-400">
                    What you will learn (up to 8)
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
                        value={outcome}
                        onChange={(e) => updateOutcome(index, e.target.value)}
                        className="flex-1 bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#00d4aa]"
                        placeholder={`e.g., How to scan networks with ${index + 1 === 1 ? "Nmap" : "..."}`}
                      />
                      {courseData.outcomes.length > 1 && (
                      <button
                     type="button"
                     onClick={() => removeOutcome(index)}
                     aria-label={`Remove outcome: ${outcome || `Item ${index + 1}`}`}
                     title={`Remove outcome: ${outcome || `Item ${index + 1}`}`}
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
                    Requirements (up to 6)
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
                        value={requirement}
                        onChange={(e) => updateRequirement(index, e.target.value)}
                        className="flex-1 bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#00d4aa]"
                        placeholder={`e.g., Basic understanding of ${index + 1 === 1 ? "networking" : "..."}`}
                      />
                      {courseData.requirements.length > 1 && (
                        <button
  type="button"
  onClick={() => removeRequirement(index)}
  aria-label={`Remove requirement ${index + 1}`}
  title={`Remove requirement ${index + 1}`}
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
                  value={courseData.target_audience}
                  onChange={(e) => updateField("target_audience", e.target.value)}
                  className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa] h-24"
                  placeholder="Describe the target audience for this course (2-4 sentences)"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Tags / Keywords
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                    className="flex-1 bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-2 text-white focus:outline-none focus:border-[#00d4aa]"
                    placeholder="Type a tag and press Enter"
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
                      aria-label={`Remove tag ${tag}`}
                      title={`Remove tag ${tag}`}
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

          {/* Step 3: Pricing & Settings */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-white">Pricing and Settings</h2>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Price Type
                </label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => updateField("price_type", "free")}
                    className={`flex-1 py-3 rounded-lg border ${
                      courseData.price_type === "free"
                        ? "border-[#00d4aa] bg-[#00d4aa]/10 text-[#00d4aa]"
                        : "border-[#1e293b] text-gray-400 hover:border-gray-600"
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
                        : "border-[#1e293b] text-gray-400 hover:border-gray-600"
                    }`}
                  >
                    Paid
                  </button>
                </div>
              </div>

              {courseData.price_type === "paid" && (
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Price (USD)
                  </label>
                  <input
                    type="number"
                    value={courseData.price}
                    onChange={(e) => updateField("price", parseFloat(e.target.value))}
                    className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]"
                    placeholder="0.00"
                    min="0"
                    step="0.01"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Certificate Awarded
                </label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => updateField("certificate", true)}
                    className={`flex-1 py-3 rounded-lg border ${
                      courseData.certificate
                        ? "border-[#00d4aa] bg-[#00d4aa]/10 text-[#00d4aa]"
                        : "border-[#1e293b] text-gray-400 hover:border-gray-600"
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => updateField("certificate", false)}
                    className={`flex-1 py-3 rounded-lg border ${
                      !courseData.certificate
                        ? "border-[#00d4aa] bg-[#00d4aa]/10 text-[#00d4aa]"
                        : "border-[#1e293b] text-gray-400 hover:border-gray-600"
                    }`}
                  >
                    No
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Minimum Completion to Earn Certificate: {courseData.min_completion_pct}%
                </label>
                <input type="range"
                  value={courseData.min_completion_pct}
                  onChange={(e) => updateField("min_completion_pct", parseInt(e.target.value))}
                  min="0"
                  max="100"
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Must Pass Final Quiz
                </label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => updateField("requires_quiz_pass", true)}
                    className={`flex-1 py-3 rounded-lg border ${
                      courseData.requires_quiz_pass
                        ? "border-[#00d4aa] bg-[#00d4aa]/10 text-[#00d4aa]"
                        : "border-[#1e293b] text-gray-400 hover:border-gray-600"
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => updateField("requires_quiz_pass", false)}
                    className={`flex-1 py-3 rounded-lg border ${
                      !courseData.requires_quiz_pass
                        ? "border-[#00d4aa] bg-[#00d4aa]/10 text-[#00d4aa]"
                        : "border-[#1e293b] text-gray-400 hover:border-gray-600"
                    }`}
                  >
                    No
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Must Complete All Labs
                </label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => updateField("requires_all_labs", true)}
                    className={`flex-1 py-3 rounded-lg border ${
                      courseData.requires_all_labs
                        ? "border-[#00d4aa] bg-[#00d4aa]/10 text-[#00d4aa]"
                        : "border-[#1e293b] text-gray-400 hover:border-gray-600"
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => updateField("requires_all_labs", false)}
                    className={`flex-1 py-3 rounded-lg border ${
                      !courseData.requires_all_labs
                        ? "border-[#00d4aa] bg-[#00d4aa]/10 text-[#00d4aa]"
                        : "border-[#1e293b] text-gray-400 hover:border-gray-600"
                    }`}
                  >
                    No
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Prerequisites
                </label>
                <select
                 
                  multiple
                  value={courseData.prerequisites}
                  onChange={(e) =>
                    updateField(
                      "prerequisites",
                      Array.from(e.target.selectedOptions, (option) => option.value)
                    )
                  }
                  className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa] h-32"
                >
                  {prerequisiteCourses.map((course) => (
                    <option key={course.id} value={course.id}>
                      {course.title}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Status
                </label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => updateField("status", "draft")}
                    className={`flex-1 py-3 rounded-lg border ${
                      courseData.status === "draft"
                        ? "border-[#00d4aa] bg-[#00d4aa]/10 text-[#00d4aa]"
                        : "border-[#1e293b] text-gray-400 hover:border-gray-600"
                    }`}
                  >
                    Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => updateField("status", "published")}
                    className={`flex-1 py-3 rounded-lg border ${
                      courseData.status === "published"
                        ? "border-[#00d4aa] bg-[#00d4aa]/10 text-[#00d4aa]"
                        : "border-[#1e293b] text-gray-400 hover:border-gray-600"
                    }`}
                  >
                    Published
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: SEO */}
          {currentStep ===4 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-white">SEO Settings</h2>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Meta Title <span className="text-gray-500">(max 60 characters)</span>
                </label>
                <input
                  type="text"
                  value={courseData.meta_title}
                  onChange={(e) => updateField("meta_title", e.target.value.slice(0, 60))}
                  maxLength={60}
                  className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa]"
                  placeholder="Your SEO title"
                />
                <span className="text-xs text-gray-500">{courseData.meta_title.length}/60</span>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Meta Description <span className="text-gray-500">(max 160 characters)</span>
                </label>
                <textarea
                  value={courseData.meta_description}
                  onChange={(e) => updateField("meta_description", e.target.value.slice(0, 160))}
                  maxLength={160}
                  className="w-full bg-[#0a0f1a] border border-[#1e293b] rounded-lg px-4 py-3 text-white focus:outline-none focus:border-[#00d4aa] h-24"
                  placeholder="Your SEO description"
                />
                <span className="text-xs text-gray-500">{courseData.meta_description.length}/160</span>
              </div>

              {/* Preview */}
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Google Search Preview
                </label>
                <div className="bg-white rounded-lg p-4">
                  <p className="text-blue-700 text-lg truncate">
                    {courseData.meta_title || "Course Title"} | CyberVault
                  </p>
                  <p className="text-green-700 text-sm truncate">cybervault.com/courses/{generateSlug(courseData.title) || "course-slug"}</p>
                  <p className="text-gray-600 text-sm mt-1">
                    {courseData.meta_description || "Course description will appear here..."}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Content (Placeholder) */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-white">Modules and Lessons</h2>
              
              <div className="bg-[#1e293b] rounded-lg p-8 text-center">
                <svg className="w-16 h-16 text-gray-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                <p className="text-gray-400 mb-4">
                  After creating the course, you can add modules and lessons from the course editor.
                </p>
                <p className="text-gray-500 text-sm">
                  This wizard creates the course shell. Content management is done after initial creation.
                </p>
              </div>
            </div>
          )}

          {/* Step 6: Review */}
          {currentStep === 6 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-white">Review and Publish</h2>

              <div className="bg-[#1e293b] rounded-lg p-6 space-y-4">
                <h3 className="text-lg font-medium text-white">{courseData.title}</h3>
                <p className="text-gray-400">{courseData.subtitle}</p>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Learning Path:</span>{" "}
                    <span className="text-white">
                      {paths.find((p) => p.id === courseData.path_id)?.title || "None"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Difficulty:</span>{" "}
                    <span className="text-white capitalize">{courseData.difficulty}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Duration:</span>{" "}
                    <span className="text-white">{courseData.estimated_duration || "Not set"}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Price:</span>{" "}
                    <span className="text-white">
                      {courseData.price_type === "free" ? "Free" : `$${courseData.price}`}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Certificate:</span>{" "}
                    <span className="text-white">{courseData.certificate ? "Yes" : "No"}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Min Completion:</span>{" "}
                    <span className="text-white">{courseData.min_completion_pct}%</span>
                  </div>
                </div>

                {courseData.outcomes.filter((o) => o.trim()).length > 0 && (
                  <div>
                    <span className="text-gray-500">Outcomes:</span>
                    <ul className="mt-1 ml-4 text-white text-sm list-disc">
                      {courseData.outcomes
                        .filter((o) => o.trim())
                        .map((outcome, i) => (
                          <li key={i}>{outcome}</li>
                        ))}
                    </ul>
                  </div>
                )}

                {courseData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {courseData.tags.map((tag) => (
                      <span key={tag} className="px-2 py-1 bg-[#0a0f1a] text-white text-xs rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Checklist */}
              <div className="bg-[#1e293b] rounded-lg p-6">
                <h4 className="font-medium text-white mb-4">Checklist</h4>
                <ul className="space-y-2">
                  <li className={`flex items-center gap-2 ${courseData.title ? "text-green-400" : "text-red-400"}`}>
                    {courseData.title ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    )}
                    Course has a title
                  </li>
                  <li className={`flex items-center gap-2 ${courseData.thumbnail_url ? "text-green-400" : "text-yellow-400"}`}>
                    {courseData.thumbnail_url ? (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    )}
                    Course has a thumbnail
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8 pt-6 border-t border-[#1e293b]">
            <button
              type="button"
              onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
              disabled={currentStep === 1}
              className="px-6 py-3 bg-[#1e293b] text-white rounded-lg hover:bg-[#2d3a4f] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Back
            </button>

            {currentStep < 6 ? (
              <button
                type="button"
                onClick={() => setCurrentStep((prev) => Math.min(6, prev + 1))}
                className="px-6 py-3 bg-[#00d4aa] text-black rounded-lg font-medium hover:bg-[#00b894]"
              >
                Next
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={saveAsDraft}
                  disabled={saving}
                  className="px-6 py-3 bg-[#1e293b] text-white rounded-lg hover:bg-[#2d3a4f] disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save as Draft"}
                </button>
                <button
                  type="button"
                  onClick={submitForReview}
                  disabled={saving || !courseData.title}
                  className="px-6 py-3 bg-[#00d4aa] text-black rounded-lg font-medium hover:bg-[#00b894] disabled:opacity-50"
                >
                  {saving ? "Submitting..." : "Submit for Review"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}