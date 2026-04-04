import Link from "next/link";
import { Shield, DollarSign, Users, BookOpen, ArrowRight, CheckCircle2 } from "lucide-react";

const benefits = [
  {
    icon: BookOpen,
    title: "Course Creation Tools",
    description: "Easy-to-use platform to create and publish courses with video lessons, labs, and quizzes.",
  },
  {
    icon: Users,
    title: "Student Management",
    description: "Track enrollment, progress, and engagement with your students in one dashboard.",
  },
  {
    icon: DollarSign,
    title: "Revenue Dashboard",
    description: "Track earnings, sales, and payouts with detailed analytics.",
  },
  {
    icon: Users,
    title: "Built-in Labs",
    description: "Provide hands-on experience with our browser-based lab environments.",
  },
];

const testimonials = [
  {
    name: "David Park",
    role: "Former Security Consultant",
    company: "Now: CyberVault Instructor",
    quote: "I've taught cybersecurity for 10 years. CyberVault's platform makes it so easy to create engaging content.",
    students: "2,500+ students",
    earnings: "$45,000+ earned",
  },
  {
    name: "Lisa Thompson",
    role: "Security Architect",
    company: "CyberVault Instructor",
    quote: "The lab integration is incredible. Students get real hands-on experience without any setup.",
    students: "1,800+ students",
    earnings: "$32,000+ earned",
  },
];

export default function InstructorPage() {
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

      {/* Hero */}
      <section className="hero-gradient pt-32 pb-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Share Your Expertise,
              <span className="block text-primary">Earn Revenue</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              Join our community of expert instructors. Create courses, 
              build labs, and help the next generation of cybersecurity professionals.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/instructor/apply"
                className="inline-flex items-center justify-center rounded-md bg-primary px-8 py-4 text-lg font-medium text-primary-foreground hover:bg-primary/90 transition-colors w-full sm:w-auto"
              >
                Apply to Teach
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                href="#testimonials"
                className="inline-flex items-center justify-center rounded-md border border-border bg-card px-8 py-4 text-lg font-medium hover:bg-accent transition-colors w-full sm:w-auto"
              >
                Hear from Instructors
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20 px-4 bg-card/30">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We provide all the tools to create and sell your cybersecurity courses.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit) => (
              <div
                key={benefit.title}
                className="p-6 rounded-lg border border-border bg-card"
              >
                <benefit.icon className="h-10 w-10 text-primary mb-4" />
                <h3 className="text-lg font-semibold mb-2">{benefit.title}</h3>
                <p className="text-sm text-muted-foreground">{benefit.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Revenue */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Earn What You're Worth
              </h2>
              <p className="text-lg text-muted-foreground mb-6">
                Keep 70% of your course revenue. Get paid monthly via Stripe.
              </p>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <span>No upfront costs</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <span>Passive income from course sales</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <span>Detailed analytics dashboard</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary" />
                  <span>Fast payouts via Stripe</span>
                </div>
              </div>
            </div>
            <div className="p-8 rounded-lg border border-border bg-card">
              <h3 className="text-lg font-semibold mb-4">Potential Earnings</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 rounded-lg bg-background">
                  <span>100 students × $49</span>
                  <span className="font-bold text-primary">$3,430/mo</span>
                </div>
                <div className="flex justify-between items-center p-4 rounded-lg bg-background">
                  <span>500 students × $49</span>
                  <span className="font-bold text-primary">$17,150/mo</span>
                </div>
                <div className="flex justify-between items-center p-4 rounded-lg bg-background">
                  <span>1,000 students × $49</span>
                  <span className="font-bold text-primary">$34,300/mo</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-4">
                *Based on 70% revenue share. Actual earnings vary.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 px-4 bg-primary/5">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Meet Our Instructors
            </h2>
            <p className="text-lg text-muted-foreground">
              Learn from industry professionals with real-world experience.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {testimonials.map((testimonial) => (
              <div
                key={testimonial.name}
                className="p-8 rounded-lg border border-border bg-card"
              >
                <p className="text-lg italic mb-6">"{testimonial.quote}"</p>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {testimonial.role}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-primary font-semibold">
                      {testimonial.students}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {testimonial.earnings}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Share Your Knowledge?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Apply now to become a CyberVault instructor.
          </p>
          <Link
            href="/instructor/apply"
            className="inline-flex items-center justify-center rounded-md bg-primary px-8 py-4 text-lg font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Apply Now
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
