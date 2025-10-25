import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, BarChart3, Users, Zap, CheckCircle, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function Landing() {
  const features = [
    {
      icon: MessageSquare,
      title: "Multi-Channel Collection",
      description: "Gather feedback from web forms, SMS, WhatsApp, and social media in one unified platform.",
    },
    {
      icon: BarChart3,
      title: "AI-Powered Analytics",
      description: "Automated sentiment analysis and topic extraction to understand community needs at scale.",
    },
    {
      icon: Users,
      title: "Regional Insights",
      description: "Track feedback by location and demographics to identify equity gaps and regional patterns.",
    },
    {
      icon: Zap,
      title: "Real-Time Dashboard",
      description: "Monitor community sentiment and engagement with live updates and interactive visualizations.",
    },
  ];

  const benefits = [
    "Streamline community engagement across all channels",
    "Make data-driven decisions with AI insights",
    "Improve response times and service quality",
    "Ensure equitable representation across regions",
    "Track trends and measure impact over time",
  ];

  return (
    <div className="min-h-screen bg-background" data-testid="page-landing">
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold" data-testid="text-logo">Civic Feedback</h1>
          </div>
          <Link href="/dashboard">
            <Button variant="outline" data-testid="button-login">
              Admin Login
            </Button>
          </Link>
        </div>
      </header>

      <section className="relative bg-gradient-to-b from-primary/5 to-background py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto">
            <Badge className="mb-4" data-testid="badge-hero">
              Community Engagement Platform
            </Badge>
            <h2 className="text-6xl font-bold mb-6" data-testid="text-hero-title">
              Listen to Your Community
            </h2>
            <p className="text-xl text-muted-foreground mb-8" data-testid="text-hero-description">
              Collect, analyze, and act on community feedback with AI-powered insights. 
              Make informed decisions that truly represent your community's voice.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link href="/dashboard">
                <Button size="lg" data-testid="button-get-started">
                  Get Started
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Button variant="outline" size="lg" data-testid="button-submit-feedback">
                Submit Feedback
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold mb-4" data-testid="text-features-title">
              Powerful Features for Community Engagement
            </h3>
            <p className="text-lg text-muted-foreground">
              Everything you need to understand and respond to community needs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, idx) => (
              <Card key={idx} className="p-6 hover-elevate" data-testid={`card-feature-${idx}`}>
                <div className="p-3 bg-primary/10 rounded-md inline-block mb-4">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h4 className="text-lg font-semibold mb-2">{feature.title}</h4>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-4xl font-bold mb-6" data-testid="text-benefits-title">
                Transform Community Engagement
              </h3>
              <p className="text-lg text-muted-foreground mb-8">
                Our platform empowers civic organizations to capture authentic community voices 
                and turn them into actionable insights.
              </p>
              <div className="space-y-4">
                {benefits.map((benefit, idx) => (
                  <div key={idx} className="flex items-start gap-3" data-testid={`benefit-${idx}`}>
                    <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-base">{benefit}</p>
                  </div>
                ))}
              </div>
            </div>

            <Card className="p-8">
              <h4 className="text-2xl font-semibold mb-6">Quick Stats</h4>
              <div className="space-y-6">
                <div>
                  <p className="text-5xl font-bold text-primary mb-2">2,847</p>
                  <p className="text-muted-foreground">Feedback items collected</p>
                </div>
                <div>
                  <p className="text-5xl font-bold text-primary mb-2">72%</p>
                  <p className="text-muted-foreground">Positive sentiment</p>
                </div>
                <div>
                  <p className="text-5xl font-bold text-primary mb-2">4</p>
                  <p className="text-muted-foreground">Active feedback channels</p>
                </div>
                <div>
                  <p className="text-5xl font-bold text-primary mb-2">4.1</p>
                  <p className="text-muted-foreground">Average satisfaction rating</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-24 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h3 className="text-4xl font-bold mb-6" data-testid="text-cta-title">
            Ready to Start Listening?
          </h3>
          <p className="text-xl mb-8 opacity-90">
            Join forward-thinking civic organizations using AI to understand their communities better.
          </p>
          <Link href="/dashboard">
            <Button size="lg" variant="secondary" data-testid="button-cta">
              Access Dashboard
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare className="w-6 h-6 text-primary" />
                <span className="font-bold">Civic Feedback</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Community engagement platform powered by AI
              </p>
            </div>
            <div>
              <h5 className="font-semibold mb-3">Platform</h5>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Features</a></li>
                <li><a href="#" className="hover:text-foreground">Pricing</a></li>
                <li><a href="#" className="hover:text-foreground">Documentation</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold mb-3">Support</h5>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">Help Center</a></li>
                <li><a href="#" className="hover:text-foreground">Contact Us</a></li>
                <li><a href="#" className="hover:text-foreground">Privacy Policy</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold mb-3">Company</h5>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground">About</a></li>
                <li><a href="#" className="hover:text-foreground">Blog</a></li>
                <li><a href="#" className="hover:text-foreground">Careers</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            © 2024 Civic Feedback Platform. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
