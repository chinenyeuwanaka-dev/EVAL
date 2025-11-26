import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { MessageSquare, BarChart3, Users, Zap, CheckCircle, ArrowRight, Target, TrendingUp, Vote, Mail } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { useToast } from "@/hooks/use-toast";
import heroImage from "@assets/generated_images/Community_engagement_town_hall_19eef7aa.png";
import dashboardImage from "@assets/generated_images/Analytics_dashboard_interface_6c840692.png";
import smsImage from "@assets/generated_images/Person_sending_SMS_feedback_ba573d0f.png";

export default function Landing() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({
        title: "Error",
        description: "Please enter your email address",
        variant: "destructive",
      });
      return;
    }
    setIsSubmitting(true);
    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false);
      setEmail("");
      toast({
        title: "Success",
        description: "Thank you for signing up! Check your email for next steps.",
      });
    }, 500);
  };

  const fundamentals = [
    {
      icon: MessageSquare,
      title: "Feedback Collection",
      description: "Multi-channel feedback gathering from web, SMS, WhatsApp, and social media with AI sentiment analysis.",
    },
    {
      icon: Vote,
      title: "NodePulse Democracy",
      description: "Deliberative democracy platform with proposals, argument mapping, multiple voting systems, and AI discussion summaries.",
    },
    {
      icon: BarChart3,
      title: "M&E Metrics",
      description: "Real-time calculation of key performance indicators tracking engagement, efficiency, and resolution quality with multi-dimensional filtering.",
    },
  ];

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
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur-sm z-50 animate-fade-in" role="banner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="w-6 h-6 sm:w-8 sm:h-8 text-primary animate-bounce-slow" aria-hidden="true" />
            <span className="text-xl sm:text-2xl font-bold" data-testid="text-logo">EVAL</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link href="/dashboard">
              <Button variant="outline" className="hover-lift min-h-11 min-w-11" data-testid="button-login" aria-label="Admin Login">
                <Users className="w-4 h-4 sm:mr-2" aria-hidden="true" />
                <span className="hidden sm:inline">Admin Login</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden" aria-label="Hero section">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-primary/5 animate-gradient"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="animate-slide-in-left text-center lg:text-left">
              <Badge className="mb-4 animate-fade-in" data-testid="badge-hero">
                Community Engagement Platform
              </Badge>
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 animate-fade-in-up" data-testid="text-hero-title">
                Listen to Your Community
              </h1>
              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground mb-6 sm:mb-8 animate-fade-in-up animation-delay-200" data-testid="text-hero-description">
                Collect, analyze, and act on community feedback with AI-powered insights. 
                Make informed decisions that truly represent your community's voice.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 animate-fade-in-up animation-delay-400">
                <Link href="/dashboard" className="w-full sm:w-auto">
                  <Button size="lg" data-testid="button-get-started" className="hover-lift w-full sm:w-auto min-h-11">
                    Get Started
                    <ArrowRight className="w-4 h-4 ml-2 animate-arrow" />
                  </Button>
                </Link>
                <Link href="/feedback" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" data-testid="button-view-feedback" className="hover-lift w-full sm:w-auto min-h-11">
                    View Feedback
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative animate-slide-in-right">
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur-2xl animate-pulse-slow"></div>
              <img 
                src={heroImage} 
                alt="Community engagement" 
                className="relative rounded-2xl shadow-2xl w-full h-auto animate-float"
                data-testid="img-hero"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-24 bg-gradient-to-br from-primary/5 via-background to-primary/10" aria-labelledby="main-functions-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12 lg:mb-16 animate-fade-in-up">
            <Badge className="mb-4">Three Main Functions</Badge>
            <h2 id="main-functions-heading" className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4" data-testid="text-main-functions-title">
              How to Use EVAL
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto px-4">
              Choose how you want to participate and engage with your community
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-8 sm:mb-12 lg:mb-16">
            <Link href="/feedback">
              <Card 
                className="hover-elevate animate-fade-in-up border-2 cursor-pointer h-full"
                data-testid="card-community-feedback"
              >
                <CardHeader>
                  <div className="p-3 bg-blue-500/10 rounded-lg inline-block mb-3 animate-icon-bounce">
                    <MessageSquare className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                  </div>
                  <CardTitle className="text-xl">Community Feedback</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed">
                    View and analyze feedback from citizens about policy issues affecting their communities
                  </CardDescription>
                </CardContent>
              </Card>
            </Link>

            <Link href="/feedback-form">
              <Card 
                className="hover-elevate animate-fade-in-up border-2 cursor-pointer h-full"
                data-testid="card-survey-form"
              >
                <CardHeader>
                  <div className="p-3 bg-green-500/10 rounded-lg inline-block mb-3 animate-icon-bounce">
                    <BarChart3 className="w-8 h-8 text-green-600 dark:text-green-400" />
                  </div>
                  <CardTitle className="text-xl">M&E Survey Form</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed">
                    Submit structured feedback following World Bank Monitoring & Evaluation standards for evidence-based policymaking
                  </CardDescription>
                </CardContent>
              </Card>
            </Link>

            <Link href="/proposals">
              <Card 
                className="hover-elevate animate-fade-in-up border-2 cursor-pointer h-full"
                data-testid="card-proposals"
              >
                <CardHeader>
                  <div className="p-3 bg-purple-500/10 rounded-lg inline-block mb-3 animate-icon-bounce">
                    <Vote className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                  </div>
                  <CardTitle className="text-xl">Community Proposals</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed">
                    Deliberate on proposals, view arguments, and participate in democratic voting on community decisions
                  </CardDescription>
                </CardContent>
              </Card>
            </Link>
          </div>

          <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20 border-2">
            <CardContent className="p-4 sm:p-6 lg:p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-center">
                <div className="space-y-3 sm:space-y-4">
                  <h4 className="text-xl sm:text-2xl font-semibold">How It Works Together</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs">1</div>
                      <p><span className="font-semibold">Collect</span> community feedback through multiple channels with AI-powered analysis</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs">2</div>
                      <p><span className="font-semibold">Deliberate</span> on proposals using structured argument mapping and voting systems</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs">3</div>
                      <p><span className="font-semibold">Evaluate</span> impact with real-time M&E metrics tracking response times, resolution quality, and community satisfaction</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="p-4 bg-background/50 rounded-lg border">
                    <div className="flex items-center gap-2 mb-2">
                      <Target className="w-5 h-5 text-primary" />
                      <h5 className="font-semibold">Data-Driven Decisions</h5>
                    </div>
                    <p className="text-xs text-muted-foreground">Track engagement, efficiency, and quality with 5 key performance indicators filtered by demographics, geography, and channels</p>
                  </div>
                  <div className="p-4 bg-background/50 rounded-lg border">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="w-5 h-5 text-primary" />
                      <h5 className="font-semibold">Continuous Improvement</h5>
                    </div>
                    <p className="text-xs text-muted-foreground">Monitor trends over time to measure social program impact and optimize community response strategies</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-24 bg-muted/30" aria-labelledby="features-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12 lg:mb-16 animate-fade-in-up">
            <h2 id="features-heading" className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4" data-testid="text-features-title">
              Powerful Features for Community Engagement
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground px-4">
              Everything you need to understand and respond to community needs
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {features.map((feature, idx) => (
              <Card 
                key={idx} 
                className="p-6 hover-elevate animate-fade-in-up hover-lift cursor-pointer" 
                style={{ animationDelay: `${idx * 100}ms` }}
                data-testid={`card-feature-${idx}`}
              >
                <div className="p-3 bg-primary/10 rounded-md inline-block mb-4 animate-icon-bounce">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h4 className="text-lg font-semibold mb-2">{feature.title}</h4>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="order-2 lg:order-1 animate-slide-in-left">
              <div className="relative">
                <div className="absolute -inset-4 bg-gradient-to-r from-primary/10 to-primary/20 rounded-2xl blur-2xl animate-pulse-slow"></div>
                <img 
                  src={dashboardImage} 
                  alt="Analytics Dashboard" 
                  className="relative rounded-2xl shadow-2xl w-full h-auto animate-float"
                  data-testid="img-dashboard"
                />
              </div>
            </div>

            <div className="order-1 lg:order-2 animate-slide-in-right">
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6" data-testid="text-benefits-title">
                Transform Community Engagement
              </h3>
              <p className="text-base sm:text-lg text-muted-foreground mb-6 sm:mb-8">
                Our platform empowers civic organizations to capture authentic community voices 
                and turn them into actionable insights.
              </p>
              <div className="space-y-4">
                {benefits.map((benefit, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-start gap-3 animate-fade-in-up" 
                    style={{ animationDelay: `${idx * 100}ms` }}
                    data-testid={`benefit-${idx}`}
                  >
                    <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0 animate-check" />
                    <p className="text-base">{benefit}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-24 bg-muted/30 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <Card className="p-6 sm:p-8 animate-slide-in-left hover-lift">
              <h4 className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6">Quick Stats</h4>
              <div className="grid grid-cols-2 gap-4 sm:gap-6">
                <div className="animate-fade-in-up">
                  <p className="text-3xl sm:text-4xl lg:text-5xl font-bold text-primary mb-2 animate-count">2,847</p>
                  <p className="text-sm sm:text-base text-muted-foreground">Feedback items collected</p>
                </div>
                <div className="animate-fade-in-up animation-delay-100">
                  <p className="text-3xl sm:text-4xl lg:text-5xl font-bold text-primary mb-2 animate-count">72%</p>
                  <p className="text-sm sm:text-base text-muted-foreground">Positive sentiment</p>
                </div>
                <div className="animate-fade-in-up animation-delay-200">
                  <p className="text-3xl sm:text-4xl lg:text-5xl font-bold text-primary mb-2 animate-count">4</p>
                  <p className="text-sm sm:text-base text-muted-foreground">Active feedback channels</p>
                </div>
                <div className="animate-fade-in-up animation-delay-300">
                  <p className="text-3xl sm:text-4xl lg:text-5xl font-bold text-primary mb-2 animate-count">4.1</p>
                  <p className="text-sm sm:text-base text-muted-foreground">Average satisfaction rating</p>
                </div>
              </div>
            </Card>

            <div className="relative animate-slide-in-right">
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-primary/10 rounded-2xl blur-2xl animate-pulse-slow"></div>
              <img 
                src={smsImage} 
                alt="Mobile feedback" 
                className="relative rounded-2xl shadow-2xl w-full h-auto animate-float"
                data-testid="img-mobile"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-24 bg-gradient-to-br from-primary/5 via-background to-primary/10" aria-labelledby="signup-heading">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12">
            <h2 id="signup-heading" className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4 animate-fade-in-up" data-testid="text-signup-title">
              Stay Updated with EVAL
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground mb-8 sm:mb-10 animate-fade-in-up animation-delay-200 px-4">
              Get the latest updates on community feedback, insights, and democratic participation tools
            </p>
          </div>

          <Card className="border-2 hover-elevate animate-fade-in-up animation-delay-300">
            <CardContent className="p-6 sm:p-8">
              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 flex items-center gap-2 px-4 py-3 rounded-lg border bg-background">
                    <Mail className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                    <Input
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="border-0 focus-visible:ring-0 p-0"
                      data-testid="input-signup-email"
                    />
                  </div>
                  <Button 
                    type="submit" 
                    size="lg" 
                    disabled={isSubmitting}
                    className="w-full sm:w-auto min-h-11 hover-lift"
                    data-testid="button-signup"
                  >
                    {isSubmitting ? "Signing up..." : "Sign Up"}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  We respect your privacy. Unsubscribe at any time.
                </p>
              </form>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-24 bg-primary text-primary-foreground relative overflow-hidden animate-fade-in">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-primary/80 animate-gradient"></div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 animate-fade-in-up" data-testid="text-cta-title">
            Ready to Start Listening?
          </h3>
          <p className="text-base sm:text-lg lg:text-xl mb-6 sm:mb-8 opacity-90 animate-fade-in-up animation-delay-200 px-4">
            Join forward-thinking civic organizations using AI to understand their communities better.
          </p>
          <Link href="/dashboard" className="inline-block w-full sm:w-auto">
            <Button size="lg" variant="secondary" data-testid="button-cta" className="animate-fade-in-up animation-delay-400 hover-lift w-full sm:w-auto min-h-11">
              Get Started
              <ArrowRight className="w-4 h-4 ml-2 animate-arrow" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t py-8 sm:py-12 animate-fade-in">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-6 h-6 text-primary animate-bounce-slow" />
                <span className="font-bold">EVAL</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Civic engagement + democracy + impact measurement
              </p>
            </div>
            <div>
              <h5 className="font-semibold mb-3">Platform</h5>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Documentation</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold mb-3">Support</h5>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold mb-3">Company</h5>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">About</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Careers</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
            © 2024 EVAL Platform. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
