import Link from "next/link";
import Image from "next/image";
import { Shield, Terminal, Cloud, Lock, ArrowLeft, Clock, Users, BookOpen } from "lucide-react";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const paths = [
  {
    slug: "cybersecurity-foundations",
    title: "Cybersecurity Foundations",
    description: "Master the fundamentals of cybersecurity. Learn networking basics, security principles, and how to think like a security professional.",
    difficulty: "Beginner",
    duration: "8 weeks",
    students: "2,500+",
    courses: 12,
    icon: Shield,
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
    topics: [
      "Networking Fundamentals",
      "Security Principles",
      "Risk Assessment",
      "Security Policies",
      "Introduction to Cryptography",
      "Malware Basics",
    ],
  },
  {
    slug: "ethical-hacking",
    title: "Ethical Hacking",
    description: "Become a penetration tester. Learn to identify vulnerabilities, exploit systems ethically, and report findings professionally.",
    difficulty: "Intermediate",
    duration: "12 weeks",
    students: "1,800+",
    courses: 18,
    icon: Terminal,
    color: "text-red-400",
    bgColor: "bg-red-500/10",
    topics: [
      "Reconnaissance & Footprinting",
      "Scanning Networks",
      "Enumeration",
      "Vulnerability Analysis",
      "System Hacking",
      "Web Application Testing",
    ],
  },
  {
    slug: "defensive-security",
    title: "Defensive Security (Blue Team)",
    description: "Learn to defend organizations from cyber threats. Master incident response, threat hunting, and security operations.",
    difficulty: "Intermediate",
    duration: "10 weeks",
    students: "1,200+",
    courses: 15,
    icon: Lock,
    color: "text-green-400",
    bgColor: "bg-green-500/10",
    topics: [
      "Security Operations Center (SOC)",
      "Incident Response",
      "Threat Hunting",
      "Log Analysis",
      "SIEM & SIEM Tools",
      "Malware Analysis",
    ],
  },
  {
    slug: "cloud-security",
    title: "Cloud Security",
    description: "Secure cloud environments across AWS, Azure, and GCP. Learn cloud architecture, identity management, and compliance.",
    difficulty: "Intermediate",
    duration: "8 weeks",
    students: "950+",
    courses: 10,
    icon: Cloud,
    color: "text-cyan-400",
    bgColor: "bg-cyan-500/10",
    topics: [
      "Cloud Architecture Fundamentals",
      "Identity & Access Management",
      "Cloud Storage Security",
      "Network Security in the Cloud",
      "Compliance & Governance",
      "Cloud Native Security Tools",
    ],
  },
];

export default async function PathDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const path = paths.find((p) => p.slug === slug);

  if (!path) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Path Not Found</h1>
          <p className="text-muted-foreground mb-8">
            The learning path you're looking for doesn't exist.
          </p>
          <Link
            href="/paths"
            className="inline-flex items-center text-primary hover:underline"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Paths
          </Link>
        </div>
      </div>
    );
  }

  // Fetch courses for this path from Supabase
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

  const { data: courses } = await supabase
    .from("courses")
    .select("id, title, subtitle, thumbnail_url, difficulty, estimated_duration, price, is_published")
    .eq("path_id", slug)
    .eq("is_published", true)
    .order("created_at", { ascending: true });

  const IconComponent = path.icon;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border">
        <div className="container mx-auto px-4 py-8">
          <Link
            href="/paths"
            className="inline-flex items-center text-muted-foreground hover:text-foreground mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Paths
          </Link>

          <div className="flex items-start gap-6">
            <div className={`p-4 rounded-xl ${path.bgColor}`}>
              <IconComponent className={`h-12 w-12 ${path.color}`} />
            </div>
            <div className="flex-1">
              <h1 className="text-4xl font-bold mb-2">{path.title}</h1>
              <p className="text-xl text-muted-foreground mb-4">{path.description}</p>
              
              <div className="flex flex-wrap gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{path.duration}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span>{path.students} students</span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                  <span>{path.courses} courses</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Topics */}
      <div className="container mx-auto px-4 py-8">
        <h2 className="text-2xl font-semibold mb-6">What You'll Learn</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {path.topics.map((topic, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-4 rounded-lg bg-card border border-border"
            >
              <div className="h-2 w-2 rounded-full bg-primary" />
              <span>{topic}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Courses */}
      <div className="container mx-auto px-4 py-8">
        <h2 className="text-2xl font-semibold mb-6">Courses in This Path</h2>
        
        {courses && courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Link
                key={course.id}
                href={`/courses/${course.id}`}
                className="group block rounded-xl border border-border bg-card overflow-hidden hover:border-primary/50 transition-colors"
              >
                <div className="aspect-video relative bg-muted">
                  {course.thumbnail_url ? (
                    <Image
                      src={course.thumbnail_url}
                      alt={course.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <BookOpen className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold mb-1 group-hover:text-primary transition-colors">
                    {course.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {course.subtitle}
                  </p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground capitalize">{course.difficulty}</span>
                    <span className="text-muted-foreground">{course.estimated_duration}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              No courses available in this path yet. Check back soon!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
