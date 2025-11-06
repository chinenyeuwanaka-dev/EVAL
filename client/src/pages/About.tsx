import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Users, BarChart3, MessageCircle, Vote, TrendingUp, Heart, Target, Lightbulb } from "lucide-react";
import { Link } from "wouter";

export default function About() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20" data-testid="page-about">
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <div className="text-center mb-12">
          <Badge className="mb-4" data-testid="badge-tagline">Evaluation + Democracy</Badge>
          <h1 className="text-5xl font-bold mb-4" data-testid="text-page-title">Welcome to EVAL</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            A comprehensive civic engagement platform that transforms community feedback into actionable insights and connects citizens with democratic decision-making
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          <Card className="border-2" data-testid="card-what">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center mb-3">
                <Target className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <CardTitle>What is EVAL?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground leading-relaxed">
                EVAL is a civic engagement platform that integrates three powerful systems to enhance government responsiveness and public participation.
              </p>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <MessageCircle className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
                  <span className="text-sm"><strong>Feedback Collection:</strong> Multi-channel input with AI analysis</span>
                </div>
                <div className="flex items-start gap-2">
                  <BarChart3 className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
                  <span className="text-sm"><strong>M&E Metrics:</strong> Real-time monitoring & evaluation</span>
                </div>
                <div className="flex items-start gap-2">
                  <Vote className="w-4 h-4 mt-0.5 text-primary flex-shrink-0" />
                  <span className="text-sm"><strong>NodePulse Democracy:</strong> Deliberative decision-making</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2" data-testid="card-who">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center mb-3">
                <Users className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle>Who is it for?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm font-semibold text-primary">Two main groups use EVAL:</p>
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-semibold mb-1">Citizens & Communities</p>
                  <ul className="text-xs text-muted-foreground space-y-1 ml-4 list-disc">
                    <li>Individuals sharing feedback on services</li>
                    <li>Civil society organizations</li>
                    <li>Small & medium enterprises (SMEs)</li>
                    <li>Diaspora communities</li>
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-semibold mb-1">Decision-Makers</p>
                  <ul className="text-xs text-muted-foreground space-y-1 ml-4 list-disc">
                    <li>Policymakers and government officials</li>
                    <li>Program evaluators and M&E teams</li>
                    <li>Community program managers</li>
                    <li>Public service administrators</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2" data-testid="card-why">
            <CardHeader>
              <div className="w-12 h-12 rounded-lg bg-purple-500/10 flex items-center justify-center mb-3">
                <Heart className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <CardTitle>Why EVAL?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground leading-relaxed">
                Traditional feedback systems are fragmented and difficult to act on. EVAL solves this by:
              </p>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <Lightbulb className="w-4 h-4 mt-0.5 text-amber-600 flex-shrink-0" />
                  <span className="text-sm">Using AI to analyze sentiment and identify patterns automatically</span>
                </div>
                <div className="flex items-start gap-2">
                  <TrendingUp className="w-4 h-4 mt-0.5 text-green-600 flex-shrink-0" />
                  <span className="text-sm">Tracking measurable impact through M&E indicators</span>
                </div>
                <div className="flex items-start gap-2">
                  <Vote className="w-4 h-4 mt-0.5 text-blue-600 flex-shrink-0" />
                  <span className="text-sm">Enabling structured public deliberation on proposals</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-12 border-2 border-primary/20" data-testid="card-data-flow">
          <CardHeader>
            <CardTitle className="text-2xl">How Data Flows Through EVAL</CardTitle>
            <CardDescription>Understanding the journey from citizen voice to policy action</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold text-lg">
                  1
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">Community Input</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Citizens submit feedback through multiple channels: web forms, WhatsApp, SMS, or social media. Each submission is instantly recorded in our secure database.
                  </p>
                  <Badge variant="outline">Web • WhatsApp • SMS • Social Media</Badge>
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-purple-500 text-white flex items-center justify-center font-bold text-lg">
                  2
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">AI Analysis</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Our AI system (powered by OpenAI) automatically analyzes each submission to detect sentiment (positive/neutral/negative), extract key topics, categorize intent (request/complaint/suggestion), and identify urgency levels.
                  </p>
                  <Badge variant="outline">Sentiment • Topics • Intent • Urgency</Badge>
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-green-500 text-white flex items-center justify-center font-bold text-lg">
                  3
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">Insights & Metrics</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    The analyzed data populates dashboards and generates M&E metrics. Policymakers can filter by region, topic, or timeframe to understand community needs and track response performance.
                  </p>
                  <Badge variant="outline">Dashboards • M&E Indicators • Reports</Badge>
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-amber-500 text-white flex items-center justify-center font-bold text-lg">
                  4
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">Public Deliberation</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Based on community feedback, policymakers create proposals in NodePulse. Citizens can view proposals, submit structured arguments (support/oppose), and vote. AI summarizes discussions to help decision-makers understand diverse perspectives.
                  </p>
                  <Badge variant="outline">Proposals • Arguments • Voting • Summaries</Badge>
                </div>
              </div>

              <div className="flex flex-col md:flex-row items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-pink-500 text-white flex items-center justify-center font-bold text-lg">
                  5
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">Action & Impact</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    Decisions are implemented and tracked through M&E metrics. Citizens receive updates on how their feedback influenced policy, creating a transparent loop of accountability and continuous improvement.
                  </p>
                  <Badge variant="outline">Implementation • Tracking • Accountability</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center space-y-6">
          <h2 className="text-3xl font-bold">Ready to Make Your Voice Heard?</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Join thousands of citizens using EVAL to shape better policies and hold governments accountable
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/submit">
              <Button size="lg" data-testid="button-submit-issue">
                <MessageCircle className="w-5 h-5 mr-2" />
                Submit a Policy Issue
              </Button>
            </Link>
            <Link href="/proposals">
              <Button size="lg" variant="outline" data-testid="button-view-proposals">
                <Vote className="w-5 h-5 mr-2" />
                View Proposals
              </Button>
            </Link>
            <Link href="/me-metrics">
              <Button size="lg" variant="outline" data-testid="button-view-metrics">
                <BarChart3 className="w-5 h-5 mr-2" />
                See Our Impact
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
