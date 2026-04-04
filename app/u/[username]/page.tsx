import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
} from "recharts";
import Link from "next/link";

// Badge definitions with tooltips
const BADGE_DEFINITIONS = [
  {
    name: "First Blood",
    earned: "Completed their very first CyberVault lab",
    why: "Why it matters: Shows the learner took action and followed through — not just signed up and left.",
  },
  {
    name: "Speed Runner",
    earned: "Finished a lab in under half the estimated time",
    why: "Why it matters: Demonstrates strong existing knowledge and ability to work efficiently under pressure.",
  },
  {
    name: "Persistence",
    earned: "Failed a lab 3 or more times and came back to complete it",
    why: "Why it matters: Proves the learner does not give up when things get hard — critical in real security work.",
  },
  {
    name: "Community Hero",
    earned: "Answered 10 or more questions in the community forum",
    why: "Why it matters: Teaching others shows communication and collaboration skills valued in any security team.",
  },
  {
    name: "Early Adopter",
    earned: "Joined CyberVault within the first 100 users",
    why: "Why it matters: Shows curiosity and initiative — sought out new resources before they became mainstream.",
  },
  {
    name: "Silent Hunter",
    earned: "Completed 10 labs in a row without requesting a single hint",
    why: "Why it matters: Proves independent problem-solving ability critical for any field security analyst.",
  },
  {
    name: "Night Owl",
    earned: "Completed a lab between midnight and 4am",
    why: "Why it matters: Security incidents do not follow business hours — shows dedication beyond the 9-5.",
  },
  {
    name: "CTF Crusher",
    earned: "Placed top 3 in a CyberVault Capture the Flag challenge",
    why: "Why it matters: CTF top 3 placement is the closest thing to real-world offensive security performance.",
  },
  {
    name: "Path Master",
    earned: "Completed every course, lab, and challenge in a full learning path",
    why: "Why it matters: Full path completion proves structured comprehensive knowledge not just cherry-picked skills.",
  },
  {
    name: "Weekend Warrior",
    earned: "Completed labs every Saturday and Sunday for 4 consecutive weeks",
    why: "Why it matters: Personal development outside work hours shows genuine passion for the field.",
  },
];

// Hacker title thresholds
const HACKER_TITLES = [
  { title: "Security Apprentice", min: 0 },
  { title: "Security Analyst I", min: 100 },
  { title: "Security Analyst II", min: 250 },
  { title: "Security Engineer", min: 500 },
  { title: "Senior Security Engineer", min: 1000 },
  { title: "Security Expert", min: 2500 },
];

function getHackerTitle(score: number): string {
  for (const t of HACKER_TITLES) {
    if (score < t.min) return HACKER_TITLES[HACKER_TITLES.indexOf(t) - 1]?.title || "Security Apprentice";
  }
  return "Security Expert";
}

function getDedicationMessage(score: number): string {
  if (score >= 90) return "Outstanding dedication! You're on fire with consistent learning.";
  if (score >= 70) return "Strong commitment to learning cybersecurity fundamentals.";
  if (score >= 50) return "Building momentum with steady progress on your journey.";
  if (score >= 30) return "Great start! Keep pushing to build consistent habits.";
  if (score >= 10) return "You've begun your cybersecurity journey. Stay focused!";
  return "Every expert starts somewhere. Complete your first lab to begin!";
}

interface PageProps {
  params: Promise<{ username: string }>;
}

