import Link from "next/link";
import { Shield, MessageCircle, Search, Plus, ArrowRight } from "lucide-react";

const forumPosts = [
  {
    id: 1,
    title: "How to get started with Nmap?",
    body: "I'm new to network scanning and want to learn Nmap. What are the best resources to get started?",
    author: "NewbieSec",
    course: "Network Security Fundamentals",
    replies: 12,
    isAnswered: true,
    tag: "lab-help",
    createdAt: "2 hours ago",
  },
  {
    id: 2,
    title: "Best path for a career change?",
    body: "I'm coming from a non-tech background. Which learning path should I start with?",
    author: "CareerSwitcher",
    course: null,
    replies: 24,
    isAnswered: true,
    tag: "career-advice",
    createdAt: "5 hours ago",
  },
  {
    id: 3,
    title: "Metasploit not working on Kali Linux",
    body: "Getting an error when running msfconsole. Has anyone encountered this before?",
    author: "PenTestNewbie",
    course: "Metasploit Basics",
    replies: 8,
    isAnswered: false,
    tag: "tool-issue",
    createdAt: "1 day ago",
  },
  {
    id: 4,
    title: "Comparison: CompTIA Security+ vs CEH",
    body: "Which certification should I get first? Planning to enter the industry soon.",
    author: "CertHunter",
    course: null,
    replies: 31,
    isAnswered: true,
    tag: "certification",
    createdAt: "2 days ago",
  },
  {
    id: 5,
    title: "Wireshark capture filter not working",
    body: "Trying to filter HTTP traffic but getting no results. What am I doing wrong?",
    author: "PacketSniffer",
    course: "Wireshark Packet Analysis",
    replies: 5,
    isAnswered: false,
    tag: "lab-help",
    createdAt: "3 days ago",
  },
];

const tags = [
  { name: "All Topics", count: 156 },
  { name: "lab-help", count: 45 },
  { name: "concept-question", count: 32 },
  { name: "tool-issue", count: 28 },
  { name: "career-advice", count: 24 },
  { name: "course-feedback", count: 15 },
  { name: "bug-report", count: 12 },
];

export default function CommunityPage() {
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
            <Link href="/labs" className="text-sm font-medium hover:text-primary transition-colors">
              Labs
            </Link>
            <Link href="/community" className="text-sm font-medium text-primary">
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
      <section className="pt-32 pb-8 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold mb-2">Community</h1>
              <p className="text-muted-foreground">
                Connect with fellow learners, ask questions, and share knowledge.
              </p>
            </div>
            <Link
              href="/community/new"
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Post
            </Link>
          </div>
        </div>
      </section>

      <section className="py-6 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-4 gap-8">
            {/* Sidebar - Tags */}
            <div className="md:col-span-1">
              <div className="p-4 rounded-lg border border-border bg-card">
                <h3 className="font-semibold mb-4">Topics</h3>
                <div className="space-y-2">
                  {tags.map((tag) => (
                    <button
                      key={tag.name}
                      className="flex items-center justify-between w-full px-3 py-2 rounded-md text-sm hover:bg-secondary transition-colors"
                    >
                      <span>{tag.name}</span>
                      <span className="text-muted-foreground">{tag.count}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Main Content - Posts */}
            <div className="md:col-span-3">
              {/* Search */}
              <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search discussions..."
                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-border bg-card focus:border-primary focus:outline-none"
                />
              </div>

              {/* Posts */}
              <div className="space-y-4">
                {forumPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/community/${post.id}`}
                    className="block p-6 rounded-lg border border-border bg-card hover:border-primary transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {post.isAnswered && (
                            <span className="px-2 py-0.5 text-xs bg-green-500/10 text-green-500 rounded-full">
                              Answered
                            </span>
                          )}
                          <span className="px-2 py-0.5 text-xs bg-secondary text-secondary-foreground rounded-full">
                            {post.tag}
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold mb-2 hover:text-primary transition-colors">
                          {post.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                          {post.body}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>by {post.author}</span>
                          {post.course && <span>in {post.course}</span>}
                          <span>•</span>
                          <span>{post.createdAt}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <MessageCircle className="h-4 w-4" />
                            {post.replies} replies
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border mt-12">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} CyberVault. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
