import Link from "next/link";
import { Shield, Check, X } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "$0",
    description: "Perfect for getting started",
    features: [
      { name: "Access to Foundations path", included: true },
      { name: "5 basic labs", included: true },
      { name: "Community forum access", included: true },
      { name: "Course previews", included: true },
      { name: "Full course access", included: false },
      { name: "Advanced labs", included: false },
      { name: "Certificates", included: false },
      { name: "AI learning assistant", included: false },
    ],
    cta: "Start Free",
    href: "/sign-up",
    popular: false,
  },
  {
    name: "Pro",
    price: "$29",
    period: "/month",
    description: "Best for serious learners",
    features: [
      { name: "Access to all learning paths", included: true },
      { name: "Unlimited labs", included: true },
      { name: "Community forum access", included: true },
      { name: "Course previews", included: true },
      { name: "Full course access", included: true },
      { name: "Advanced labs", included: true },
      { name: "Certificates", included: true },
      { name: "AI learning assistant", included: true },
    ],
    cta: "Get Pro",
    href: "/sign-up?plan=pro",
    popular: true,
  },
  {
    name: "Lifetime",
    price: "$299",
    description: "One-time payment, forever access",
    features: [
      { name: "Access to all learning paths", included: true },
      { name: "Unlimited labs", included: true },
      { name: "Community forum access", included: true },
      { name: "Course previews", included: true },
      { name: "Full course access", included: true },
      { name: "Advanced labs", included: true },
      { name: "Certificates", included: true },
      { name: "AI learning assistant", included: true },
      { name: "Priority support", included: true },
      { name: "Early access to new content", included: true },
    ],
    cta: "Get Lifetime",
    href: "/sign-up?plan=lifetime",
    popular: false,
  },
];

export default function PricingPage() {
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
            <Link href="/pricing" className="text-sm font-medium text-primary">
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
              Simple, Transparent Pricing
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Start free and upgrade when you're ready. Cancel anytime.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-12 px-4 pb-20">
        <div className="container mx-auto max-w-6xl">
          <div className="grid md:grid-cols-3 gap-8">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative p-8 rounded-lg border ${
                  plan.popular
                    ? "border-primary bg-card glow"
                    : "border-border bg-card"
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary text-primary-foreground text-sm font-medium rounded-full">
                    Most Popular
                  </div>
                )}
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                  <div className="flex items-baseline justify-center">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    {plan.period && (
                      <span className="text-muted-foreground ml-1">
                        {plan.period}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    {plan.description}
                  </p>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature.name} className="flex items-center">
                      {feature.included ? (
                        <Check className="h-5 w-5 text-primary mr-3 flex-shrink-0" />
                      ) : (
                        <X className="h-5 w-5 text-muted-foreground mr-3 flex-shrink-0" />
                      )}
                      <span
                        className={
                          feature.included
                            ? "text-sm"
                            : "text-sm text-muted-foreground"
                        }
                      >
                        {feature.name}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.href}
                  className={`block w-full py-3 text-center rounded-md font-medium transition-colors ${
                    plan.popular
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : "border border-primary text-primary hover:bg-primary/10"
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4 bg-card/30">
        <div className="container mx-auto max-w-4xl">
          <h2 className="text-2xl font-bold text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            {[
              {
                q: "Can I switch plans later?",
                a: "Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately.",
              },
              {
                q: "What payment methods do you accept?",
                a: "We accept all major credit cards, debit cards, and PayPal through our secure payment processor, Stripe.",
              },
              {
                q: "Is there a refund policy?",
                a: "Yes, we offer a 30-day money-back guarantee for Pro subscriptions. Lifetime purchases can be refunded within 14 days.",
              },
              {
                q: "What happens to my progress if I cancel?",
                a: "Your progress and certificates are always yours. You'll retain access to free content even after cancelling.",
              },
            ].map((faq) => (
              <div key={faq.q} className="p-6 rounded-lg border border-border bg-card">
                <h3 className="font-semibold mb-2">{faq.q}</h3>
                <p className="text-sm text-muted-foreground">{faq.a}</p>
              </div>
            ))}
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
