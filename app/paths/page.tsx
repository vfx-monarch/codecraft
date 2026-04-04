import Link from "next/link";
import { Shield, Terminal, Cloud, Lock, ArrowRight, Clock, Users } from "lucide-react";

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
      "Security Operations",
      "Incident Response",
      "Threat Intelligence",
      "Log Analysis",
      "SIEM Fundamentals",
      "Malware Analysis",
    ],
  },
  {
    slug: "cloud-security",
    title: "Cloud Security",
    description: "Secure cloud infrastructure across AWS, Azure, and GCP. Learn cloud architecture, identity management, and compliance.",
    difficulty: "Advanced",
    duration: "8 weeks",
    students: "800+",
    courses: 12,
    icon: Cloud,
    color: "text-purple-400",
    bgColor: "bg-purple-500/10",
    topics: [
      "Cloud Architecture",
      "Identity & Access Management",
      "Cloud Network Security",
      "Data Protection",
      "Compliance & Governance",
      "Cloud Security Tools",
    ],
  },
];

export default function PathsPage() {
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
            <Link href="/paths" className="text-sm font-medium text-primary">
              Learning Paths
            </Link>
            <Link href="/courses" className="text-sm font-medium hover:text-primary transition-colors">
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
              Learning Paths
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Structured curricula designed by industry experts to take you from 
              beginner to job-ready cybersecurity professional.
            </p>
          </div>
        </div>
      </section>

      {/* Paths Grid */}
      <section className="py-12 px-4 pb-20">
        <div className="container mx-auto max-w-6xl">
          <div className="space-y-8">
            {paths.map((path) => (
              <div
                key={path.slug}
                className="p-8 rounded-lg border border-border bg-card"
              >
                <div className="flex flex-col lg:flex-row gap-8">
                  {/* Left - Info */}
                  <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className={`p-3 rounded-lg ${path.bgColor}`}>
                        <path.icon className={`h-8 w-8 ${path.color}`} />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold">{path.title}</h2>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                          <span className="inline-flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {path.duration}
                          </span>
                          <span className="inline-flex items-center">
                            <Users className="h-4 w-4 mr-1" />
                            {path.students} students
                          </span>
                          <span>{path.courses} courses</span>
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-muted-foreground mb-6">
                      {path.description}
                    </p>

                    <div className="flex flex-wrap gap-2 mb-6">
                      {path.topics.map((topic) => (
                        <span
                          key={topic}
                          className="px-3 py-1 text-sm bg-secondary rounded-full text-secondary-foreground"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>

                    <Link
                      href={`/paths/${path.slug}`}
                      className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                    >
                      Start This Path
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </div>

                  {/* Right - Stats */}
                  <div className="lg:w-64 space-y-4">
                    <div className="p-4 rounded-lg bg-background border border-border">
                      <div className="text-sm text-muted-foreground mb-1">Difficulty</div>
                      <div className="text-lg font-semibold">{path.difficulty}</div>
                    </div>
                    <div className="p-4 rounded-lg bg-background border border-border">
                      <div className="text-sm text-muted-foreground mb-1">Duration</div>
                      <div className="text-lg font-semibold">{path.duration}</div>
                    </div>
                    <div className="p-4 rounded-lg bg-background border border-border">
                      <div className="text-sm text-muted-foreground mb-1">Courses</div>
                      <div className="text-lg font-semibold">{path.courses}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-primary/5">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-2xl font-bold mb-4">
            Not Sure Which Path is Right for You?
          </h2>
          <p className="text-muted-foreground mb-6">
            Take our AI-powered assessment to find the perfect learning path based on 
            your background and career goals.
          </p>
          <Link
            href="/onboarding"
            className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Take Assessment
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