export default async function ProfilePage({ params }: PageProps) {
  const { username } = await params;
  const supabase = await createClient();

  // Fetch user by username
  const { data: user, error: userError } = await supabase
    .from("users")
    .select("*")
    .eq("username", username)
    .single();

  if (userError || !user) {
    notFound();
  }

  // Check if profile is private
  if (user.profile_public === false) {
    return (
      <div className="min-h-screen bg-[#0a0f1a] flex items-center justify-center p-4">
        <div className="bg-[#111827] rounded-lg p-8 text-center">
          <h1 className="text-xl font-semibold text-white">This profile is private</h1>
        </div>
      </div>
    );
  }

  // Fetch skill scores
  const { data: skillScores } = await supabase
    .from("skill_scores")
    .select("*")
    .eq("user_id", user.id)
    .single();

  // Fetch badges
  const { data: badges } = await supabase
    .from("badges")
    .select("*")
    .eq("user_id", user.id);

  // Fetch enrollments with paths
  const { data: enrollments } = await supabase
    .from("enrollments")
    .select(`
      *,
      course:courses(
        *,
        path:learning_paths(*)
      )
    `)
    .eq("user_id", user.id);

  // Fetch certificates
  const { data: certificates } = await supabase
    .from("certificates")
    .select("*")
    .eq("user_id", user.id);

  // Fetch completed labs
  const { data: completedLabs } = await supabase
    .from("lesson_completions")
    .select(`
      *,
      lesson:lessons(
        title,
        type,
        difficulty,
        course:courses(title)
      )
    `)
    .eq("user_id", user.id);

  const labsCompleted = completedLabs?.filter(
    (lc: any) => lc.lesson?.type === "lab"
  ) || [];

  // Count forum posts for Community Hero badge
  const { count: forumPosts } = await supabase
    .from("forum_posts")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id);

  const skillData = [
    { skill: "Networking", value: skillScores?.networking || 0 },
    { skill: "Web hacking", value: skillScores?.web_hacking || 0 },
    { skill: "Exploitation", value: skillScores?.exploitation || 0 },
    { skill: "Forensics", value: skillScores?.forensics || 0 },
    { skill: "Cloud security", value: skillScores?.cloud_security || 0 },
  ];

  const hackerTitle = getHackerTitle(user.dedication_score || 0);
  const dedicationMessage = getDedicationMessage(user.dedication_score || 0);
  const earnedBadgeNames = badges?.map((b: any) => b.badge_name) || [];

  // Copy profile URL handler (client-side only)
  const profileUrl = `cybervault.io/u/${username}`;

  return (
    <div className="min-h-screen bg-[#0a0f1a] text-[#c8d0dc]">
      {/* Share and LinkedIn buttons */}
      <div className="max-w-[800px] mx-auto pt-6 px-4 flex justify-end gap-3">
        <button
          onClick={() => {
            navigator.clipboard.writeText(profileUrl);
          }}
          className="bg-[#111827] text-[#00d4aa] px-4 py-2 rounded border border-[#1e293b] hover:bg-[#1e293b] transition-colors text-sm"
        >
          Share Profile
        </button>
        <a
          href={`https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=CyberVault&organizationName=CyberVault&issueYear=${new Date().getFullYear()}&certUrl=${encodeURIComponent(`https://cybervault.io/u/${username}`)}&certId=${user.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-[#111827] text-[#00d4aa] px-4 py-2 rounded border border-[#1e293b] hover:bg-[#1e293b] transition-colors text-sm"
        >
          Add to LinkedIn
        </a>
      </div>

      <div className="max-w-[800px] mx-auto px-4 py-8 space-y-8">
        {/* Header Section */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-medium text-white">{user.full_name}</h1>
          <p className="text-[#00d4aa] text-lg">{hackerTitle}</p>
          {user.location && (
            <p className="text-[#8892a4]">{user.location}</p>
          )}
          {user.bio && (
            <p className="text-[#c8d0dc] mt-4 max-w-md mx-auto">{user.bio}</p>
          )}
        </div>

        {/* Stats Bar - 4 columns on desktop, 2x2 on mobile */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#111827] rounded-lg p-4 text-center">
            <div className="text-[#00d4aa] text-2xl font-bold">{labsCompleted.length}</div>
            <div className="text-[#8892a4] text-sm">Labs Completed</div>
          </div>
          <div className="bg-[#111827] rounded-lg p-4 text-center">
            <div className="text-[#00d4aa] text-2xl font-bold flex items-center justify-center gap-1">
              {user.current_streak > 0 && "🔥"} {user.current_streak || 0}
            </div>
            <div className="text-[#8892a4] text-sm">Day Streak</div>
          </div>
          <div className="bg-[#111827] rounded-lg p-4 text-center">
            <div className="text-[#00d4aa] text-2xl font-bold">{certificates?.length || 0}</div>
            <div className="text-[#8892a4] text-sm">Certificates</div>
          </div>
          <div className="bg-[#111827] rounded-lg p-4 text-center">
            <div className="text-[#00d4aa] text-2xl font-bold flex items-center justify-center gap-1">
              🏆 {user.best_streak || 0}
            </div>
            <div className="text-[#8892a4] text-sm">Best Streak</div>
          </div>
        </div>

        {/* Dedication Score Card */}
        <div className="bg-[#111827] rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div className="text-[#00d4aa] text-5xl font-bold">{user.dedication_score || 0}</div>
            <div className="text-[#8892a4] text-sm max-w-[300px]">{dedicationMessage}</div>
          </div>
        </div>

        {/* Learning DNA - Skill Bars */}
        <div>
          <h2 className="text-xs uppercase tracking-wider text-[#8892a4] mb-4">Learning DNA</h2>
          <div className="space-y-3">
            {skillData.map((item) => (
              <div key={item.skill} className="flex items-center gap-3">
                <div className="w-28 text-sm text-[#8892a4]">{item.skill}</div>
                <div className="flex-1 bg-[#1e293b] rounded-full h-2">
                  <div
                    className="bg-[#00d4aa] h-2 rounded-full"
                    style={{ width: `${Math.min(item.value, 100)}%` }}
                  />
                </div>
                <div className="w-10 text-right text-[#00d4aa] text-sm">{item.value}%</div>
              </div>
            ))}
          </div>
        </div>

        {/* Radar Chart */}
        <div>
          <h2 className="text-xs uppercase tracking-wider text-[#8892a4] mb-4">Skill Radar</h2>
          <div className="bg-[#111827] rounded-lg p-4 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={skillData}>
                <PolarGrid stroke="#1e293b" />
                <PolarAngleAxis
                  dataKey="skill"
                  tick={{ fill: "#8892a4", fontSize: 12 }}
                />
                <Radar
                  dataKey="value"
                  stroke="#00d4aa"
                  fill="#00d4aa"
                  fillOpacity={0.15}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Signature Skill Badge */}
        {user.signature_skill && (
          <div>
            <span className="inline-block px-4 py-1 rounded-full border border-[#00d4aa] bg-[#0f2d25] text-[#00d4aa] text-sm">
              {user.signature_skill}
            </span>
          </div>
        )}

        {/* Completed Paths and Certificates */}
        {enrollments && enrollments.length > 0 && (
          <div>
            <h2 className="text-xs uppercase tracking-wider text-[#8892a4] mb-4">Learning Paths</h2>
            <div className="space-y-3">
              {enrollments.map((enrollment: any) => (
                <div key={enrollment.id} className="bg-[#111827] rounded-lg p-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-white">{enrollment.course?.path?.title || "Unknown Path"}</span>
                    {enrollment.completed_at && (
                      <span className="text-[#8892a4] text-sm">
                        Completed {new Date(enrollment.completed_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <div className="bg-[#1e293b] rounded-full h-2 mb-2">
                    <div
                      className="bg-[#00d4aa] h-2 rounded-full"
                      style={{ width: `${enrollment.progress_pct || 0}%` }}
                    />
                  </div>
                  {enrollment.progress_pct === 100 && (
                    <a
                      href={`/certificates/${enrollment.certificate?.share_token}`}
                      className="text-[#00d4aa] text-sm hover:underline"
                    >
                      View Certificate →
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Completed Labs List */}
        {labsCompleted.length > 0 && (
          <div>
            <h2 className="text-xs uppercase tracking-wider text-[#8892a4] mb-4">Completed Labs</h2>
            <div className="space-y-2">
              {labsCompleted.map((lab: any) => (
                <div
                  key={lab.id}
                  className="bg-[#111827] rounded-lg p-4 flex justify-between items-center"
                >
                  <div>
                    <div className="text-white">{lab.lesson?.title || "Unknown Lab"}</div>
                    <div className="text-[#8892a4] text-sm">
                      {lab.lesson?.difficulty || "Beginner"}
                    </div>
                  </div>
                  <div className="text-[#8892a4] text-sm">
                    {new Date(lab.completed_at).toLocaleDateString()}
                    {lab.quiz_score && ` • ${lab.quiz_score}%`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Wall of Achievements - Badges */}
        <div>
          <h2 className="text-xs uppercase tracking-wider text-[#8892a4] mb-4">Wall of Achievements</h2>
          <div className="flex flex-wrap gap-3">
            {BADGE_DEFINITIONS.map((badge) => {
              const isEarned = earnedBadgeNames.includes(badge.name);
              return (
                <div key={badge.name} className="relative group">
                  <div
                    className={`px-3 py-2 rounded-full text-sm cursor-help ${
                      isEarned
                        ? "bg-[#0f2d25] text-[#00d4aa] border border-[#0f6e56]"
                        : "bg-[#111827] text-[#3d4a5c] border border-[#1e293b]"
                    }`}
                  >
                    {badge.name}
                  </div>
                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 min-w-[220px] bg-[#1e293b] border border-[#2d3f55] rounded-lg p-3 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-opacity z-10">
                    <div className="text-[#00d4aa] font-medium text-sm mb-1">{badge.name}</div>
                    <div className="text-[#8892a4] text-xs mb-2">Earned by: {badge.earned}</div>
                    <div className="text-[#c8d0dc] text-xs">{badge.why}</div>
                    <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#2d3f55]" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Employer Verification Box */}
        <div className="bg-[#111827] rounded-lg p-6 flex items-start gap-4">
          <div className="text-[#00d4aa] text-2xl">✓</div>
          <div>
            <h3 className="text-white font-medium mb-1">All badges independently verified by CyberVault</h3>
            <p className="text-[#8892a4] text-sm mb-2">
              Every badge on this profile was awarded automatically by CyberVault's system based on real lab activity data. They cannot be self-awarded or purchased.
            </p>
            <a href="#" className="text-[#00d4aa] text-sm hover:underline">
              View full verification report →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
