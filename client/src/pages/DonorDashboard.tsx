import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
} from "recharts";
import { AlertTriangle, Download, FileText, TrendingUp } from "lucide-react";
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

export default function DonorDashboard() {
  const { toast } = useToast();
  const [region, setRegion] = useState<string>("all");
  const [sector, setSector] = useState<string>("all");
  const [period, setPeriod] = useState("30days");

  // Fetch summary data
  const { data: summary = {} as DonorSummary, isLoading: summaryLoading } = useQuery<DonorSummary>({
    queryKey: ["/api/donor/summary", { region, sector }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (region && region !== "all") params.append("region", region);
      if (sector && sector !== "all") params.append("sector", sector);
      const response = await fetch(`/api/donor/summary?${params}`);
      if (!response.ok) throw new Error("Failed to fetch summary");
      return response.json();
    },
  });

  // Fetch issues
  const { data: issues = [] as DonorIssue[] } = useQuery<DonorIssue[]>({
    queryKey: ["/api/donor/issues", { region, sector }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (region && region !== "all") params.append("region", region);
      if (sector && sector !== "all") params.append("sector", sector);
      params.append("limit", "10");
      const response = await fetch(`/api/donor/issues?${params}`);
      if (!response.ok) throw new Error("Failed to fetch issues");
      return response.json();
    },
  });

  // Fetch indicators (outcomes)
  const { data: indicators = [] as Indicator[] } = useQuery<Indicator[]>({
    queryKey: ["/api/donor/outcomes", { sector }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (sector && sector !== "all") params.append("sector", sector);
      const response = await fetch(`/api/donor/outcomes?${params}`);
      if (!response.ok) throw new Error("Failed to fetch outcomes");
      return response.json();
    },
  });

  // Fetch sentiment trend
  const { data: sentimentTrend = [] } = useQuery({
    queryKey: ["/api/donor/sentiment-trend"],
    queryFn: async () => {
      const response = await fetch("/api/donor/sentiment-trend");
      if (!response.ok) throw new Error("Failed to fetch sentiment trend");
      return response.json();
    },
  });

  // Fetch alerts
  const { data: alerts = [] as Alert[] } = useQuery<Alert[]>({
    queryKey: ["/api/donor/alerts"],
    queryFn: async () => {
      const response = await fetch("/api/donor/alerts");
      if (!response.ok) throw new Error("Failed to fetch alerts");
      return response.json();
    },
  });

  // Report generation mutations
  const generatePdfMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/donor/report-pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ period }),
      });
      if (!response.ok) throw new Error("Failed to generate PDF");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `donor-report-${new Date().toISOString().split("T")[0]}.pdf`;
      a.click();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "PDF report downloaded" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to generate PDF", variant: "destructive" });
    },
  });

  const exportCsvMutation = useMutation({
    mutationFn: async (dataType: string) => {
      const response = await fetch("/api/donor/export-csv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataType, filters: { region, sector } }),
      });
      if (!response.ok) throw new Error("Failed to export CSV");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${dataType}-export-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "CSV exported" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to export CSV", variant: "destructive" });
    },
  });

  const generateAiSummaryMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/donor/ai-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ region, sector, period }),
      });
      if (!response.ok) throw new Error("Failed to generate summary");
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "AI summary generated" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to generate AI summary", variant: "destructive" });
    },
  });

  const getRiskColor = (level: string): string => {
    switch (level) {
      case "low":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "high":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100";
    }
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case "on-track":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100";
      case "at-risk":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100";
      case "off-track":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100";
    }
  };

  // Aggregate issues by type for chart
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
            <div key={i} className="h-32 bg-muted/30 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6" data-testid="page-donor-dashboard">
      {/* Header */}
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Donor Dashboard</h1>
          <p className="text-muted-foreground">Comprehensive reporting on donor-funded programs and community issues</p>
        </div>

        {/* Global Filters */}
        <div className="bg-muted/30 p-4 rounded-lg border space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="text-sm font-medium mb-1 block">Region</label>
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger data-testid="select-region">
                  <SelectValue placeholder="All regions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All regions</SelectItem>
                  <SelectItem value="Lagos">Lagos</SelectItem>
                  <SelectItem value="Kano">Kano</SelectItem>
                  <SelectItem value="Katsina">Katsina</SelectItem>
                  <SelectItem value="Oyo">Oyo</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Sector</label>
              <Select value={sector} onValueChange={setSector}>
                <SelectTrigger data-testid="select-sector">
                  <SelectValue placeholder="All sectors" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All sectors</SelectItem>
                  <SelectItem value="health">Health</SelectItem>
                  <SelectItem value="water">Water</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="agriculture">Agriculture</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Time Period</label>
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger data-testid="select-period">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30days">Last 30 days</SelectItem>
                  <SelectItem value="quarter">Last Quarter</SelectItem>
                  <SelectItem value="year">Last Year</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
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
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KpiCard label="Active Programs" value={summary.activePrograms} />
        <KpiCard label="People Reached" value={`${Math.round(summary.peopleReached / 1000)}K`} />
        <KpiCard label="Satisfaction" value={`${summary.satisfactionScore}%`} />
        <KpiCard label="Issue Volume" value={summary.issueVolume} />
        <KpiCard label="Resolved" value={`${summary.resolvedPercentage}%`} />
        <Card className={`${getRiskColor(summary.riskLevel)}`}>
          <CardContent className="pt-6 text-center">
            <div className="text-sm font-medium">Overall Risk</div>
            <div className="text-xl font-bold capitalize mt-1">{summary.riskLevel}</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="programs" className="w-full" data-testid="tabs-main">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="programs">Programs & Outcomes</TabsTrigger>
          <TabsTrigger value="issues">Issues</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        {/* Programs & Outcomes */}
        <TabsContent value="programs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Program Outcomes vs Targets (Logframe)</CardTitle>
              <CardDescription>Indicator tracking and program status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-2 font-semibold">Program</th>
                      <th className="text-left py-2 px-2 font-semibold">Indicator</th>
                      <th className="text-center py-2 px-2 font-semibold">Target</th>
                      <th className="text-center py-2 px-2 font-semibold">Actual</th>
                      <th className="text-center py-2 px-2 font-semibold">% of Target</th>
                      <th className="text-left py-2 px-2 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {indicators.map((ind, idx) => (
                      <tr key={idx} className="border-b hover:bg-muted/50">
                        <td className="py-3 px-2">{ind.program}</td>
                        <td className="py-3 px-2">{ind.name}</td>
                        <td className="py-3 px-2 text-center">{ind.target}</td>
                        <td className="py-3 px-2 text-center font-bold">{ind.actual}</td>
                        <td className="py-3 px-2 text-center">{ind.percentageOfTarget}%</td>
                        <td className="py-3 px-2">
                          <Badge className={getStatusColor(ind.status)}>{ind.status}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Issues */}
        <TabsContent value="issues" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top Issues Linked to Donor Programs</CardTitle>
              <CardDescription>Severity, reports, and resolution status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2 px-2 font-semibold">Issue Type</th>
                      <th className="text-left py-2 px-2 font-semibold">Program</th>
                      <th className="text-center py-2 px-2 font-semibold">Reports</th>
                      <th className="text-left py-2 px-2 font-semibold">Severity</th>
                      <th className="text-center py-2 px-2 font-semibold">% Resolved</th>
                    </tr>
                  </thead>
                  <tbody>
                    {issues.slice(0, 10).map((issue) => (
                      <tr key={issue.id} className="border-b hover:bg-muted/50" data-testid={`row-issue-${issue.id}`}>
                        <td className="py-3 px-2 capitalize">{issue.type}</td>
                        <td className="py-3 px-2">{issue.program}</td>
                        <td className="py-3 px-2 text-center font-bold">{issue.reports}</td>
                        <td className="py-3 px-2">
                          <Badge
                            variant={issue.severity === "critical" || issue.severity === "high" ? "destructive" : "secondary"}
                          >
                            {issue.severity}
                          </Badge>
                        </td>
                        <td className="py-3 px-2 text-center">{issue.resolvedPercentage}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Trends */}
        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sentiment Trends Over Time</CardTitle>
              <CardDescription>Community sentiment for donor-funded issues</CardDescription>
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

        {/* Reports */}
        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Report Generation & Exports</CardTitle>
              <CardDescription>Download reports and export data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button
                  onClick={() => generatePdfMutation.mutate()}
                  disabled={generatePdfMutation.isPending}
                  className="gap-2"
                  data-testid="button-download-pdf"
                >
                  <Download className="h-4 w-4" />
                  Download PDF Report
                </Button>

                <Button
                  onClick={() => exportCsvMutation.mutate("issues")}
                  disabled={exportCsvMutation.isPending}
                  variant="outline"
                  className="gap-2"
                  data-testid="button-export-issues-csv"
                >
                  <FileText className="h-4 w-4" />
                  Export Issues (CSV)
                </Button>

                <Button
                  onClick={() => exportCsvMutation.mutate("indicators")}
                  disabled={exportCsvMutation.isPending}
                  variant="outline"
                  className="gap-2"
                  data-testid="button-export-indicators-csv"
                >
                  <FileText className="h-4 w-4" />
                  Export Indicators (CSV)
                </Button>

                <Button
                  onClick={() => generateAiSummaryMutation.mutate()}
                  disabled={generateAiSummaryMutation.isPending}
                  variant="outline"
                  className="gap-2"
                  data-testid="button-generate-ai-summary"
                >
                  <TrendingUp className="h-4 w-4" />
                  Generate AI Summary
                </Button>
              </div>

              {generateAiSummaryMutation.data && (
                <div className="bg-muted/30 p-4 rounded-lg border space-y-3 text-sm mt-4">
                  <div>
                    <h4 className="font-semibold mb-2">AI Executive Summary</h4>
                    <p className="text-muted-foreground">{generateAiSummaryMutation.data.overview}</p>
                  </div>
                  {generateAiSummaryMutation.data.keyImprovements && (
                    <div>
                      <h5 className="font-semibold text-green-600 mb-1">Key Improvements</h5>
                      <ul className="list-disc list-inside space-y-1">
                        {generateAiSummaryMutation.data.keyImprovements.map((item: string, i: number) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {generateAiSummaryMutation.data.recommendedActions && (
                    <div>
                      <h5 className="font-semibold text-blue-600 mb-1">Recommended Actions</h5>
                      <ul className="list-disc list-inside space-y-1">
                        {generateAiSummaryMutation.data.recommendedActions.map((item: string, i: number) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Alerts Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              Active Alerts & Risks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {alerts.length === 0 ? (
                <p className="text-muted-foreground">No active alerts</p>
              ) : (
                alerts.map((alert, idx) => (
                  <div key={idx} className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-semibold text-sm">{alert.programName}</p>
                        <p className="text-xs text-muted-foreground mt-1">{alert.message}</p>
                      </div>
                      <Badge variant="destructive">{alert.level}</Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Right panel space for additional metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Active Programs</span>
              <span className="font-bold">{summary.activePrograms}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Issues</span>
              <span className="font-bold">{summary.issueVolume}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Resolution Rate</span>
              <span className="font-bold">{summary.resolvedPercentage}%</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function KpiCard({ label, value }: { label: string; value: ReactNode }) {
  return (
    <Card data-testid={`card-kpi-${label}`}>
      <CardContent className="pt-6 text-center">
        <div className="text-sm font-medium text-muted-foreground">{label}</div>
        <div className="text-2xl font-bold mt-2">{value}</div>
      </CardContent>
    </Card>
  );
}
