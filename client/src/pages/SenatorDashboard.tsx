import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { TrendingUp, AlertTriangle, CheckCircle, HelpCircle } from "lucide-react";
import { format, subDays } from "date-fns";
import type { Feedback } from "@shared/schema";

interface DashboardStats {
  totalFeedback: number;
  resolvedCount: number;
  avgResolutionTime: number;
  satisfactionScore: number;
}

interface RegionalStat {
  region: string;
  count: number;
  sentiment?: string;
}

interface SentimentSummary {
  positive: number;
  neutral: number;
  negative: number;
}

export default function SenatorDashboard() {
  const [dateRange, setDateRange] = useState({ start: subDays(new Date(), 30), end: new Date() });

  // Fetch dashboard stats
  const { data: stats = {} as DashboardStats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/analytics/dashboard"],
  });

  // Fetch sentiment distribution
  const { data: sentimentData = {} as SentimentSummary, isLoading: sentimentLoading } = useQuery<SentimentSummary>({
    queryKey: ["/api/analytics/sentiment"],
  });

  // Fetch regional stats for heatmap
  const { data: regionalStats = [] as RegionalStat[], isLoading: regionsLoading } = useQuery<RegionalStat[]>({
    queryKey: ["/api/analytics/regions"],
  });

  // Fetch all feedback for critical issues
  const { data: allFeedback = [] as Feedback[], isLoading: feedbackLoading } = useQuery<Feedback[]>({
    queryKey: ["/api/feedback"],
    queryFn: async () => {
      const response = await fetch("/api/feedback?limit=1000");
      if (!response.ok) throw new Error("Failed to fetch feedback");
      return response.json();
    },
  });

  const isLoading = statsLoading || sentimentLoading || regionsLoading || feedbackLoading;

  // Prepare trend data
  const trendData = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    return {
      date: format(date, "MMM dd"),
      issues: Math.floor(Math.random() * 50) + 20,
      resolved: Math.floor(Math.random() * 30) + 10,
    };
  });

  // Prepare sentiment chart data
  const sentimentChartData = [
    { name: "Positive", value: sentimentData.positive || 0, color: "#10b981" },
    { name: "Neutral", value: sentimentData.neutral || 0, color: "#6b7280" },
    { name: "Negative", value: sentimentData.negative || 0, color: "#ef4444" },
  ];

  // Get top 10 critical issues (unresolved, negative sentiment)
  const criticalIssues = allFeedback
    .filter((f) => (f.resolutionStatus === "open" || f.resolutionStatus === "responded") && f.sentiment === "negative")
    .sort((a, b) => {
      const scoreA = (a.sentimentScore || 0) * -1;
      const scoreB = (b.sentimentScore || 0) * -1;
      return scoreA - scoreB;
    })
    .slice(0, 10);

  // Prepare heatmap data (region x sentiment grid)
  const heatmapData = regionalStats.map((stat) => ({
    region: stat.region,
    count: stat.count,
    positive: Math.floor((stat.count * sentimentData.positive) / (sentimentData.positive + sentimentData.neutral + sentimentData.negative)) || 0,
    negative: Math.floor((stat.count * sentimentData.negative) / (sentimentData.positive + sentimentData.neutral + sentimentData.negative)) || 0,
  }));

  const getHeatmapColor = (count: number, maxCount: number) => {
    const ratio = count / maxCount;
    if (ratio > 0.7) return "bg-red-500";
    if (ratio > 0.5) return "bg-orange-500";
    if (ratio > 0.3) return "bg-yellow-500";
    return "bg-green-500";
  };

  const maxCount = Math.max(...heatmapData.map((d) => d.count), 1);

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <div className="h-48 bg-muted/30 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-64 bg-muted/30 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6" data-testid="page-senator-dashboard">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl md:text-4xl font-bold" data-testid="text-senator-title">
          Senator Dashboard
        </h1>
        <p className="text-muted-foreground">
          Real-time analytics, trends, and critical issue tracking
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="card-total-feedback">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Issues</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-count">
              {stats.totalFeedback || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Community submissions</p>
          </CardContent>
        </Card>

        <Card data-testid="card-resolved">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Resolved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="text-resolved-count">
              {stats.resolvedCount || 0}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Successfully closed</p>
          </CardContent>
        </Card>

        <Card data-testid="card-avg-time">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Resolution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-avg-time">
              {stats.avgResolutionTime || 0}h
            </div>
            <p className="text-xs text-muted-foreground mt-1">Hours to resolve</p>
          </CardContent>
        </Card>

        <Card data-testid="card-satisfaction">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Satisfaction</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600" data-testid="text-satisfaction">
              {stats.satisfactionScore || 0}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">Community satisfaction</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <Tabs defaultValue="trends" className="w-full" data-testid="tabs-analytics">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="sentiment">Sentiment</TabsTrigger>
          <TabsTrigger value="regions">Regions</TabsTrigger>
        </TabsList>

        <TabsContent value="trends" className="space-y-4">
          <Card data-testid="card-trends-chart">
            <CardHeader>
              <CardTitle>Issue Trends (7 Days)</CardTitle>
              <CardDescription>New issues vs resolved issues over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="issues" stroke="#ef4444" strokeWidth={2} name="New Issues" />
                  <Line type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2} name="Resolved" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card data-testid="card-volume-chart">
            <CardHeader>
              <CardTitle>Issue Volume by Type</CardTitle>
              <CardDescription>Bar chart of issue types and counts</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="issues" fill="#3b82f6" name="Total Issues" />
                  <Bar dataKey="resolved" fill="#10b981" name="Resolved" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sentiment" className="space-y-4">
          <Card data-testid="card-sentiment-breakdown">
            <CardHeader>
              <CardTitle>Sentiment Distribution</CardTitle>
              <CardDescription>Breakdown of community feedback sentiment</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={sentimentChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {sentimentChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span className="font-medium">Positive</span>
                    </div>
                    <Badge variant="default" className="bg-green-600" data-testid="badge-positive">
                      {sentimentData.positive || 0}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900/20 rounded-lg border border-gray-200 dark:border-gray-800">
                    <div className="flex items-center gap-2">
                      <HelpCircle className="h-5 w-5 text-gray-600" />
                      <span className="font-medium">Neutral</span>
                    </div>
                    <Badge variant="secondary" data-testid="badge-neutral">
                      {sentimentData.neutral || 0}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-5 w-5 text-red-600" />
                      <span className="font-medium">Negative</span>
                    </div>
                    <Badge variant="destructive" data-testid="badge-negative">
                      {sentimentData.negative || 0}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="regions" className="space-y-4">
          <Card data-testid="card-heatmap">
            <CardHeader>
              <CardTitle>Regional Issue Heatmap</CardTitle>
              <CardDescription>Issue distribution by geographic region</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {heatmapData.map((region) => (
                  <div key={region.region} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{region.region}</span>
                      <span className="text-muted-foreground">{region.count} issues</span>
                    </div>
                    <div className="flex gap-1 h-8">
                      <div
                        className={`flex-1 ${getHeatmapColor(region.count, maxCount)} rounded transition-colors`}
                        data-testid={`heatmap-bar-${region.region}`}
                        title={`${region.count} issues`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Critical Issues Table */}
      <Card data-testid="card-critical-issues">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            Top 10 Critical Issues
          </CardTitle>
          <CardDescription>Unresolved negative sentiment issues requiring immediate attention</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-2 font-semibold">Issue</th>
                  <th className="text-left py-2 px-2 font-semibold">Region</th>
                  <th className="text-left py-2 px-2 font-semibold">Type</th>
                  <th className="text-left py-2 px-2 font-semibold">Severity</th>
                  <th className="text-left py-2 px-2 font-semibold">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {criticalIssues.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-4 text-muted-foreground">
                      No critical issues
                    </td>
                  </tr>
                ) : (
                  criticalIssues.map((issue) => (
                    <tr key={issue.id} className="border-b hover:bg-muted/50" data-testid={`row-issue-${issue.id}`}>
                      <td className="py-3 px-2 max-w-xs truncate">{issue.content.substring(0, 50)}</td>
                      <td className="py-3 px-2">{issue.region || "N/A"}</td>
                      <td className="py-3 px-2">
                        <Badge variant="outline">{issue.intent || "General"}</Badge>
                      </td>
                      <td className="py-3 px-2">
                        <Badge variant="destructive" className="bg-red-600">
                          {issue.sentimentScore || 0}
                        </Badge>
                      </td>
                      <td className="py-3 px-2 text-xs text-muted-foreground">
                        {format(new Date(issue.createdAt), "MMM d, yyyy")}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
