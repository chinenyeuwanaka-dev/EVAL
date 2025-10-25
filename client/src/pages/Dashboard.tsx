import StatsCard from "@/components/StatsCard";
import SentimentChart from "@/components/SentimentChart";
import FeedbackTrendChart from "@/components/FeedbackTrendChart";
import TopicsCloud from "@/components/TopicsCloud";
import RegionalBreakdown from "@/components/RegionalBreakdown";
import { MessageSquare, TrendingUp, Users, Star } from "lucide-react";

export default function Dashboard() {
  const statsData = [
    { title: "Total Feedback", value: "2,847", icon: MessageSquare, trend: { value: 12.5, isPositive: true } },
    { title: "Avg Sentiment", value: "72%", icon: TrendingUp, trend: { value: 5.2, isPositive: true }, description: "Positive sentiment" },
    { title: "Active Sources", value: "4", icon: Users, trend: { value: 0, isPositive: true } },
    { title: "Avg Rating", value: "4.1", icon: Star, trend: { value: 8.3, isPositive: true } },
  ];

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
    { name: 'Libraries', count: 98, trend: 7 },
    { name: 'Sports Facilities', count: 76, trend: 4 },
  ];

  const regionsData = [
    {
      name: 'Lower Hutt',
      count: 842,
      sentiment: { positive: 450, neutral: 280, negative: 112 },
      avgRating: 4.2,
    },
    {
      name: 'Upper Hutt',
      count: 623,
      sentiment: { positive: 320, neutral: 210, negative: 93 },
      avgRating: 3.8,
    },
    {
      name: 'Wellington CBD',
      count: 589,
      sentiment: { positive: 380, neutral: 150, negative: 59 },
      avgRating: 4.4,
    },
    {
      name: 'Porirua',
      count: 445,
      sentiment: { positive: 220, neutral: 165, negative: 60 },
      avgRating: 3.9,
    },
  ];

  return (
    <div className="p-6 space-y-6" data-testid="page-dashboard">
      <div>
        <h1 className="text-4xl font-semibold" data-testid="text-page-title">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Overview of community feedback and engagement</p>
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
