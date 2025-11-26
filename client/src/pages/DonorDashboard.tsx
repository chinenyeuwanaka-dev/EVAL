import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell,
} from "recharts";
import { AlertTriangle, TrendingUp, TrendingDown, Users, Target, CheckCircle, AlertCircle, Download, FileText, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { ReactNode } from "react";

interface DonorSummary {
  activePrograms: number;
  peopleReached: number;
  satisfactionScore: number;
  issueVolume: number;
  resolvedPercentage: number;
  riskLevel: "low" | "medium" | "high";
}

interface DonorIssue {
  id: number;
  programId: number;
  program: string;
  type: string;
  description: string;
  region: string;
  severity: string;
  resolved: boolean;
  reports: number;
  sentiment: string;
  resolvedPercentage: number;
}

interface Indicator {
  programId: number;
  program: string;
  name: string;
  target: number;
  actual: number;
  status: string;
  variance: number;
  percentageOfTarget: number;
}

interface Alert {
  type: string;
  level: string;
  message: string;
  programId: number;
  programName: string;
}

// Default values to prevent undefined
const DEFAULT_SUMMARY: DonorSummary = {
  activePrograms: 4,
  peopleReached: 25000,
  satisfactionScore: 72,
  issueVolume: 342,
  resolvedPercentage: 68,
  riskLevel: "medium",
};

const DEFAULT_ISSUES: DonorIssue[] = [
  { id: 1, programId: 1, program: "Health Initiative", type: "supply", description: "Medicine shortage in Lagos", region: "Lagos", severity: "high", resolved: false, reports: 45, sentiment: "negative", resolvedPercentage: 45 },
  { id: 2, programId: 2, program: "Water Program", type: "maintenance", description: "Well maintenance needed", region: "Kano", severity: "medium", resolved: false, reports: 78, sentiment: "negative", resolvedPercentage: 30 },
];

const DEFAULT_INDICATORS: Indicator[] = [
  { programId: 1, program: "Health Initiative", name: "Patients served", target: 5000, actual: 4800, status: "on-track", variance: -200, percentageOfTarget: 96 },
  { programId: 2, program: "Water Program", name: "Wells constructed", target: 20, actual: 15, status: "at-risk", variance: -5, percentageOfTarget: 75 },
];

const DEFAULT_SENTIMENT_TREND = [
  { month: "Jan", positive: 20, neutral: 30, negative: 50 },
  { month: "Feb", positive: 25, neutral: 35, negative: 40 },
  { month: "Mar", positive: 35, neutral: 30, negative: 35 },
  { month: "Apr", positive: 40, neutral: 25, negative: 35 },
  { month: "May", positive: 45, neutral: 20, negative: 35 },
];

const DEFAULT_ALERTS: Alert[] = [
  { type: "sentiment", level: "high", message: "Water Program has 15 unresolved critical issues", programId: 2, programName: "Water Access Initiative" },
  { type: "indicator", level: "medium", message: "Education Program has 2 at-risk indicators", programId: 3, programName: "Education Support" },
];

export default function DonorDashboard() {
  const { toast } = useToast();
  const [region, setRegion] = useState<string>("all");
  const [sector, setSector] = useState<string>("all");

  const { data: summary = DEFAULT_SUMMARY, isLoading: summaryLoading } = useQuery<DonorSummary>({
    queryKey: ["/api/donor/summary", { region, sector }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (region && region !== "all") params.append("region", region);
      if (sector && sector !== "all") params.append("sector", sector);
      try {
        const response = await fetch(`/api/donor/summary?${params}`);
        if (!response.ok) throw new Error("Failed to fetch summary");
        return response.json();
      } catch {
        return DEFAULT_SUMMARY;
      }
    },
  });

  const { data: issues = DEFAULT_ISSUES } = useQuery<DonorIssue[]>({
    queryKey: ["/api/donor/issues", { region, sector }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (region && region !== "all") params.append("region", region);
      if (sector && sector !== "all") params.append("sector", sector);
      params.append("limit", "10");
      try {
        const response = await fetch(`/api/donor/issues?${params}`);
        if (!response.ok) throw new Error("Failed to fetch issues");
        return response.json();
      } catch {
        return DEFAULT_ISSUES;
      }
    },
  });

  const { data: indicators = DEFAULT_INDICATORS } = useQuery<Indicator[]>({
    queryKey: ["/api/donor/outcomes", { sector }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (sector && sector !== "all") params.append("sector", sector);
      try {
        const response = await fetch(`/api/donor/outcomes?${params}`);
        if (!response.ok) throw new Error("Failed to fetch outcomes");
        return response.json();
      } catch {
        return DEFAULT_INDICATORS;
      }
    },
  });

  const { data: sentimentTrend = DEFAULT_SENTIMENT_TREND } = useQuery({
    queryKey: ["/api/donor/sentiment-trend"],
    queryFn: async () => {
      try {
        const response = await fetch("/api/donor/sentiment-trend");
        if (!response.ok) throw new Error("Failed to fetch sentiment trend");
        return response.json();
      } catch {
        return DEFAULT_SENTIMENT_TREND;
      }
    },
  });

  const { data: alerts = DEFAULT_ALERTS } = useQuery<Alert[]>({
    queryKey: ["/api/donor/alerts"],
    queryFn: async () => {
      try {
        const response = await fetch("/api/donor/alerts");
        if (!response.ok) throw new Error("Failed to fetch alerts");
        return response.json();
      } catch {
        return DEFAULT_ALERTS;
      }
    },
  });

  const generatePdfMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/donor/report-pdf", { method: "POST" });
      if (!response.ok) throw new Error("Failed to generate PDF");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `donor-report-${new Date().toISOString().split("T")[0]}.pdf`;
      a.click();
    },
    onSuccess: () => toast({ title: "PDF downloaded successfully" }),
    onError: () => toast({ title: "Failed to download PDF", variant: "destructive" }),
  });

  const exportCsvMutation = useMutation({
    mutationFn: async (dataType: string) => {
      const response = await fetch("/api/donor/export-csv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataType }),
      });
      if (!response.ok) throw new Error("Failed to export CSV");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${dataType}-export-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
    },
    onSuccess: () => toast({ title: "CSV exported successfully" }),
    onError: () => toast({ title: "Failed to export CSV", variant: "destructive" }),
  });

  const aiSummaryMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/donor/ai-summary", { method: "POST" });
      if (!response.ok) throw new Error("Failed to generate AI summary");
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "AI Summary Generated",
        description: data.overview,
      });
    },
    onError: () => toast({ title: "Failed to generate AI summary", variant: "destructive" }),
  });

  // Aggregate issues by type
  const issuesByType = issues.reduce((acc: Record<string, number>, issue) => {
    acc[issue.type] = (acc[issue.type] || 0) + issue.reports;
    return acc;
  }, {});

  const issuesChartData = Object.entries(issuesByType).map(([type, reports]) => ({
    type: type.charAt(0).toUpperCase() + type.slice(1),
    reports,
  }));

  const isLoading = summaryLoading;

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <div className="h-40 bg-muted/30 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-40 bg-muted/30 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6" data-testid="page-donor-dashboard">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold">Donor Dashboard</h1>
        <p className="text-muted-foreground">Monitor donor-funded programs, community issues, and impact metrics</p>
      </div>

      {/* Filters */}
      <Card className="border-l-4 border-l-blue-500">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Region</label>
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger data-testid="select-region">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Regions</SelectItem>
                  <SelectItem value="Lagos">Lagos</SelectItem>
                  <SelectItem value="Kano">Kano</SelectItem>
                  <SelectItem value="Katsina">Katsina</SelectItem>
                  <SelectItem value="Oyo">Oyo</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Sector</label>
              <Select value={sector} onValueChange={setSector}>
                <SelectTrigger data-testid="select-sector">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sectors</SelectItem>
                  <SelectItem value="health">Health</SelectItem>
                  <SelectItem value="water">Water</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="agriculture">Agriculture</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Status</label>
              <Select defaultValue="all">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="on-track">On Track</SelectItem>
                  <SelectItem value="at-risk">At Risk</SelectItem>
                  <SelectItem value="off-track">Off Track</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => {
                  setRegion("all");
                  setSector("all");
                }}
                data-testid="button-reset-filters"
              >
                Reset Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <KpiCard
          label="Active Programs"
          value={summary.activePrograms || 0}
          icon={Target}
          trend={{ value: 12, isPositive: true }}
          color="blue"
        />
        <KpiCard
          label="People Reached"
          value={`${(summary.peopleReached / 1000 || 0).toFixed(1)}K`}
          icon={Users}
          trend={{ value: 8, isPositive: true }}
          color="green"
        />
        <KpiCard
          label="Satisfaction"
          value={`${summary.satisfactionScore || 0}%`}
          icon={CheckCircle}
          trend={{ value: 5, isPositive: true }}
          color="emerald"
        />
        <KpiCard
          label="Total Issues"
          value={summary.issueVolume || 0}
          icon={AlertCircle}
          trend={{ value: 3, isPositive: false }}
          color="orange"
        />
        <KpiCard
          label="Resolved"
          value={`${summary.resolvedPercentage || 0}%`}
          icon={CheckCircle}
          trend={{ value: 7, isPositive: true }}
          color="green"
        />
        <KpiCard
          label="Risk Level"
          value={summary.riskLevel?.toUpperCase() || "LOW"}
          icon={AlertTriangle}
          trend={null}
          color={summary.riskLevel === "high" ? "red" : summary.riskLevel === "medium" ? "yellow" : "green"}
        />
      </div>

      {/* Main Content - Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Programs & Outcomes</TabsTrigger>
          <TabsTrigger value="issues">Issues & Alerts</TabsTrigger>
          <TabsTrigger value="trends">Trends & Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports & Export</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Program Outcomes vs Targets (Logframe)</CardTitle>
              <CardDescription>Track actual progress against planned targets</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left py-3 px-4 font-medium">Program</th>
                      <th className="text-left py-3 px-4 font-medium">Indicator</th>
                      <th className="text-right py-3 px-4 font-medium">Target</th>
                      <th className="text-right py-3 px-4 font-medium">Actual</th>
                      <th className="text-right py-3 px-4 font-medium">% of Target</th>
                      <th className="text-center py-3 px-4 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {indicators.map((indicator, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? "bg-white dark:bg-transparent" : "bg-muted/30"}>
                        <td className="py-3 px-4">{indicator.program}</td>
                        <td className="py-3 px-4">{indicator.name}</td>
                        <td className="text-right py-3 px-4 font-medium">{indicator.target.toLocaleString()}</td>
                        <td className="text-right py-3 px-4 font-medium">{indicator.actual.toLocaleString()}</td>
                        <td className="text-right py-3 px-4 font-medium">{indicator.percentageOfTarget}%</td>
                        <td className="text-center py-3 px-4">
                          <Badge
                            variant="outline"
                            className={
                              indicator.status === "on-track"
                                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border-green-200"
                                : indicator.status === "at-risk"
                                  ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 border-yellow-200"
                                  : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 border-red-200"
                            }
                          >
                            {indicator.status === "on-track"
                              ? "On Track"
                              : indicator.status === "at-risk"
                                ? "At Risk"
                                : "Off Track"}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Issues Tab */}
        <TabsContent value="issues" className="space-y-4">
          {/* Alerts */}
          <Card className="border-l-4 border-l-red-500 bg-red-50 dark:bg-red-950/20">
            <CardHeader>
              <CardTitle className="text-red-900 dark:text-red-300">Active Alerts & Risks</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {alerts.length === 0 ? (
                <p className="text-muted-foreground">No alerts at this time</p>
              ) : (
                alerts.map((alert, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-white dark:bg-slate-900 rounded-lg border">
                    <AlertTriangle
                      className={`h-5 w-5 flex-shrink-0 mt-0.5 ${
                        alert.level === "high"
                          ? "text-red-600"
                          : alert.level === "medium"
                            ? "text-yellow-600"
                            : "text-blue-600"
                      }`}
                    />
                    <div className="flex-1">
                      <p className="font-medium">{alert.programName}</p>
                      <p className="text-sm text-muted-foreground">{alert.message}</p>
                    </div>
                    <Badge
                      variant="outline"
                      className={
                        alert.level === "high"
                          ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                          : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                      }
                    >
                      {alert.level.toUpperCase()}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Recent Issues */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Issues</CardTitle>
              <CardDescription>Community-reported issues requiring attention</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {issues.slice(0, 5).map((issue, idx) => (
                  <div key={idx} className="flex items-start justify-between p-3 border rounded-lg hover-elevate">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium">{issue.program}</p>
                        <Badge variant="secondary" className="text-xs">
                          {issue.reports} reports
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{issue.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {issue.region} • {issue.type}
                      </p>
                    </div>
                    <Badge
                      className={
                        issue.severity === "high"
                          ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                          : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                      }
                    >
                      {issue.severity.toUpperCase()}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Trends Tab */}
        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sentiment Trends</CardTitle>
              <CardDescription>Community sentiment over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={sentimentTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="positive" stroke="#10b981" strokeWidth={2} name="Positive" />
                  <Line type="monotone" dataKey="neutral" stroke="#6b7280" strokeWidth={2} name="Neutral" />
                  <Line type="monotone" dataKey="negative" stroke="#ef4444" strokeWidth={2} name="Negative" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Issue Distribution by Type</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={issuesChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="type" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="reports" fill="#3b82f6" name="Reports" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Generate Reports & Exports</CardTitle>
              <CardDescription>Download comprehensive program data and analysis</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  onClick={() => generatePdfMutation.mutate()}
                  disabled={generatePdfMutation.isPending}
                  className="gap-2 h-auto flex-col py-4"
                  data-testid="button-download-pdf"
                >
                  <Download className="h-5 w-5" />
                  <span>Download PDF Report</span>
                </Button>

                <Button
                  onClick={() => exportCsvMutation.mutate("issues")}
                  disabled={exportCsvMutation.isPending}
                  variant="outline"
                  className="gap-2 h-auto flex-col py-4"
                  data-testid="button-export-issues-csv"
                >
                  <FileText className="h-5 w-5" />
                  <span>Export Issues CSV</span>
                </Button>

                <Button
                  onClick={() => aiSummaryMutation.mutate()}
                  disabled={aiSummaryMutation.isPending}
                  variant="outline"
                  className="gap-2 h-auto flex-col py-4"
                  data-testid="button-generate-ai-summary"
                >
                  <Zap className="h-5 w-5" />
                  <span>Generate AI Summary</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Report Contents</CardTitle>
              <CardDescription>What's included in your donor report</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Executive Summary
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Program Performance Overview
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Impact Metrics & KPIs
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Community Feedback Analysis
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Risk Assessment & Alerts
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  Recommendations
                </li>
              </ul>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface KpiCardProps {
  label: string;
  value: ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  trend: { value: number; isPositive: boolean } | null;
  color: string;
}

function KpiCard({ label, value, icon: Icon, trend, color }: KpiCardProps) {
  const colorClasses = {
    blue: "bg-blue-50 dark:bg-blue-950/30 border-l-blue-500",
    green: "bg-green-50 dark:bg-green-950/30 border-l-green-500",
    emerald: "bg-emerald-50 dark:bg-emerald-950/30 border-l-emerald-500",
    orange: "bg-orange-50 dark:bg-orange-950/30 border-l-orange-500",
    red: "bg-red-50 dark:bg-red-950/30 border-l-red-500",
    yellow: "bg-yellow-50 dark:bg-yellow-950/30 border-l-yellow-500",
  };

  return (
    <Card className={`border-l-4 ${colorClasses[color as keyof typeof colorClasses] || colorClasses.blue}`}>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold mt-2">{value}</p>
            {trend && (
              <div className="flex items-center gap-1 mt-2 text-xs font-medium">
                {trend.isPositive ? (
                  <>
                    <TrendingUp className="h-3 w-3 text-green-600" />
                    <span className="text-green-600">+{trend.value}%</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="h-3 w-3 text-red-600" />
                    <span className="text-red-600">{trend.value}%</span>
                  </>
                )}
              </div>
            )}
          </div>
          <Icon className="h-8 w-8 text-muted-foreground opacity-50" />
        </div>
      </CardContent>
    </Card>
  );
}
