// Database types matching Supabase schema

export interface User {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: "learner" | "instructor" | "admin";
  subscription_status: "free" | "pro" | "lifetime";
  stripe_customer_id: string | null;
  assigned_path: string | null;
  goal: string | null;
  weekly_hours: number | null;
  onboarding_complete: boolean;
  path_assigned_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface LearningPath {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimated_weeks: number | null;
  thumbnail_url: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  path_id: string | null;
  instructor_id: string | null;
  title: string;
  description: string | null;
  slug: string;
  difficulty: string | null;
  thumbnail_url: string | null;
  is_published: boolean;
  price: number;
  stripe_price_id: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Lesson {
  id: string;
  course_id: string | null;
  title: string;
  order_index: number;
  type: "video" | "lab" | "quiz" | "challenge";
  video_url: string | null;
  content_md: string | null;
  summary: string | null;
  duration_mins: number | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  enrolled_at: string;
  completed_at: string | null;
  progress_pct: number;
}

export interface LessonCompletion {
  id: string;
  user_id: string;
  lesson_id: string;
  completed_at: string;
  quiz_score: number | null;
}

export interface LabSession {
  id: string;
  user_id: string;
  lab_id: string;
  started_at: string;
  completed_at: string | null;
  attempts: { command: string; result: string; timestamp: string }[];
  hint_level: "general" | "specific" | "near-answer";
  last_active: string | null;
}

export interface Certificate {
  id: string;
  user_id: string;
  path_id: string | null;
  course_id: string | null;
  issued_at: string;
  pdf_url: string | null;
  share_token: string;
}

export interface ForumPost {
  id: string;
  user_id: string;
  course_id: string | null;
  parent_id: string | null;
  title: string | null;
  body: string;
  is_answered: boolean;
  is_flagged: boolean;
  tag: string | null;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: "churn_nudge" | "win" | "streak" | "progress" | "system";
  message: string;
  is_read: boolean;
  action_url: string | null;
  created_at: string;
}

export interface AgentLog {
  id: string;
  user_id: string | null;
  agent_name: string;
  input: Record<string, unknown>;
  output: string;
  intent: string | null;
  tokens_used: number | null;
  created_at: string;
}

// API Request Types

export type PlatformAutoRequest = {
  action:
    | "escalate_hint"
    | "tag_forum_post"
    | "review_course"
    | "generate_certificate"
    | "bulk_operation";
  payload: Record<string, unknown>;
};

export type CareerAdvisorRequest = {
  userId: string;
  message: string;
  conversationHistory: { role: "user" | "assistant"; content: string }[];
};

// Subscription Types

export type SubscriptionPlan = "free" | "pro" | "lifetime";

export interface SubscriptionEntitlements {
  canAccessAllPaths: boolean;
  canAccessAllLabs: boolean;
  canAccessCertificates: boolean;
  canUseAIAssistant: boolean;
}

export function getEntitlements(plan: SubscriptionPlan): SubscriptionEntitlements {
  switch (plan) {
    case "free":
      return {
        canAccessAllPaths: false,
        canAccessAllLabs: false,
        canAccessCertificates: false,
        canUseAIAssistant: false,
      };
    case "pro":
    case "lifetime":
      return {
        canAccessAllPaths: true,
        canAccessAllLabs: true,
        canAccessCertificates: true,
        canUseAIAssistant: true,
      };
  }
}
