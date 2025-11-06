import SentimentChart from "@/components/SentimentChart";
import FeedbackTrendChart from "@/components/FeedbackTrendChart";
import TopicsCloud from "@/components/TopicsCloud";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { TrendingUp, TrendingDown, AlertTriangle, Lightbulb, InfoIcon } from "lucide-react";

export default function Insights() {
  const sentimentData = [
    { sentiment: 'Positive', count: 1423, percentage: 50 },
    { sentiment: 'Neutral', count: 854, percentage: 30 },
    { sentiment: 'Negative', count: 570, percentage: 20 },
  ];

  const trendData = [
    { date: 'Jan', positive: 120, neutral: 80, negative: 45 },
    { date: 'Feb', positive: 150, neutral: 90, negative: 60 },
    { date: 'Mar', positive: 180, neutral: 100, negative: 55 },
    { date: 'Apr', positive: 200, neutral: 95, negative: 50 },
    { date: 'May', positive: 220, neutral: 110, negative: 65 },
    { date: 'Jun', positive: 240, neutral: 120, negative: 70 },
  ];

  const topicsData = [
    { name: 'Roads', count: 342, trend: 12 },
    { name: 'Parks', count: 256, trend: -5 },
    { name: 'Public Transport', count: 198, trend: 8 },
    { name: 'Community Centers', count: 187, trend: 15 },
    { name: 'Waste Management', count: 145, trend: 0 },
    { name: 'Street Lighting', count: 132, trend: -3 },
  ];

  const keyInsights = [
    {
      title: "Rising satisfaction with community centers",
      description: "Community center feedback has increased 15% with overwhelmingly positive sentiment (92%).",
      type: "positive",
      impact: "high",
    },
    {
      title: "Road maintenance concerns growing",
      description: "Road-related complaints up 12% this month, particularly in Upper Hutt region.",
      type: "negative",
      impact: "high",
    },
    {
      title: "Public transport improvements noted",
      description: "Positive mentions of schedule improvements, but weekend service still needs attention.",
      type: "neutral",
      impact: "medium",
    },
  ];

  return (
    <div className="p-6 space-y-6" data-testid="page-insights">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <h1 className="text-4xl font-semibold" data-testid="text-page-title">Community Feedback Insights</h1>
          <Tooltip>
            <TooltipTrigger asChild>
              <button 
                type="button"
                className="inline-flex items-center justify-center rounded-full hover-elevate focus:outline-none focus:ring-2 focus:ring-primary"
                aria-label="Information about Community Feedback"
                data-testid="button-info-feedback"
              >
                <InfoIcon className="w-5 h-5 text-muted-foreground" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="max-w-sm" data-testid="tooltip-feedback-info">
              <div className="space-y-2">
                <p className="font-semibold">What is Community Feedback?</p>
                <p className="text-sm">Views from citizens and diaspora submitted to inform policy evaluation and design.</p>
                <div className="text-sm space-y-1 mt-3">
                  <p><span className="font-semibold">Who gives feedback:</span> Individuals, civil groups, SMEs, and diaspora communities</p>
                  <p><span className="font-semibold">Who uses it:</span> Policymakers, evaluators, and program teams</p>
                  <p><span className="font-semibold">Why:</span> To improve decisions with lived-experience evidence</p>
                </div>
              </div>
            </TooltipContent>
          </Tooltip>
        </div>
        <p className="text-muted-foreground">Feedback from communities and diaspora to policymakers for evaluation. AI-powered analysis reveals hidden patterns and helps you make data-driven decisions that improve lives.</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold flex items-center gap-2">
          <Lightbulb className="w-6 h-6 text-primary" />
          Key Insights
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {keyInsights.map((insight, idx) => (
            <Card key={idx} className="p-6 hover-elevate" data-testid={`card-insight-${idx}`}>
              <div className="flex items-start justify-between mb-3">
                <Badge 
                  variant={insight.type === 'positive' ? 'default' : insight.type === 'negative' ? 'destructive' : 'secondary'}
                  data-testid={`badge-insight-type-${idx}`}
                >
                  {insight.type === 'positive' ? (
                    <TrendingUp className="w-3 h-3 mr-1" />
                  ) : insight.type === 'negative' ? (
                    <TrendingDown className="w-3 h-3 mr-1" />
                  ) : (
                    <AlertTriangle className="w-3 h-3 mr-1" />
                  )}
                  {insight.type}
                </Badge>
                <Badge variant="outline" data-testid={`badge-insight-impact-${idx}`}>
                  {insight.impact} impact
                </Badge>
              </div>
              <h3 className="text-lg font-semibold mb-2" data-testid={`text-insight-title-${idx}`}>
                {insight.title}
              </h3>
              <p className="text-sm text-muted-foreground" data-testid={`text-insight-description-${idx}`}>
                {insight.description}
              </p>
            </Card>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SentimentChart data={sentimentData} />
        <TopicsCloud topics={topicsData} />
      </div>

      <div>
        <FeedbackTrendChart data={trendData} />
      </div>

      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Equity Gap Analysis</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 border rounded-md">
            <div>
              <p className="font-medium">Rural vs Urban Response Rate</p>
              <p className="text-sm text-muted-foreground">Urban areas show 40% higher engagement</p>
            </div>
            <Badge variant="secondary">Attention needed</Badge>
          </div>
          <div className="flex items-center justify-between p-4 border rounded-md">
            <div>
              <p className="font-medium">Age Demographics</p>
              <p className="text-sm text-muted-foreground">18-35 age group underrepresented (15% vs expected 28%)</p>
            </div>
            <Badge variant="secondary">Monitoring</Badge>
          </div>
        </div>
      </Card>
    </div>
  );
}
