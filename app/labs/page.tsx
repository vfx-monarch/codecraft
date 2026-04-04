import Link from "next/link";
import { Shield, Terminal, Lock, Globe, Server, ArrowRight, Play } from "lucide-react";

const labs = [
  {
    id: 1,
    title: "Nmap Network Scanning",
    description: "Learn to discover hosts and services on a computer network using Nmap.",
    difficulty: "Beginner",
    duration: "45 mins",
    tools: ["Nmap"],
    path: "Cybersecurity Foundations",
  },
  {
    id: 2,
    title: "SQL Injection Attack",
    description: "Practice exploiting SQL injection vulnerabilities in a safe lab environment.",
    difficulty: "Intermediate",
    duration: "60 mins",
    tools: ["Burp Suite", "SQLMap"],
    path: "Ethical Hacking",
  },
  {
    id: 3,
    title: "Wireshark Packet Capture",
    description: "Capture and analyze network packets to understand network traffic.",
    difficulty: "Beginner",
    duration: "40 mins",
    tools: ["Wireshark"],
    path: "Defensive Security",
  },
  {
    id: 4,
    title: "Metasploit Framework",
    description: "Introduction to the Metasploit Framework for penetration testing.",
    difficulty: "Intermediate",
    duration: "75 mins",
    tools: ["Metasploit"],
    path: "Ethical Hacking",
  },
  {
    id: 5,
    title: "Network Traffic Analysis",
    description: "Analyze suspicious network traffic to detect potential threats.",
    difficulty: "Intermediate",
    duration: "55 mins",
    tools: ["Wireshark", "Tcpdump"],
    path: "Defensive Security",
  },
  {
    id: 6,
    title: "XSS Attack Lab",
    description: "Practice identifying and exploiting cross-site scripting vulnerabilities.",
    difficulty: "Intermediate",
    duration: "50 mins",
    tools: ["Burp Suite", "Firefox"],
    path: "Ethical Hacking",
  },
  {
    id: 7,
    title: "AWS IAM Configuration",
    description: "Learn to properly configure IAM roles and policies in AWS.",
    difficulty: "Advanced",
    duration: "60 mins",
    tools: ["AWS Console"],
    path: "Cloud Security",
  },
  {
    id: 8,
    title: "Password Cracking",
    description: "Understand password security by testing various password cracking techniques.",
    difficulty: "Advanced",
    duration: "70 mins",
    tools: ["John the Ripper", "Hashcat"],
    path: "Ethical Hacking",
  },
];

export default function LabsPage() {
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
            <Link href="/courses" className="text-sm font-medium hover:text-primary transition-colors">
              Courses
            </Link>
            <Link href="/labs" className="text-sm font-medium text-primary">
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
              Hands-On Labs
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Practice cybersecurity skills in safe, browser-based lab environments 
              with real tools like Nmap, Metasploit, and Wireshark.
            </p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-6 px-4 border-b border-border">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-wrap gap-4">
            <button className="px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium">
              All Labs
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

      {/* Labs Grid */}
      <section className="py-12 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {labs.map((lab) => (
              <div
                key={lab.id}
                className="p-6 rounded-lg border border-border bg-card card-hover"
              >
                <div className="flex items-center gap-2 text-sm text-primary mb-3">
                  <Terminal className="h-4 w-4" />
                  {lab.path}
                </div>
                <h3 className="text-lg font-semibold mb-2">{lab.title}</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {lab.description}
                </p>
                <div className="flex flex-wrap gap-2 mb-4">
                  {lab.tools.map((tool) => (
                    <span
                      key={tool}
                      className="px-2 py-1 text-xs bg-secondary rounded-full text-secondary-foreground"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>{lab.difficulty}</span>
                    <span>{lab.duration}</span>
                  </div>
                  <Link
                    href={`/labs/${lab.id}`}
                    className="inline-flex items-center justify-center rounded-md border border-primary px-3 py-1.5 text-sm font-medium text-primary hover:bg-primary/10 transition-colors"
                  >
                    <Play className="h-4 w-4 mr-1" />
                    Start Lab
                  </Link>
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
            Ready to Get Hands-On?
          </h2>
          <p className="text-muted-foreground mb-6">
            Start with free labs and upgrade to access all our interactive environments.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/sign-up"
              className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Start Free
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center rounded-md border border-border bg-card px-6 py-3 font-medium hover:bg-accent transition-colors"
            >
              View Pricing
            </Link>
          </div>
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
