"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { createBrowserClient } from "@supabase/ssr";
import toast, { Toaster } from "react-hot-toast";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface Lab {
  id: string;
  title: string;
  linux_type: string | null;
  difficulty: string | null;
  estimated_read_time: number | null;
  course: {
    title: string;
  } | null;
  completions_count?: number;
}

export default function AdminLabsPage() {
  const { userId } = useAuth();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [labs, setLabs] = useState<Lab[]>([]);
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
      fetchLabs();
    }

    checkAdmin();
  }, [userId, router]);

  async function fetchLabs() {
    try {
      const { data, error } = await supabase
        .from("lessons")
        .select(`
          id,
          title,
          linux_type,
          difficulty,
          estimated_read_time,
          course:courses(title)
        `)
        .eq("type", "lab")
        .order("title");

      if (error) throw error;

      // Get completion counts
      const labsWithCounts = await Promise.all(
        (data || []).map(async (lab: any) => {
          const { count } = await supabase
            .from("lesson_completions")
            .select("*", { count: "exact", head: true })
            .eq("lesson_id", lab.id);

          return {
            id: lab.id,
            title: lab.title,
            linux_type: lab.linux_type,
            difficulty: lab.difficulty,
            estimated_read_time: lab.estimated_read_time,
            course: Array.isArray(lab.course) ? lab.course[0] : lab.course,
            completions_count: count || 0,
          };
        })
      );

      setLabs(labsWithCounts);
    } catch (error) {
      console.error("Error fetching labs:", error);
      toast.error("Failed to load labs");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(labId: string) {
    if (!confirm("Are you sure you want to delete this lab? This action cannot be undone.")) {
      return;
    }

    setDeleting(labId);
    try {
      const { error } = await supabase
        .from("lessons")
        .delete()
        .eq("id", labId);

      if (error) throw error;

      setLabs(labs.filter((l) => l.id !== labId));
      toast.success("Lab deleted successfully");
    } catch (error) {
      console.error("Error deleting lab:", error);
      toast.error("Failed to delete lab");
    } finally {
      setDeleting(null);
    }
  }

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

  const getLinuxIcon = (linuxType: string | null) => {
    switch (linuxType) {
      case "kali":
        return "🐉";
      case "ubuntu":
        return "🐧";
      case "parrot":
        return "🦜";
      default:
        return "🐧";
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
            <h1 className="text-3xl font-bold text-white">Labs</h1>
            <p className="text-gray-400 mt-2">Manage all lab lessons in CyberVault</p>
          </div>
          <Link
            href="/admin/courses"
            className="mt-4 sm:mt-0 inline-flex items-center gap-2 bg-[#00d4aa] text-black px-4 py-2 rounded-lg font-medium hover:bg-[#00b894] transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Standalone Lab
          </Link>
        </div>

        {/* Labs Table */}
        <div className="bg-[#111827] border border-[#1e293b] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#1e293b]">
                  <th className="text-left text-sm font-medium text-gray-400 p-4">Lab Name</th>
                  <th className="text-left text-sm font-medium text-gray-400 p-4 hidden md:table-cell">Course</th>
                  <th className="text-left text-sm font-medium text-gray-400 p-4 hidden lg:table-cell">Environment</th>
                  <th className="text-left text-sm font-medium text-gray-400 p-4 hidden lg:table-cell">Difficulty</th>
                  <th className="text-left text-sm font-medium text-gray-400 p-4 hidden md:table-cell">Duration</th>
                  <th className="text-left text-sm font-medium text-gray-400 p-4 hidden sm:table-cell">Completions</th>
                  <th className="text-right text-sm font-medium text-gray-400 p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {labs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-gray-500">
                      No labs found
                    </td>
                  </tr>
                ) : (
                  labs.map((lab) => (
                    <tr key={lab.id} className="border-b border-[#1e293b] last:border-0 hover:bg-[#1e293b]/50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-[#1e293b] flex items-center justify-center text-xl">
                            🖥️
                          </div>
                          <span className="text-white font-medium">{lab.title}</span>
                        </div>
                      </td>
                      <td className="p-4 hidden md:table-cell">
                        <span className="text-gray-300">{lab.course?.title || "—"}</span>
                      </td>
                      <td className="p-4 hidden lg:table-cell">
                        <span className="flex items-center gap-2">
                          <span>{getLinuxIcon(lab.linux_type)}</span>
                          <span className="text-gray-300 capitalize">{lab.linux_type || "—"}</span>
                        </span>
                      </td>
                      <td className="p-4 hidden lg:table-cell">
                        <span className={`text-sm font-medium capitalize ${getDifficultyColor(lab.difficulty)}`}>
                          {lab.difficulty || "—"}
                        </span>
                      </td>
                      <td className="p-4 hidden md:table-cell">
                        <span className="text-gray-400">
                          {lab.estimated_read_time ? `${lab.estimated_read_time} mins` : "—"}
                        </span>
                      </td>
                      <td className="p-4 hidden sm:table-cell">
                        <span className="text-[#00d4aa] font-medium">{lab.completions_count || 0}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            className="p-2 text-gray-400 hover:text-[#00d4aa] transition-colors"
                            title="Edit"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDelete(lab.id)}
                            disabled={deleting === lab.id}
                            className="p-2 text-gray-400 hover:text-red-400 transition-colors disabled:opacity-50"
                            title="Delete"
                          >
                            {deleting === lab.id ? (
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
