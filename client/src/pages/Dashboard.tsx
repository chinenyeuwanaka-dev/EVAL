import StatsCard from "@/components/StatsCard";
import SentimentChart from "@/components/SentimentChart";
import FeedbackTrendChart from "@/components/FeedbackTrendChart";
import TopicsCloud from "@/components/TopicsCloud";
import RegionalBreakdown from "@/components/RegionalBreakdown";
import { MessageSquare, TrendingUp, Users, Star } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { DashboardStats } from "@shared/schema";

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ['/api/analytics/dashboard'],
  });

  if (isLoading || !stats) {
    return (
      <div className="p-6 space-y-6" data-testid="page-dashboard">
        <div>
          <h1 className="text-4xl font-semibold" data-testid="text-page-title">Dashboard</h1>
          <p className="text-muted-foreground mt-2">Loading community feedback data...</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, idx) => (
            <div key={idx} className="h-32 bg-muted/30 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const totalProcessedPercentage = stats.totalFeedback > 0 
    ? Math.round((stats.processedFeedback / stats.totalFeedback) * 100)
    : 0;

  const positivePercentage = stats.sentimentDistribution.total > 0
    ? Math.round((stats.sentimentDistribution.positive / stats.sentimentDistribution.total) * 100)
    : 0;

  const avgRating = stats.avgSentiment > 0
    ? ((stats.avgSentiment + 100) / 200 * 5).toFixed(1) // Convert -100 to 100 scale to 0-5 scale
    : "0.0";

  const statsData = [
    { 
      title: "Total Feedback", 
      value: stats.totalFeedback.toLocaleString(), 
      icon: MessageSquare, 
      trend: { value: totalProcessedPercentage, isPositive: true },
      description: `${stats.processedFeedback} processed`
    },
    { 
      title: "Avg Sentiment", 
      value: `${positivePercentage}%`, 
      icon: TrendingUp, 
      trend: { value: stats.avgSentiment > 0 ? stats.avgSentiment / 10 : 0, isPositive: stats.avgSentiment > 0 }, 
      description: "Positive sentiment" 
    },
    { 
      title: "Active Regions", 
      value: stats.topRegions.length.toString(), 
      icon: Users, 
      trend: { value: 0, isPositive: true } 
    },
    { 
      title: "Avg Rating", 
      value: avgRating, 
      icon: Star, 
      trend: { value: stats.avgSentiment > 0 ? 5 : -2, isPositive: stats.avgSentiment > 0 } 
    },
  ];

  const sentimentData = [
    { 
      sentiment: 'Positive', 
      count: stats.sentimentDistribution.positive, 
      percentage: positivePercentage 
    },
    { 
      sentiment: 'Neutral', 
      count: stats.sentimentDistribution.neutral, 
      percentage: stats.sentimentDistribution.total > 0 
        ? Math.round((stats.sentimentDistribution.neutral / stats.sentimentDistribution.total) * 100)
        : 0
    },
    { 
      sentiment: 'Negative', 
      count: stats.sentimentDistribution.negative, 
      percentage: stats.sentimentDistribution.total > 0 
        ? Math.round((stats.sentimentDistribution.negative / stats.sentimentDistribution.total) * 100)
        : 0
    },
  ];

  // Mock trend data for now (would need time-series data from backend)
  const trendData = [
    { date: 'Jan', positive: 120, neutral: 80, negative: 45 },
    { date: 'Feb', positive: 150, neutral: 90, negative: 60 },
    { date: 'Mar', positive: 180, neutral: 100, negative: 55 },
    { date: 'Apr', positive: 200, neutral: 95, negative: 50 },
    { date: 'May', positive: 220, neutral: 110, negative: 65 },
    { date: 'Jun', positive: 240, neutral: 120, negative: 70 },
  ];

  const topicsData = stats.topTopics.map(topic => ({
    name: topic.topic.charAt(0).toUpperCase() + topic.topic.slice(1),
    count: topic.count,
    trend: 0, // Would need historical data to calculate trend
  }));

  const regionsData = stats.topRegions.map(region => {
    // Calculate approximate sentiment distribution based on avgSentiment
    const positiveRatio = region.avgSentiment > 0 ? (region.avgSentiment + 100) / 200 : 0.33;
    const positive = Math.round(region.count * positiveRatio);
    const negative = Math.round(region.count * (1 - positiveRatio) * 0.3);
    const neutral = region.count - positive - negative;

    return {
      name: region.region,
      count: region.count,
      sentiment: { positive, neutral, negative },
      avgRating: parseFloat(((region.avgSentiment + 100) / 200 * 5).toFixed(1)),
    };
  });

  return (
    <div className="p-6 space-y-6" data-testid="page-dashboard">
      <div>
        <h1 className="text-4xl font-semibold" data-testid="text-page-title">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Real-time overview of community sentiment helps you understand public needs and identify emerging issues quickly.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, idx) => (
          <StatsCard key={idx} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SentimentChart data={sentimentData} />
        <TopicsCloud topics={topicsData} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <FeedbackTrendChart data={trendData} />
        </div>
        <div>
          <RegionalBreakdown regions={regionsData} />
        </div>
      </div>
    </div>
  );
}
