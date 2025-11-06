import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, BarChart3, Users, Zap, CheckCircle, ArrowRight, Target, TrendingUp, Vote } from "lucide-react";
import { Link } from "wouter";
import ThemeToggle from "@/components/ThemeToggle";
import heroImage from "@assets/generated_images/Community_engagement_town_hall_19eef7aa.png";
import dashboardImage from "@assets/generated_images/Analytics_dashboard_interface_6c840692.png";
import smsImage from "@assets/generated_images/Person_sending_SMS_feedback_ba573d0f.png";

export default function Landing() {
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
              <Button variant="outline" size="sm" className="hover-lift hidden sm:inline-flex" data-testid="button-login">
                Admin Login
              </Button>
              <Button variant="outline" size="icon" className="hover-lift sm:hidden" data-testid="button-login-mobile" aria-label="Admin Login">
                <Users className="w-4 h-4" aria-hidden="true" />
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
                <Link href="/submit" className="w-full sm:w-auto">
                  <Button size="lg" data-testid="button-get-started" className="hover-lift w-full sm:w-auto">
                    Get Started
                    <ArrowRight className="w-4 h-4 ml-2 animate-arrow" />
                  </Button>
                </Link>
                <Link href="/submit" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" data-testid="button-submit-feedback" className="hover-lift w-full sm:w-auto">
                    Submit Feedback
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

      <section className="py-12 sm:py-16 lg:py-24 bg-gradient-to-br from-primary/5 via-background to-primary/10" aria-labelledby="fundamentals-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-8 sm:mb-12 lg:mb-16 animate-fade-in-up">
            <Badge className="mb-4">Platform Overview</Badge>
            <h2 id="fundamentals-heading" className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4" data-testid="text-fundamentals-title">
              Three Integrated Systems
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground max-w-3xl mx-auto px-4">
              EVAL combines feedback collection, deliberative democracy, and impact measurement into one comprehensive civic engagement platform
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-8 sm:mb-12 lg:mb-16">
            {fundamentals.map((item, idx) => (
              <Card 
                key={idx} 
                className="hover-elevate animate-fade-in-up border-2"
                style={{ animationDelay: `${idx * 150}ms` }}
                data-testid={`card-fundamental-${idx}`}
              >
                <CardHeader>
                  <div className="p-3 bg-primary/10 rounded-lg inline-block mb-3 animate-icon-bounce">
                    <item.icon className="w-8 h-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl">{item.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed">
                    {item.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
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

      <section className="py-12 sm:py-16 lg:py-24 bg-primary text-primary-foreground relative overflow-hidden animate-fade-in">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-primary/80 animate-gradient"></div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4 sm:mb-6 animate-fade-in-up" data-testid="text-cta-title">
            Ready to Start Listening?
          </h3>
          <p className="text-base sm:text-lg lg:text-xl mb-6 sm:mb-8 opacity-90 animate-fade-in-up animation-delay-200 px-4">
            Join forward-thinking civic organizations using AI to understand their communities better.
          </p>
          <Link href="/submit" className="inline-block w-full sm:w-auto">
            <Button size="lg" variant="secondary" data-testid="button-cta" className="animate-fade-in-up animation-delay-400 hover-lift w-full sm:w-auto">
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
