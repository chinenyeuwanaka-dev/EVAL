import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { ArrowRight, Zap, MessageSquare, Users, TrendingUp, Heart, Shield, Lightbulb } from "lucide-react";

import womanPortrait from "@assets/generated_images/young_african_woman_portrait.png";
import manPortrait from "@assets/generated_images/confident_african_man_portrait.png";
import groupPhoto from "@assets/generated_images/diverse_community_group_photo.png";
import elderlyWoman from "@assets/generated_images/wise_elderly_african_woman.png";
import girlSpeaking from "@assets/generated_images/young_girl_speaking_passionately.png";

export default function YourVoiceMatters() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950" data-testid="page-your-voice-matters">
      {/* Hero Section with Image */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10 dark:from-blue-500/5 dark:to-purple-500/5" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Left: Text Content */}
            <div className="space-y-6 text-center lg:text-left">
              <Badge className="inline-block bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 border-0">
                Civic Engagement
              </Badge>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight">
                Your Voice
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
                  Matters
                </span>
              </h1>
              
              <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed">
                Share your feedback, ideas, and concerns. Your voice shapes policy, drives change, and improves lives in your community. Every perspective counts.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
                <Link href="/feedback-form">
                  <Button size="lg" className="gap-2 w-full sm:w-auto">
                    Share Your Voice
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/about">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto">
                    Learn More
                  </Button>
                </Link>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-8 border-t border-muted-foreground/20">
                <div>
                  <p className="text-2xl sm:text-3xl font-bold text-blue-600 dark:text-blue-400">50K+</p>
                  <p className="text-xs sm:text-sm text-muted-foreground">Voices Heard</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-bold text-purple-600 dark:text-purple-400">25</p>
                  <p className="text-xs sm:text-sm text-muted-foreground">Communities</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-bold text-green-600 dark:text-green-400">92%</p>
                  <p className="text-xs sm:text-sm text-muted-foreground">Take Action</p>
                </div>
              </div>
            </div>

            {/* Right: Hero Image */}
            <div className="relative h-96 lg:h-full lg:min-h-[500px] rounded-2xl overflow-hidden shadow-2xl">
              <img 
                src={groupPhoto} 
                alt="Diverse community members" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Why Your Voice Matters</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              We listen, analyze, and act on your feedback to create meaningful change
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: MessageSquare, title: "Be Heard", description: "Share your ideas through multiple channels" },
              { icon: TrendingUp, title: "See Impact", description: "Track how your feedback drives change" },
              { icon: Shield, title: "Protected", description: "Your privacy and safety are guaranteed" },
              { icon: Lightbulb, title: "Inform Policy", description: "Shape decisions that affect your life" },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <Card key={idx} className="p-6 hover-elevate transition-all border-l-4 border-l-blue-500">
                  <Icon className="w-8 h-8 text-blue-600 dark:text-blue-400 mb-3" />
                  <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Community Voices Section */}
      <section className="py-16 lg:py-24 bg-blue-50/50 dark:bg-blue-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Voices in Our Community</h2>
            <p className="text-lg text-muted-foreground">Meet the people making a difference</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            {[
              { image: womanPortrait, name: "Amara", role: "Health Advocate", feedback: "My feedback led to improved clinic services" },
              { image: manPortrait, name: "Chukwu", role: "Youth Leader", feedback: "We're creating real change for young people" },
              { image: girlSpeaking, name: "Zara", role: "Student Activist", feedback: "My voice inspired school improvements" },
              { image: elderlyWoman, name: "Mama Grace", role: "Community Elder", feedback: "Honored to guide future decisions" },
              { image: womanPortrait, name: "Chioma", role: "Farmer", feedback: "Agriculture programs now reflect our needs" },
            ].map((person, idx) => (
              <div key={idx} className="group cursor-pointer">
                <div className="relative h-56 rounded-xl overflow-hidden mb-4 shadow-lg">
                  <img 
                    src={person.image} 
                    alt={person.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                    <div className="text-white">
                      <p className="font-semibold">{person.name}</p>
                      <p className="text-sm text-blue-200">{person.role}</p>
                    </div>
                  </div>
                </div>
                <h3 className="font-semibold text-lg">{person.name}</h3>
                <p className="text-sm text-blue-600 dark:text-blue-400 mb-2">{person.role}</p>
                <p className="text-sm text-muted-foreground italic">"{person.feedback}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-center mb-12">How Your Voice Creates Change</h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
            {/* Connection lines */}
            <div className="hidden md:block absolute top-12 left-0 right-0 h-1 bg-gradient-to-r from-blue-200 via-blue-400 to-blue-200 dark:from-blue-900 dark:via-blue-600 dark:to-blue-900" />

            {[
              { step: "1", title: "Share", description: "Submit your feedback via web, SMS, or WhatsApp" },
              { step: "2", title: "Analyze", description: "AI analyzes sentiment, topics, and patterns" },
              { step: "3", title: "Discuss", description: "Community deliberates on proposals and solutions" },
              { step: "4", title: "Act", description: "Policymakers implement evidence-based changes" },
            ].map((item, idx) => (
              <div key={idx} className="relative">
                <div className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 text-white font-bold text-xl flex items-center justify-center mb-4 shadow-lg relative z-10">
                    {item.step}
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-800 dark:to-purple-800 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_1px)] bg-[length:40px_40px]" />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
            <Zap className="w-4 h-4 text-white" />
            <span className="text-sm font-semibold text-white">Ready to Make an Impact?</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-bold text-white mb-4">
            Your Feedback Drives Real Change
          </h2>
          
          <p className="text-lg text-blue-100 mb-8">
            Join thousands of community members shaping policy and improving lives. Your voice matters more than you know.
          </p>

          <Link href="/feedback-form">
            <Button size="lg" variant="secondary" className="gap-2">
              Share Your Voice Now
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-12 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <Users className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Community-Powered</h3>
              <p className="text-sm text-muted-foreground">Built by and for the community</p>
            </div>
            <div>
              <Heart className="w-8 h-8 text-red-600 dark:text-red-400 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Evidence-Based</h3>
              <p className="text-sm text-muted-foreground">Decisions backed by real data</p>
            </div>
            <div>
              <TrendingUp className="w-8 h-8 text-green-600 dark:text-green-400 mx-auto mb-3" />
              <h3 className="font-semibold mb-2">Impact Tracked</h3>
              <p className="text-sm text-muted-foreground">See the change your voice creates</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
