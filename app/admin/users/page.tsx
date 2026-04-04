"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuth } from "@clerk/nextjs";
import { createBrowserClient } from "@supabase/ssr";
import toast, { Toaster } from "react-hot-toast";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface User {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: "learner" | "instructor" | "admin";
  subscription_status: "free" | "pro" | "lifetime";
  created_at: string;
  updated_at: string;
  enrollments_count?: number;
}

type RoleFilter = "all" | "learner" | "instructor" | "admin";
type SubscriptionFilter = "all" | "free" | "pro" | "lifetime";

export default function AdminUsersPage() {
  const { userId } = useAuth();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [subscriptionFilter, setSubscriptionFilter] = useState<SubscriptionFilter>("all");
  const [updatingRole, setUpdatingRole] = useState<string | null>(null);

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
      fetchUsers();
    }

    checkAdmin();
  }, [userId, router]);

  async function fetchUsers() {
    try {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Get enrollment counts for each user
      const usersWithCounts = await Promise.all(
        (data || []).map(async (user) => {
          const { count } = await supabase
            .from("enrollments")
            .select("*", { count: "exact", head: true })
            .eq("user_id", user.id);

          return {
            ...user,
            enrollments_count: count || 0,
          };
        })
      );

      setUsers(usersWithCounts);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  }

  async function handleRoleChange(userId: string, newRole: string) {
    setUpdatingRole(userId);
    try {
      const { error } = await supabase
        .from("users")
        .update({ role: newRole })
        .eq("id", userId);

      if (error) throw error;

      setUsers(users.map((u) => (u.id === userId ? { ...u, role: newRole as User["role"] } : u)));
      toast.success("Role updated successfully");
    } catch (error) {
      console.error("Error updating role:", error);
      toast.error("Failed to update role");
    } finally {
      setUpdatingRole(null);
    }
  }

  const filteredUsers = users.filter((user) => {
    // Search filter
    const matchesSearch =
      searchQuery === "" ||
      user.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());

    // Role filter
    const matchesRole = roleFilter === "all" || user.role === roleFilter;

    // Subscription filter
    const matchesSubscription = subscriptionFilter === "all" || user.subscription_status === subscriptionFilter;

    return matchesSearch && matchesRole && matchesSubscription;
  });

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-purple-900/50 text-purple-400";
      case "instructor":
        return "bg-blue-900/50 text-blue-400";
      default:
        return "bg-gray-700 text-gray-300";
    }
  };

  const getSubscriptionBadgeColor = (status: string) => {
    switch (status) {
      case "pro":
        return "bg-[#00d4aa]/20 text-[#00d4aa]";
      case "lifetime":
        return "bg-yellow-900/50 text-yellow-400";
      default:
        return "bg-gray-700 text-gray-300";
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
          <h1 className="text-3xl font-bold text-white">Users</h1>
          <p className="text-gray-400 mt-2">Manage all users in CyberVault</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row gap-4 mb-6">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-[#111827] border border-[#1e293b] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-[#00d4aa]"
              />
            </div>
          </div>

          {/* Role Filter */}
          <label className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Role:</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as RoleFilter)}
              className="px-4 py-2 bg-[#111827] border border-[#1e293b] rounded-lg text-white focus:outline-none focus:border-[#00d4aa]"
            >
              <option value="all">All Roles</option>
              <option value="learner">Learner</option>
              <option value="instructor">Instructor</option>
              <option value="admin">Admin</option>
            </select>
          </label>

          {/* Subscription Filter */}
          <label className="flex items-center gap-2">
            <span className="text-gray-400 text-sm">Subscription:</span>
            <select
              value={subscriptionFilter}
              onChange={(e) => setSubscriptionFilter(e.target.value as SubscriptionFilter)}
              className="px-4 py-2 bg-[#111827] border border-[#1e293b] rounded-lg text-white focus:outline-none focus:border-[#00d4aa]"
            >
              <option value="all">All Subscriptions</option>
              <option value="free">Free</option>
              <option value="pro">Pro</option>
              <option value="lifetime">Lifetime</option>
            </select>
          </label>
        </div>

        {/* Users Table */}
        <div className="bg-[#111827] border border-[#1e293b] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#1e293b]">
                  <th className="text-left text-sm font-medium text-gray-400 p-4">User</th>
                  <th className="text-left text-sm font-medium text-gray-400 p-4 hidden md:table-cell">Role</th>
                  <th className="text-left text-sm font-medium text-gray-400 p-4 hidden lg:table-cell">Subscription</th>
                  <th className="text-left text-sm font-medium text-gray-400 p-4 hidden sm:table-cell">Enrolled</th>
                  <th className="text-left text-sm font-medium text-gray-400 p-4 hidden lg:table-cell">Joined</th>
                  <th className="text-right text-sm font-medium text-gray-400 p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-gray-500">
                      No users found
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-[#1e293b] last:border-0 hover:bg-[#1e293b]/50"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {user.avatar_url ? (
                            <Image
                              src={user.avatar_url}
                              alt={user.full_name || "User"}
                              width={40}
                              height={40}
                              className="w-10 h-10 rounded-full"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-[#1e293b] flex items-center justify-center">
                              <span className="text-gray-400 font-medium">
                                {(user.full_name || user.email)[0].toUpperCase()}
                              </span>
                            </div>
                          )}
                          <div>
                            <p className="text-white font-medium">{user.full_name || "No name"}</p>
                            <p className="text-sm text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 hidden md:table-cell">
                        <select
                          value={user.role}
                          onChange={(e) => handleRoleChange(user.id, e.target.value)}
                          disabled={updatingRole === user.id}
                          aria-label={`Change role for ${user.full_name || user.email}`}
                          className={`px-3 py-1 rounded-full text-xs font-medium border-0 cursor-pointer ${getRoleBadgeColor(user.role)}`}
                        >
                          <option value="learner">Learner</option>
                          <option value="instructor">Instructor</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="p-4 hidden lg:table-cell">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getSubscriptionBadgeColor(user.subscription_status)}`}>
                          {user.subscription_status.charAt(0).toUpperCase() + user.subscription_status.slice(1)}
                        </span>
                      </td>
                      <td className="p-4 hidden sm:table-cell">
                        <span className="text-gray-300">{user.enrollments_count || 0}</span>
                      </td>
                      <td className="p-4 hidden lg:table-cell">
                        <span className="text-gray-500 text-sm">
                          {new Date(user.created_at).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            className="p-2 text-gray-400 hover:text-white transition-colors"
                            title="View Profile"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                              />
                            </svg>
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
