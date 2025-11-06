import SentimentChart from "@/components/SentimentChart";
import FeedbackTrendChart from "@/components/FeedbackTrendChart";
import TopicsCloud from "@/components/TopicsCloud";
import DateRangeFilter, { type DateRangePreset, getDateRangeFromPreset } from "@/components/DateRangeFilter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { TrendingUp, TrendingDown, AlertTriangle, Lightbulb, InfoIcon } from "lucide-react";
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
  
  // Memoize date filter to prevent infinite re-renders
  const dateFilter = useMemo(() => getDateRangeFromPreset(dateRange), [dateRange]);

  // Build query string for date filters
  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (dateFilter.periodStart) params.set('periodStart', dateFilter.periodStart);
    if (dateFilter.periodEnd) params.set('periodEnd', dateFilter.periodEnd);
    return params.toString();
  }, [dateFilter.periodStart, dateFilter.periodEnd]);

  // Fetch sentiment distribution with date filter
  const { data: sentimentSummary, isLoading: sentimentLoading, error: sentimentError } = useQuery<SentimentSummary>({
    queryKey: ['/api/analytics/sentiment', dateFilter.periodStart, dateFilter.periodEnd],
    queryFn: async () => {
      const response = await fetch(`/api/analytics/sentiment?${queryString}`);
      if (!response.ok) throw new Error('Failed to fetch sentiment data');
      return response.json();
    },
  });

  // Fetch top topics with date filter
  const { data: topicsResponse, isLoading: topicsLoading, error: topicsError } = useQuery<TopicCount[]>({
    queryKey: ['/api/analytics/topics', dateFilter.periodStart, dateFilter.periodEnd],
    queryFn: async () => {
      const response = await fetch(`/api/analytics/topics?${queryString}`);
      if (!response.ok) throw new Error('Failed to fetch topics data');
      return response.json();
    },
  });

  // Fetch M&E metrics with date filter
  const { data: meMetrics, isLoading: metricsLoading } = useQuery<MEIndicators>({
    queryKey: ['/api/indicators', dateFilter.periodStart, dateFilter.periodEnd],
    queryFn: async () => {
      const response = await fetch(`/api/indicators?${queryString}`);
      if (!response.ok) throw new Error('Failed to fetch M&E metrics');
      return response.json();
    },
  });

  // Transform sentiment data for chart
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

  // Transform topics data for cloud
  const topicsData = topicsResponse?.map(t => ({
    name: t.topic,
    count: t.count,
    trend: 0 // TODO: Calculate trend from historical data
  })) || [];

  const trendData = [
    { date: 'Jan', positive: 120, neutral: 80, negative: 45 },
    { date: 'Feb', positive: 150, neutral: 90, negative: 60 },
    { date: 'Mar', positive: 180, neutral: 100, negative: 55 },
    { date: 'Apr', positive: 200, neutral: 95, negative: 50 },
    { date: 'May', positive: 220, neutral: 110, negative: 65 },
    { date: 'Jun', positive: 240, neutral: 120, negative: 70 },
  ];

  // Transform M&E metrics into card data
  const metricCards = meMetrics ? [
    {
      metric: meMetrics.feedbackVolume,
      icon: TrendingUp,
      color: "default" as "default" | "secondary" | "destructive" | "outline",
    },
    {
      metric: meMetrics.actionableRate,
      icon: Lightbulb,
      color: "default" as "default" | "secondary" | "destructive" | "outline",
    },
    {
      metric: meMetrics.avgResponseTime,
      icon: TrendingUp,
      color: "secondary" as "default" | "secondary" | "destructive" | "outline",
    },
    {
      metric: meMetrics.slaComplianceRate,
      icon: meMetrics.slaComplianceRate.value >= 80 ? TrendingUp : TrendingDown,
      color: (meMetrics.slaComplianceRate.value >= 80 ? "default" : "destructive") as "default" | "secondary" | "destructive" | "outline",
    },
    {
      metric: meMetrics.qualityScore,
      icon: meMetrics.qualityScore.value >= 70 ? TrendingUp : AlertTriangle,
      color: (meMetrics.qualityScore.value >= 70 ? "default" : "destructive") as "default" | "secondary" | "destructive" | "outline",
    },
  ] : [];

  return (
    <div className="p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6" data-testid="page-insights">
      <header>
        <div className="flex items-center gap-2 mb-2">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-semibold" data-testid="text-page-title">Community Feedback Insights</h1>
          <Popover>
            <PopoverTrigger asChild>
              <button 
                type="button"
                className="inline-flex items-center justify-center rounded-full hover-elevate focus:outline-none focus:ring-2 focus:ring-primary min-h-11 min-w-11"
                aria-label="Information about Community Feedback"
                data-testid="button-info-feedback"
              >
                <InfoIcon className="w-5 h-5 text-muted-foreground" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="max-w-sm" data-testid="popover-feedback-info">
              <div className="space-y-2">
                <p className="font-semibold">What is Community Feedback?</p>
                <p className="text-sm">Views from citizens and diaspora submitted to inform policy evaluation and design.</p>
                <div className="text-sm space-y-1 mt-3">
                  <p><span className="font-semibold">Who gives feedback:</span> Individuals, civil groups, SMEs, and diaspora communities</p>
                  <p><span className="font-semibold">Who uses it:</span> Policymakers, evaluators, and program teams</p>
                  <p><span className="font-semibold">Why:</span> To improve decisions with lived-experience evidence</p>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
        <p className="text-sm sm:text-base text-muted-foreground">Feedback from communities and diaspora to policymakers for evaluation. AI-powered analysis reveals hidden patterns and helps you make data-driven decisions that improve lives.</p>
      </header>

      <DateRangeFilter 
        value={dateRange} 
        onChange={setDateRange}
      />

      <section aria-labelledby="metrics-heading" className="space-y-3 sm:space-y-4">
        <h2 id="metrics-heading" className="text-xl sm:text-2xl font-semibold flex items-center gap-2">
          <Lightbulb className="w-5 h-5 sm:w-6 sm:h-6 text-primary" aria-hidden="true" />
          M&E Key Performance Indicators
        </h2>
        {metricsLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-4 sm:p-6">
                <div className="flex items-center justify-center h-32">
                  <p className="text-sm sm:text-base text-muted-foreground">Loading metrics...</p>
                </div>
              </Card>
            ))}
          </div>
        ) : metricCards.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
            {metricCards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <Link key={idx} href={`/metrics/${card.metric.code}`}>
                  <Card className="p-4 sm:p-6 hover-elevate cursor-pointer" data-testid={`card-metric-${card.metric.code}`}>
                    <div className="flex items-start justify-between mb-2 sm:mb-3">
                      <Badge variant={card.color} data-testid={`badge-metric-code-${idx}`} className="text-xs">
                        <Icon className="w-3 h-3 mr-1" />
                        {card.metric.code}
                      </Badge>
                      <Badge variant="outline" data-testid={`badge-metric-unit-${idx}`} className="text-xs">
                        {card.metric.unit}
                      </Badge>
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold mb-2" data-testid={`text-metric-name-${idx}`}>
                      {card.metric.name}
                    </h3>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl sm:text-3xl font-bold" data-testid={`text-metric-value-${idx}`}>
                        {card.metric.unit === 'percentage' ? `${card.metric.value}%` : 
                         card.metric.unit === 'minutes' ? `${card.metric.value} min` :
                         card.metric.value}
                      </span>
                      <span className="text-xs sm:text-sm text-muted-foreground">
                        {card.metric.unit === 'count' ? 'items' : ''}
                      </span>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>
        ) : (
          <Card className="p-6">
            <div className="flex items-center justify-center h-32">
              <p className="text-muted-foreground" data-testid="text-empty-metrics">No metrics data available for this time period</p>
            </div>
          </Card>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
        {sentimentLoading ? (
          <Card className="p-6">
            <div className="flex items-center justify-center h-64">
              <p className="text-muted-foreground" data-testid="text-loading-sentiment">Loading sentiment data...</p>
            </div>
          </Card>
        ) : sentimentError ? (
          <Card className="p-6">
            <div className="flex items-center justify-center h-64">
              <p className="text-destructive" data-testid="text-error-sentiment">Error loading sentiment data. Please try again.</p>
            </div>
          </Card>
        ) : sentimentData.length > 0 ? (
          <SentimentChart data={sentimentData} />
        ) : (
          <Card className="p-6">
            <div className="flex items-center justify-center h-64">
              <p className="text-muted-foreground" data-testid="text-empty-sentiment">No sentiment data available for this time period</p>
            </div>
          </Card>
        )}

        {topicsLoading ? (
          <Card className="p-6">
            <div className="flex items-center justify-center h-64">
              <p className="text-muted-foreground" data-testid="text-loading-topics">Loading topics data...</p>
            </div>
          </Card>
        ) : topicsError ? (
          <Card className="p-6">
            <div className="flex items-center justify-center h-64">
              <p className="text-destructive" data-testid="text-error-topics">Error loading topics data. Please try again.</p>
            </div>
          </Card>
        ) : topicsData.length > 0 ? (
          <TopicsCloud topics={topicsData} />
        ) : (
          <Card className="p-6">
            <div className="flex items-center justify-center h-64">
              <p className="text-muted-foreground" data-testid="text-empty-topics">No topics data available for this time period</p>
            </div>
          </Card>
        )}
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
