import AdminLayout from "@/components/admin/AdminLayout";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

interface MetricCard {
  title: string;
  value: string | number;
  icon: React.ReactNode;
}

interface ActivityItem {
  id: string;
  name: string;
  email?: string;
  courseName?: string;
  date: string;
}

async function getMetrics(): Promise<{
  totalCourses: number;
  totalLearners: number;
  labsCompletedThisWeek: number;
  coursesPendingReview: number;
}> {
  const cookieStore = await cookies();
  
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );

  try {
    // Total courses (published + draft)
    const { count: totalCourses } = await supabase
      .from("courses")
      .select("*", { count: "exact", head: true });

    // Total learners (all users)
    const { count: totalLearners } = await supabase
      .from("users")
      .select("*", { count: "exact", head: true });

    // Labs completed this week - using lesson_completions
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    const { count: labsCompletedThisWeek } = await supabase
      .from("lesson_completions")
      .select("*", { count: "exact", head: true })
      .gte("completed_at", oneWeekAgo.toISOString());

    // Courses pending review
    const { count: coursesPendingReview } = await supabase
      .from("courses")
      .select("*", { count: "exact", head: true })
      .eq("review_requested", true)
      .eq("is_published", false);

    return {
      totalCourses: totalCourses || 0,
      totalLearners: totalLearners || 0,
      labsCompletedThisWeek: labsCompletedThisWeek || 0,
      coursesPendingReview: coursesPendingReview || 0,
    };
  } catch (error) {
    console.error("Error fetching metrics:", error);
    return {
      totalCourses: 0,
      totalLearners: 0,
      labsCompletedThisWeek: 0,
      coursesPendingReview: 0,
    };
  }
}

async function getRecentSignups(): Promise<ActivityItem[]> {
  const cookieStore = await cookies();
  
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );

  try {
    const { data: users } = await supabase
      .from("users")
      .select("id, full_name, email, created_at")
      .order("created_at", { ascending: false })
      .limit(10);

    return users?.map((user) => ({
      id: user.id,
      name: user.full_name || "Unknown",
      email: user.email,
      date: new Date(user.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    })) || [];
  } catch (error) {
    console.error("Error fetching recent signups:", error);
    return [];
  }
}

async function getRecentEnrollments(): Promise<ActivityItem[]> {
  const cookieStore = await cookies();
  
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );

  try {
    // Get enrollments with user and course info separately
    const { data: enrollments } = await supabase
      .from("enrollments")
      .select("id, user_id, course_id, enrolled_at")
      .order("enrolled_at", { ascending: false })
      .limit(10);

    if (!enrollments) return [];

    // Get user and course details for each enrollment
    const enrichedEnrollments = await Promise.all(
      enrollments.map(async (enrollment) => {
        const { data: user } = await supabase
          .from("users")
          .select("full_name")
          .eq("id", enrollment.user_id)
          .single();
        
        const { data: course } = await supabase
          .from("courses")
          .select("title")
          .eq("id", enrollment.course_id)
          .single();

        return {
          id: enrollment.id,
          name: (user?.full_name as string) || "Unknown",
          courseName: (course?.title as string) || "Unknown Course",
          date: new Date(enrollment.enrolled_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
        };
      })
    );

    return enrichedEnrollments;
  } catch (error) {
    console.error("Error fetching recent enrollments:", error);
    return [];
  }
}

const metricCards: MetricCard[] = [
  {
    title: "Total Courses",
    value: 0,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    ),
  },
  {
    title: "Total Learners",
    value: 0,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
      </svg>
    ),
  },
  {
    title: "Labs Completed This Week",
    value: 0,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    title: "Courses Pending Review",
    value: 0,
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
];

export default async function AdminOverviewPage() {
  const [metrics, recentSignups, recentEnrollments] = await Promise.all([
    getMetrics(),
    getRecentSignups(),
    getRecentEnrollments(),
  ]);

  // Update metric cards with actual values
  const cards = [
    { ...metricCards[0], value: metrics.totalCourses },
    { ...metricCards[1], value: metrics.totalLearners },
    { ...metricCards[2], value: metrics.labsCompletedThisWeek },
    { ...metricCards[3], value: metrics.coursesPendingReview },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold text-white">Admin Overview</h1>
          <p className="text-gray-400 mt-2">Welcome to the CyberVault Admin Dashboard</p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {cards.map((card, index) => (
            <div
              key={index}
              className="bg-[#111827] border border-[#1e293b] rounded-xl p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">{card.title}</p>
                  <p className="text-3xl font-bold text-white mt-2">{card.value}</p>
                </div>
                <div className="p-3 bg-[#00d4aa]/10 rounded-lg text-[#00d4aa]">
                  {card.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Activity Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Signups */}
          <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Recent User Signups</h2>
            {recentSignups.length > 0 ? (
              <div className="space-y-3">
                {recentSignups.map((signup) => (
                  <div
                    key={signup.id}
                    className="flex items-center justify-between py-3 border-b border-[#1e293b] last:border-0"
                  >
                    <div>
                      <p className="text-white font-medium">{signup.name}</p>
                      <p className="text-sm text-gray-400">{signup.email}</p>
                    </div>
                    <span className="text-sm text-gray-500">{signup.date}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No recent signups</p>
            )}
          </div>

          {/* Recent Enrollments */}
          <div className="bg-[#111827] border border-[#1e293b] rounded-xl p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Recent Course Enrollments</h2>
            {recentEnrollments.length > 0 ? (
              <div className="space-y-3">
                {recentEnrollments.map((enrollment) => (
                  <div
                    key={enrollment.id}
                    className="flex items-center justify-between py-3 border-b border-[#1e293b] last:border-0"
                  >
                    <div>
                      <p className="text-white font-medium">{enrollment.name}</p>
                      <p className="text-sm text-[#00d4aa]">{enrollment.courseName}</p>
                    </div>
                    <span className="text-sm text-gray-500">{enrollment.date}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No recent enrollments</p>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
