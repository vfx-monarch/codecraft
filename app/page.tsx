import Link from "next/link";
import { 
  Shield, 
  Terminal, 
  GraduationCap, 
  Users, 
  Award, 
  Zap,
  ArrowRight,
  CheckCircle2,
  Trophy,
  TerminalSquare,
  Network,
  BookOpen,
  Target,
  MessageSquare
} from "lucide-react";

const paths = [
  {
    slug: "cybersecurity-foundations",
    title: "Cybersecurity Foundations",
    description: "Start your journey with the fundamentals of security",
    difficulty: "Beginner",
    duration: "8 weeks",
    icon: Shield,
  },
  {
    slug: "ethical-hacking",
    title: "Ethical Hacking",
    description: "Master offensive security and penetration testing",
    difficulty: "Intermediate",
    duration: "12 weeks",
    icon: Terminal,
  },
  {
    slug: "defensive-security",
    title: "Defensive Security",
    description: "Learn threat detection and incident response",
    difficulty: "Intermediate",
    duration: "10 weeks",
    icon: Shield,
  },
  {
    slug: "cloud-security",
    title: "Cloud Security",
    description: "Secure cloud infrastructure and applications",
    difficulty: "Advanced",
    duration: "8 weeks",
    icon: Cloud,
  },
];

const services = [
  {
    icon: Trophy,
    title: "Practice and Competition",
    description: "Weekly CTF Challenges",
    details: [
      "New challenge every week",
      "Leaderboard",
      "Winners get badges",
      "Top 3 get certificate",
      "Keeps learners coming back"
    ]
  },
  {
    icon: TerminalSquare,
    title: "Practice Sandbox",
    description: "Free environment to practice anytime",
    details: [
      "Not tied to a course",
      "Just open terminal and explore",
      "Real-world scenarios",
      "Safe learning environment"
    ]
  },
  {
    icon: Network,
    title: "Alumni Network",
    description: "Graduates stay connected",
    details: [
      "Share job opportunities",
      "Refer new students",
      "Word of mouth referrals from graduates",
      "Lifetime community access"
    ]
  }
];

const features = [
  {
    icon: Terminal,
    title: "Interactive Labs",
    description: "Browser-based environments with real tools like Nmap, Metasploit, Wireshark",
  },
  {
    icon: GraduationCap,
    title: "Structured Paths",
    description: "Guided learning from beginner to job-ready cybersecurity professional",
  },
  {
    icon: Award,
    title: "Industry Certifications",
    description: "Earn certificates recognized by employers, shareable on LinkedIn",
  },
  {
    icon: Users,
    title: "Community Support",
    description: "Forums, peer groups, and expert instructors to help you succeed",
  },
];

