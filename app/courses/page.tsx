import Link from "next/link";
import { Shield, Clock, Users, BookOpen, ArrowRight } from "lucide-react";

const courses = [
  {
    slug: "network-security-fundamentals",
    title: "Network Security Fundamentals",
    description: "Learn the basics of securing computer networks, understanding firewalls, VPNs, and network protocols.",
    path: "Cybersecurity Foundations",
    difficulty: "Beginner",
    duration: "4 hours",
    students: 1250,
    lessons: 12,
    instructor: "Alex Chen",
  },
  {
    slug: "introduction-to-ethical-hacking",
    title: "Introduction to Ethical Hacking",
    description: "Start your journey into penetration testing with hands-on labs and real-world scenarios.",
    path: "Ethical Hacking",
    difficulty: "Intermediate",
    duration: "6 hours",
    students: 980,
    lessons: 18,
    instructor: "Sarah Martinez",
  },
  {
    slug: "metasploit-basics",
    title: "Metasploit Basics",
    description: "Master the fundamentals of Metasploit framework for penetration testing.",
    path: "Ethical Hacking",
    difficulty: "Intermediate",
    duration: "5 hours",
    students: 720,
    lessons: 15,
    instructor: "Sarah Martinez",
  },
  {
    slug: "wireshark-packet-analysis",
    title: "Wireshark Packet Analysis",
    description: "Learn to capture and analyze network traffic to detect anomalies and security issues.",
    path: "Defensive Security",
    difficulty: "Intermediate",
    duration: "4 hours",
    students: 650,
    lessons: 10,
    instructor: "Mike Johnson",
  },
  {
    slug: "incident-response-essentials",
    title: "Incident Response Essentials",
    description: "Understand the incident response lifecycle and how to handle security breaches.",
    path: "Defensive Security",
    difficulty: "Intermediate",
    duration: "5 hours",
    students: 540,
    lessons: 14,
    instructor: "Mike Johnson",
  },
  {
    slug: "aws-security",
    title: "AWS Security Fundamentals",
    description: "Learn to secure Amazon Web Services infrastructure and applications.",
    path: "Cloud Security",
    difficulty: "Advanced",
    duration: "6 hours",
    students: 420,
    lessons: 16,
    instructor: "Jennifer Lee",
  },
];

export default function CoursesPage() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">CyberVault</span>
          </Link>
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/paths" className="text-sm font-medium hover:text-primary transition-colors">
              Learning Paths
            </Link>
            <Link href="/courses" className="text-sm font-medium text-primary">
              Courses
            </Link>
            <Link href="/labs" className="text-sm font-medium hover:text-primary transition-colors">
              Labs
            </Link>
            <Link href="/community" className="text-sm font-medium hover:text-primary transition-colors">
              Community
            </Link>
            <Link href="/pricing" className="text-sm font-medium hover:text-primary transition-colors">
              Pricing
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/sign-in" className="text-sm font-medium hover:text-primary transition-colors">
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Header */}
      <section className="pt-32 pb-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Courses
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Browse our comprehensive library of cybersecurity courses, 
              from fundamentals to advanced topics.
            </p>
          </div>
        </div>
      </section>

      {/* Course Filters */}
      <section className="py-6 px-4 border-b border-border">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-wrap gap-4">
            <button className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium">
              All Courses
            </button>
            <button className="px-4 py-2 rounded-full border border-border bg-card text-sm font-medium hover:border-primary transition-colors">
              Beginner
            </button>
            <button className="px-4 py-2 rounded-full border border-border bg-card text-sm font-medium hover:border-primary transition-colors">
              Intermediate
            </button>
            <button className="px-4 py-2 rounded-full border border-border bg-card text-sm font-medium hover:border-primary transition-colors">
              Advanced
            </button>
          </div>
        </div>
      </section>

      {/* Course Grid */}
      <section className="py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <Link
                key={course.slug}
                href={`/courses/${course.slug}`}
                className="group p-6 rounded-lg border border-border bg-card card-hover"
              >
                <div className="flex items-center gap-2 text-sm text-primary mb-3">
                  <BookOpen className="h-4 w-4" />
                  {course.path}
                </div>
                <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
                  {course.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {course.description}
                </p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {course.duration}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {course.students}
                  </span>
                  <span>{course.lessons} lessons</span>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div className="text-sm">
                    <span className="text-muted-foreground">Instructor:</span>{" "}
                    <span className="font-medium">{course.instructor}</span>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-primary/5">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-2xl font-bold mb-4">
            Want to Create Your Own Course?
          </h2>
          <p className="text-muted-foreground mb-6">
            Share your cybersecurity expertise and earn revenue by becoming an instructor.
          </p>
          <Link
            href="/instructor"
            className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Become an Instructor
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} CyberVault. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
