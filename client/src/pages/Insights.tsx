import SentimentChart from "@/components/SentimentChart";
import FeedbackTrendChart from "@/components/FeedbackTrendChart";
import TopicsCloud from "@/components/TopicsCloud";
import DateRangeFilter, { type DateRangePreset, getDateRangeFromPreset } from "@/components/DateRangeFilter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { TrendingUp, TrendingDown, AlertTriangle, Lightbulb, InfoIcon, Download, Share2, BarChart3 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { Link } from "wouter";
import type { MEIndicators, IndicatorResult } from "@shared/schema";

interface SentimentSummary {
  positive: number;
  neutral: number;
  negative: number;
  total: number;
}

interface TopicCount {
  topic: string;
  count: number;
}

export default function Insights() {
  const [dateRange, setDateRange] = useState<DateRangePreset>("30d");
  
  const dateFilter = useMemo(() => getDateRangeFromPreset(dateRange), [dateRange]);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (dateFilter.periodStart) params.set('periodStart', dateFilter.periodStart);
    if (dateFilter.periodEnd) params.set('periodEnd', dateFilter.periodEnd);
    return params.toString();
  }, [dateFilter.periodStart, dateFilter.periodEnd]);

  const { data: sentimentSummary, isLoading: sentimentLoading, error: sentimentError } = useQuery<SentimentSummary>({
    queryKey: ['/api/analytics/sentiment', dateFilter.periodStart, dateFilter.periodEnd],
    queryFn: async () => {
      const response = await fetch(`/api/analytics/sentiment?${queryString}`);
      if (!response.ok) throw new Error('Failed to fetch sentiment data');
      return response.json();
    },
  });

  const { data: topicsResponse, isLoading: topicsLoading, error: topicsError } = useQuery<TopicCount[]>({
    queryKey: ['/api/analytics/topics', dateFilter.periodStart, dateFilter.periodEnd],
    queryFn: async () => {
      const response = await fetch(`/api/analytics/topics?${queryString}`);
      if (!response.ok) throw new Error('Failed to fetch topics data');
      return response.json();
    },
  });

  const { data: meMetrics, isLoading: metricsLoading } = useQuery<MEIndicators>({
    queryKey: ['/api/indicators', dateFilter.periodStart, dateFilter.periodEnd],
    queryFn: async () => {
      const response = await fetch(`/api/indicators?${queryString}`);
      if (!response.ok) throw new Error('Failed to fetch M&E metrics');
      return response.json();
    },
  });

  const sentimentData = sentimentSummary ? [
    { 
      sentiment: 'Positive', 
      count: sentimentSummary.positive,
      percentage: sentimentSummary.total > 0 
        ? Math.round((sentimentSummary.positive / sentimentSummary.total) * 100)
        : 0
    },
    { 
      sentiment: 'Neutral', 
      count: sentimentSummary.neutral,
      percentage: sentimentSummary.total > 0 
        ? Math.round((sentimentSummary.neutral / sentimentSummary.total) * 100)
        : 0
    },
    { 
      sentiment: 'Negative', 
      count: sentimentSummary.negative,
      percentage: sentimentSummary.total > 0 
        ? Math.round((sentimentSummary.negative / sentimentSummary.total) * 100)
        : 0
    },
  ] : [];

  const topicsData = topicsResponse?.map(t => ({
    name: t.topic,
    count: t.count,
    trend: 0
  })) || [];

  const trendData = [
    { date: 'Jan', positive: 120, neutral: 80, negative: 45 },
    { date: 'Feb', positive: 150, neutral: 90, negative: 60 },
    { date: 'Mar', positive: 180, neutral: 100, negative: 55 },
    { date: 'Apr', positive: 200, neutral: 95, negative: 50 },
    { date: 'May', positive: 220, neutral: 110, negative: 65 },
    { date: 'Jun', positive: 240, neutral: 120, negative: 70 },
  ];

  const metricCards = meMetrics ? [
    {
      metric: meMetrics.feedbackVolume,
      icon: TrendingUp,
      color: "default" as const,
    },
    {
      metric: meMetrics.actionableRate,
      icon: Lightbulb,
      color: "default" as const,
    },
    {
      metric: meMetrics.avgResponseTime,
      icon: TrendingUp,
      color: "secondary" as const,
    },
    {
      metric: meMetrics.slaComplianceRate,
      icon: meMetrics.slaComplianceRate.value >= 80 ? TrendingUp : TrendingDown,
      color: (meMetrics.slaComplianceRate.value >= 80 ? "default" : "destructive") as const,
    },
    {
      metric: meMetrics.qualityScore,
      icon: meMetrics.qualityScore.value >= 70 ? TrendingUp : AlertTriangle,
      color: (meMetrics.qualityScore.value >= 70 ? "default" : "destructive") as const,
    },
  ] : [];

  const positivePercentage = sentimentSummary ? Math.round((sentimentSummary.positive / sentimentSummary.total) * 100) : 0;
  const negativePercentage = sentimentSummary ? Math.round((sentimentSummary.negative / sentimentSummary.total) * 100) : 0;

  return (
    <div className="p-4 md:p-6 space-y-6" data-testid="page-insights">
      {/* Header with Info */}
      <div className="space-y-2">
        <div className="flex items-center gap-3 justify-between">
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight" data-testid="text-page-title">
              Community Feedback Insights
            </h1>
            <p className="text-muted-foreground mt-2">
              AI-powered analysis of community feedback reveals patterns that inform policy and program decisions
            </p>
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Learn more" data-testid="button-info-feedback">
                <InfoIcon className="w-5 h-5" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="max-w-sm" data-testid="popover-feedback-info">
              <div className="space-y-3">
                <h3 className="font-semibold">About Community Feedback</h3>
                <div className="text-sm space-y-2">
                  <p><strong>What:</strong> Citizen and diaspora views on policies and programs</p>
                  <p><strong>How:</strong> Multi-channel collection (web, SMS, WhatsApp, social media)</p>
                  <p><strong>Why:</strong> Evidence-based decision-making with lived-experience data</p>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {/* Quick Stats + Date Filter */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-3">
          <DateRangeFilter value={dateRange} onChange={setDateRange} />
        </div>
        <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
          <p className="text-xs font-semibold text-muted-foreground uppercase">Total Feedback</p>
          <p className="text-2xl font-bold mt-1">{sentimentSummary?.total || 0}</p>
          <p className="text-xs text-muted-foreground mt-1">Processed & analyzed</p>
        </div>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-l-4 border-l-green-500 bg-green-50/50 dark:bg-green-950/20">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-green-900 dark:text-green-300 uppercase">Positive Sentiment</p>
              <p className="text-3xl font-bold text-green-700 dark:text-green-200">{positivePercentage}%</p>
              <p className="text-xs text-green-600 dark:text-green-300 flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                {sentimentSummary?.positive || 0} responses
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-gray-500 bg-gray-50/50 dark:bg-gray-950/20">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-900 dark:text-gray-300 uppercase">Neutral Sentiment</p>
              <p className="text-3xl font-bold text-gray-700 dark:text-gray-200">
                {sentimentSummary ? Math.round((sentimentSummary.neutral / sentimentSummary.total) * 100) : 0}%
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                {sentimentSummary?.neutral || 0} responses
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500 bg-red-50/50 dark:bg-red-950/20">
          <CardContent className="pt-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-red-900 dark:text-red-300 uppercase">Negative Sentiment</p>
              <p className="text-3xl font-bold text-red-700 dark:text-red-200">{negativePercentage}%</p>
              <p className="text-xs text-red-600 dark:text-red-300 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                {sentimentSummary?.negative || 0} responses
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* M&E Metrics Section */}
      <section className="space-y-4" aria-labelledby="metrics-heading">
        <h2 id="metrics-heading" className="text-2xl font-semibold flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-primary" />
          M&E Key Performance Indicators
        </h2>
        
        {metricsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <Card key={i} className="h-32 animate-pulse bg-muted/30" />
            ))}
          </div>
        ) : metricCards.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {metricCards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <Link key={idx} to={`/metrics/${card.metric.code}`}>
                  <Card className="p-4 hover-elevate cursor-pointer transition-all h-full" data-testid={`card-metric-${card.metric.code}`}>
                    <div className="space-y-2">
                      <Badge variant={card.color} className="text-xs gap-1">
                        <Icon className="w-3 h-3" />
                        {card.metric.code}
                      </Badge>
                      <h3 className="text-sm font-semibold leading-tight">{card.metric.name}</h3>
                      <div className="space-y-1">
                        <p className="text-2xl font-bold">
                          {card.metric.unit === 'percentage' ? `${card.metric.value}%` : 
                           card.metric.unit === 'minutes' ? `${card.metric.value} min` :
                           card.metric.value}
                        </p>
                        <p className="text-xs text-muted-foreground">{card.metric.unit}</p>
                      </div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        ) : (
          <Card className="p-8 text-center text-muted-foreground">
            No metrics data available for this period
          </Card>
        )}
      </section>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sentiment Chart */}
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              Sentiment Distribution
            </CardTitle>
            <CardDescription>Community sentiment breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            {sentimentLoading ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                Loading sentiment data...
              </div>
            ) : sentimentError ? (
              <div className="h-64 flex items-center justify-center text-destructive">
                Error loading sentiment data
              </div>
            ) : sentimentData.length > 0 ? (
              <SentimentChart data={sentimentData} />
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No sentiment data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Topics Cloud */}
        <Card className="border-l-4 border-l-purple-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-purple-600" />
              Top Discussion Topics
            </CardTitle>
            <CardDescription>Most frequently mentioned themes</CardDescription>
          </CardHeader>
          <CardContent>
            {topicsLoading ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                Loading topics...
              </div>
            ) : topicsError ? (
              <div className="h-64 flex items-center justify-center text-destructive">
                Error loading topics
              </div>
            ) : topicsData.length > 0 ? (
              <TopicsCloud topics={topicsData} />
            ) : (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                No topics data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Feedback Trend */}
      <Card className="border-l-4 border-l-amber-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-amber-600" />
            Sentiment Trend Over Time
          </CardTitle>
          <CardDescription>How community sentiment is evolving</CardDescription>
        </CardHeader>
        <CardContent>
          <FeedbackTrendChart data={trendData} />
        </CardContent>
      </Card>

      {/* Equity Analysis */}
      <Card className="border-l-4 border-l-orange-500 bg-orange-50/50 dark:bg-orange-950/20">
        <CardHeader>
          <CardTitle className="text-orange-900 dark:text-orange-300 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Equity Gap Analysis
          </CardTitle>
          <CardDescription className="text-orange-800 dark:text-orange-200">
            Identifying underrepresented demographics and regions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="p-4 bg-white dark:bg-slate-900 rounded-lg border-l-4 border-l-orange-400">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="font-semibold text-sm">Rural vs Urban Response</p>
                <p className="text-xs text-muted-foreground mt-1">Urban areas showing 40% higher engagement rate</p>
              </div>
              <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                Monitor
              </Badge>
            </div>
            <p className="text-xs text-orange-700 dark:text-orange-300 mt-2">
              Recommendation: Expand SMS and offline channels to reach rural communities
            </p>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 rounded-lg border-l-4 border-l-orange-400">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="font-semibold text-sm">Youth Representation</p>
                <p className="text-xs text-muted-foreground mt-1">18-35 age group underrepresented (15% vs expected 28%)</p>
              </div>
              <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                Action Needed
              </Badge>
            </div>
            <p className="text-xs text-orange-700 dark:text-orange-300 mt-2">
              Recommendation: Increase social media outreach and partner with youth organizations
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Export Section */}
      <Card className="bg-gradient-to-r from-blue-50 to-transparent dark:from-blue-950/30 dark:to-transparent border-l-4 border-l-blue-500">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export & Share
          </CardTitle>
        </CardHeader>
        <CardContent className="flex gap-3 flex-wrap">
          <Button variant="outline" size="sm" className="gap-2">
            <Download className="w-4 h-4" />
            Download Report
          </Button>
          <Button variant="outline" size="sm" className="gap-2">
            <Share2 className="w-4 h-4" />
            Share Insights
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