function Cloud({ className }: { className?: string }) {
  return (
    <svg 
      className={className}
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2"
    >
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
    </svg>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center space-x-2">
            <Shield className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">CodeCraft</span>
          </Link>
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">
              Home
            </Link>
            <Link href="/about" className="text-sm font-medium hover:text-primary transition-colors">
              About
            </Link>
            <Link href="/services" className="text-sm font-medium hover:text-primary transition-colors">
              Services
            </Link>
            <Link href="/blog" className="text-sm font-medium hover:text-primary transition-colors">
              Blog
            </Link>
            <Link href="/contact" className="text-sm font-medium hover:text-primary transition-colors">
              Contact
            </Link>
          </div>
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
            <Link href="/community" className="text-sm font-medium hover:text-primary transition-colors">
              Community
            </Link>
            <Link href="/pricing" className="text-sm font-medium hover:text-primary transition-colors">
              Pricing
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <Link 
              href="/sign-in"
              className="text-sm font-medium hover:text-primary transition-colors"
            >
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

      {/* Hero Section */}
      <section className="hero-gradient pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center">
            <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm text-primary mb-8">
              <Zap className="mr-2 h-4 w-4" />
              Build With Engineers Who Care About Quality
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
              Master Cybersecurity
              <span className="block text-primary">Through Practice</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              Hands-on cybersecurity education, IT services, and structured learning paths. 
              Build job-ready skills in ethical hacking, defensive security, and cloud security 
              with expert guidance every step of the way.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/courses"
                className="inline-flex items-center justify-center rounded-md bg-primary px-8 py-4 text-lg font-medium text-primary-foreground hover:bg-primary/90 transition-colors w-full sm:w-auto"
              >
                Explore Courses
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-md border border-border bg-card px-8 py-4 text-lg font-medium hover:bg-accent transition-colors w-full sm:w-auto"
              >
                Work With Us
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "50+", label: "Hands-on Labs" },
              { value: "4", label: "Learning Paths" },
              { value: "10K+", label: "Active Learners" },
              { value: "95%", label: "Job Placement" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-primary">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services Overview Section */}
      <section className="py-20 px-4 bg-card/30">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Our Services
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Comprehensive cybersecurity training and resources to help you succeed in your career.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {services.map((service) => (
              <div 
                key={service.title}
                className="p-6 rounded-lg border border-border bg-card card-hover"
              >
                <service.icon className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-lg font-semibold mb-2">{service.title}</h3>
                <p className="text-sm text-muted-foreground mb-4">{service.description}</p>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {service.details.map((detail, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle2 className="h-4 w-4 text-primary mr-2 mt-0.5 flex-shrink-0" />
                      {detail}
                    </li>
                  ))}
                </ul>
                <Link 
                  href="/about" 
                  className="inline-flex items-center text-sm text-primary hover:underline mt-4"
                >
                  Learn More <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Journey Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Our Journey
            </h2>
            <p className="text-lg text-muted-foreground">
              Founded in 2024, CodeCraft has evolved from a start-up into a respected leader in the 
              cybersecurity and IT solutions space. Over the years, we have partnered with numerous 
              clients to navigate technological challenges, achieving significant milestones and 
              receiving accolades for our innovative approach and commitment to customer satisfaction.
            </p>
            <Link
              href="/about"
              className="inline-flex items-center justify-center rounded-md border border-border bg-card px-6 py-3 text-sm font-medium hover:bg-accent transition-colors mt-6"
            >
              Learn More About Us
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-card/30">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Why Choose CodeCraft?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We combine hands-on practice with expert guidance to help you 
              master cybersecurity skills that employers need.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature) => (
              <div 
                key={feature.title}
                className="p-6 rounded-lg border border-border bg-card card-hover"
              >
                <feature.icon className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Learning Paths Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Choose Your Learning Path
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Structured curricula designed to take you from beginner to 
              job-ready cybersecurity professional.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {paths.map((path) => (
              <Link
                key={path.slug}
                href={`/paths/${path.slug}`}
                className="group p-6 rounded-lg border border-border bg-card card-hover"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 rounded-lg bg-primary/10">
                      <path.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold group-hover:text-primary transition-colors">
                        {path.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {path.description}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </div>
                <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                  <span className="inline-flex items-center">
                    <span className="w-2 h-2 rounded-full bg-primary mr-2" />
                    {path.difficulty}
                  </span>
                  <span>{path.duration}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Target Audience Section */}
      <section className="py-20 px-4 bg-card/30">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Who Is This For?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our platform is designed for anyone looking to break into cybersecurity or advance their career.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-6 rounded-lg border border-border bg-card">
              <Target className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-2">Career Changers</h3>
              <p className="text-sm text-muted-foreground">
                Transition from any field into cybersecurity with our structured learning paths and hands-on practice.
              </p>
            </div>
            <div className="p-6 rounded-lg border border-border bg-card">
              <BookOpen className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-2">Beginners</h3>
              <p className="text-sm text-muted-foreground">
                Start from scratch with our Cybersecurity Foundations path and build up to advanced topics.
              </p>
            </div>
            <div className="p-6 rounded-lg border border-border bg-card">
              <Award className="h-10 w-10 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-2">Professionals</h3>
              <p className="text-sm text-muted-foreground">
                Enhance your skills with advanced courses, CTF challenges, and certification preparation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Community Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Growing Community of Learners
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Join thousands of learners building real-world cybersecurity skills together.
            </p>
            <p className="text-sm text-muted-foreground mt-4 italic">
              * Testimonials will appear as the platform grows *
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/community"
              className="inline-flex items-center justify-center rounded-md border border-border bg-card px-6 py-3 text-sm font-medium hover:bg-accent transition-colors"
            >
              <MessageSquare className="mr-2 h-4 w-4" />
              Join Our Community
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex items-center justify-center rounded-md bg-primary px-8 py-4 text-lg font-medium text-primary-foreground hover:bg-primary/90 transition-colors w-full sm:w-auto"
            >
              Create Free Account
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-primary/5">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Start Your Journey?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join thousands of learners building real-world cybersecurity skills.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
            <div className="flex items-center text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-primary mr-2" />
              Free to start
            </div>
            <div className="flex items-center text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-primary mr-2" />
              No credit card required
            </div>
            <div className="flex items-center text-sm text-muted-foreground">
              <CheckCircle2 className="h-4 w-4 text-primary mr-2" />
              Cancel anytime
            </div>
          </div>
          <Link
            href="/sign-up"
            className="inline-flex items-center justify-center rounded-md bg-primary px-8 py-4 text-lg font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Create Free Account
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-border">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <Link href="/" className="flex items-center space-x-2 mb-4">
                <Shield className="h-8 w-8 text-primary" />
                <span className="text-xl font-bold">CodeCraft</span>
              </Link>
              <p className="text-sm text-muted-foreground">
                Build with engineers who care about quality. Practical cybersecurity education 
                for the next generation of security professionals.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/paths" className="hover:text-primary transition-colors">Learning Paths</Link></li>
                <li><Link href="/courses" className="hover:text-primary transition-colors">Courses</Link></li>
                <li><Link href="/labs" className="hover:text-primary transition-colors">Labs</Link></li>
                <li><Link href="/pricing" className="hover:text-primary transition-colors">Pricing</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="/about" className="hover:text-primary transition-colors">About</Link></li>
                <li><Link href="/services" className="hover:text-primary transition-colors">Services</Link></li>
                <li><Link href="/blog" className="hover:text-primary transition-colors">Blog</Link></li>
                <li><Link href="/contact" className="hover:text-primary transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
                <li><Link href="#" className="hover:text-primary transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-border text-center text-sm text-muted-foreground">
            © {new Date().getFullYear()} CodeCraft. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
