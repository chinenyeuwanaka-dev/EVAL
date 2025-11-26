import { useState, useCallback, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell,
} from "recharts";
import {
  AlertTriangle, TrendingUp, TrendingDown, Users, Target, CheckCircle, AlertCircle, Download, FileText, Zap, Activity, Briefcase, MapPin, Calendar
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// ============================================================================
// TYPES & INTERFACES
// ============================================================================
interface DonorSummary {
  activePrograms: number;
  peopleReached: number;
  satisfactionScore: number;
  issueVolume: number;
  resolvedPercentage: number;
  riskLevel: "low" | "medium" | "high";
  budgetUtilization: number;
  averageResponseTime: number;
}

interface DonorIssue {
  id: number;
  programId: number;
  program: string;
  type: string;
  description: string;
  region: string;
  severity: "low" | "medium" | "high" | "critical";
  resolved: boolean;
  reports: number;
  sentiment: string;
  resolvedPercentage: number;
  createdAt: string;
}

interface Indicator {
  programId: number;
  program: string;
  sector: string;
  name: string;
  target: number;
  actual: number;
  status: "on-track" | "at-risk" | "off-track";
  variance: number;
  percentageOfTarget: number;
  progress: number;
}

interface Alert {
  id: number;
  type: "sentiment" | "indicator" | "operational" | "financial";
  severity: "low" | "medium" | "high" | "critical";
  message: string;
  programId: number;
  programName: string;
  recommendedAction: string;
  createdAt: string;
}

interface TrendPoint {
  month: string;
  positive: number;
  neutral: number;
  negative: number;
}

// ============================================================================
// ENHANCED MOCK DATA
// ============================================================================
const DEFAULT_SUMMARY: DonorSummary = {
  activePrograms: 8,
  peopleReached: 127500,
  satisfactionScore: 78,
  issueVolume: 342,
  resolvedPercentage: 72,
  riskLevel: "medium",
  budgetUtilization: 68,
  averageResponseTime: 2.5,
};

const DEFAULT_ISSUES: DonorIssue[] = [
  {
    id: 1,
    programId: 1,
    program: "Health Initiative",
    type: "Supply Chain",
    description: "Medicine shortage in rural clinics affecting service delivery",
    region: "Lagos State",
    severity: "critical",
    resolved: false,
    reports: 45,
    sentiment: "negative",
    resolvedPercentage: 15,
    createdAt: "2025-01-20",
  },
  {
    id: 2,
    programId: 2,
    program: "Water Access Program",
    type: "Infrastructure",
    description: "Borehole maintenance required - 3 wells non-functional",
    region: "Kano State",
    severity: "high",
    resolved: false,
    reports: 78,
    sentiment: "negative",
    resolvedPercentage: 30,
    createdAt: "2025-01-18",
  },
  {
    id: 3,
    programId: 3,
    program: "Education Support",
    type: "Resource",
    description: "Textbook shortages in secondary schools",
    region: "Oyo State",
    severity: "medium",
    resolved: false,
    reports: 32,
    sentiment: "neutral",
    resolvedPercentage: 45,
    createdAt: "2025-01-15",
  },
  {
    id: 4,
    programId: 4,
    program: "Agriculture Initiative",
    type: "Training",
    description: "Limited access to modern farming techniques training",
    region: "Kaduna State",
    severity: "medium",
    resolved: true,
    reports: 28,
    sentiment: "neutral",
    resolvedPercentage: 65,
    createdAt: "2025-01-10",
  },
];

const DEFAULT_INDICATORS: Indicator[] = [
  {
    programId: 1,
    program: "Health Initiative",
    sector: "Health",
    name: "Patients Served",
    target: 15000,
    actual: 14400,
    status: "on-track",
    variance: -600,
    percentageOfTarget: 96,
    progress: 96,
  },
  {
    programId: 2,
    program: "Water Program",
    sector: "Water",
    name: "Wells Constructed",
    target: 50,
    actual: 32,
    status: "at-risk",
    variance: -18,
    percentageOfTarget: 64,
    progress: 64,
  },
  {
    programId: 3,
    program: "Education Support",
    sector: "Education",
    name: "Students Enrolled",
    target: 8000,
    actual: 7920,
    status: "on-track",
    variance: -80,
    percentageOfTarget: 99,
    progress: 99,
  },
  {
    programId: 4,
    program: "Agriculture Initiative",
    sector: "Agriculture",
    name: "Farmers Trained",
    target: 2000,
    actual: 1200,
    status: "off-track",
    variance: -800,
    percentageOfTarget: 60,
    progress: 60,
  },
  {
    programId: 5,
    program: "WASH Program",
    sector: "Water",
    name: "Household Sanitation Units",
    target: 5000,
    actual: 4750,
    status: "on-track",
    variance: -250,
    percentageOfTarget: 95,
    progress: 95,
  },
];

const DEFAULT_SENTIMENT_TREND: TrendPoint[] = [
  { month: "Aug", positive: 35, neutral: 28, negative: 37 },
  { month: "Sep", positive: 38, neutral: 26, negative: 36 },
  { month: "Oct", positive: 42, neutral: 24, negative: 34 },
  { month: "Nov", positive: 48, neutral: 22, negative: 30 },
  { month: "Dec", positive: 52, neutral: 20, negative: 28 },
  { month: "Jan", positive: 58, neutral: 18, negative: 24 },
];

const DEFAULT_ALERTS: Alert[] = [
  {
    id: 1,
    type: "sentiment",
    severity: "critical",
    message: "Rapidly rising negative sentiment in Health Initiative",
    programId: 1,
    programName: "Health Initiative",
    recommendedAction: "Conduct stakeholder meeting to address supply chain issues within 48 hours",
    createdAt: "2025-01-21T08:30:00",
  },
  {
    id: 2,
    type: "indicator",
    severity: "high",
    message: "Water Program: 2 critical indicators at-risk of missing targets",
    programId: 2,
    programName: "Water Access Program",
    recommendedAction: "Reallocate resources to infrastructure maintenance; consider timeline adjustment",
    createdAt: "2025-01-20T14:15:00",
  },
  {
    id: 3,
    type: "operational",
    severity: "medium",
    message: "Education Support: 25% budget variance detected",
    programId: 3,
    programName: "Education Support",
    recommendedAction: "Review expenditure patterns and update financial forecast",
    createdAt: "2025-01-19T10:45:00",
  },
  {
    id: 4,
    type: "financial",
    severity: "high",
    message: "Agriculture Initiative: Budget utilization 42% below projected pace",
    programId: 4,
    programName: "Agriculture Initiative",
    recommendedAction: "Expedite procurement process and accelerate training rollout",
    createdAt: "2025-01-17T16:20:00",
  },
];

// ============================================================================
// UTILITY FUNCTIONS FOR FORMATTING
// ============================================================================
function formatNumber(value: number): string {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return value.toLocaleString();
}

function getSeverityColor(severity: string): string {
  switch (severity) {
    case "critical": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 border-red-200";
    case "high": return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 border-orange-200";
    case "medium": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 border-yellow-200";
    case "low": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border-green-200";
    default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200 border-gray-200";
  }
}

function getStatusColor(status: string): string {
  switch (status) {
    case "on-track": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border-green-300";
    case "at-risk": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 border-yellow-300";
    case "off-track": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 border-red-300";
    default: return "bg-gray-100 text-gray-800";
  }
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export default function DonorDashboard() {
  const { toast } = useToast();
  const [region, setRegion] = useState<string>("all");
  const [sector, setSector] = useState<string>("all");
  const [status, setStatus] = useState<string>("all");
  const [filtersApplied, setFiltersApplied] = useState(false);

  // Data fetching
  const { data: summary = DEFAULT_SUMMARY, isLoading: summaryLoading } = useQuery<DonorSummary>({
    queryKey: ["/api/donor/summary", { region, sector }],
    queryFn: async () => {
      try {
        const params = new URLSearchParams();
        if (region !== "all") params.append("region", region);
        if (sector !== "all") params.append("sector", sector);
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
      try {
        const params = new URLSearchParams();
        if (region !== "all") params.append("region", region);
        if (sector !== "all") params.append("sector", sector);
        const response = await fetch(`/api/donor/issues?${params}&limit=20`);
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
      try {
        const params = new URLSearchParams();
        if (sector !== "all") params.append("sector", sector);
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
        if (!response.ok) throw new Error("Failed");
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
        if (!response.ok) throw new Error("Failed");
        return response.json();
      } catch {
        return DEFAULT_ALERTS;
      }
    },
  });

  // Report generation mutations
  const generatePdfMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/donor/report-pdf", { method: "POST" });
      if (!response.ok) throw new Error("Failed");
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
      if (!response.ok) throw new Error("Failed");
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
      if (!response.ok) throw new Error("Failed");
      return response.json();
    },
    onSuccess: (data) => {
      toast({ title: "AI Summary", description: data.overview });
    },
    onError: () => toast({ title: "Failed to generate AI summary", variant: "destructive" }),
  });

  // Filter handlers
  const handleResetFilters = useCallback(() => {
    setRegion("all");
    setSector("all");
    setStatus("all");
    setFiltersApplied(false);
  }, []);

  const handleApplyFilters = useCallback(() => {
    setFiltersApplied(true);
  }, []);

  // Aggregate issues by type
  const issuesByType = useMemo(() => {
    return issues.reduce((acc: Record<string, number>, issue) => {
      acc[issue.type] = (acc[issue.type] || 0) + issue.reports;
      return acc;
    }, {});
  }, [issues]);

  const issuesChartData = useMemo(() => {
    return Object.entries(issuesByType).map(([type, reports]) => ({
      name: type,
      value: reports,
    }));
  }, [issuesByType]);

  const topAlerts = useMemo(() => {
    return alerts.slice(0, 4);
  }, [alerts]);

  const criticalIssues = useMemo(() => {
    return issues.filter(i => i.severity === "critical" || i.severity === "high").slice(0, 3);
  }, [issues]);

  if (summaryLoading) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <div className="h-12 bg-muted/30 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-muted/30 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6" data-testid="page-donor-dashboard">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-4xl font-bold tracking-tight">Donor Dashboard</h1>
        <p className="text-muted-foreground">Monitor program performance, community feedback, and impact outcomes across all funded initiatives</p>
      </div>

      {/* Advanced Filters */}
      <Card className="border-l-4 border-l-blue-500 bg-gradient-to-r from-blue-50/50 to-transparent dark:from-blue-950/30 dark:to-transparent">
        <CardHeader>
          <CardTitle className="text-lg">Filter & Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Region</label>
              <Select value={region} onValueChange={setRegion}>
                <SelectTrigger data-testid="select-region">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Regions</SelectItem>
                  <SelectItem value="Lagos">Lagos State</SelectItem>
                  <SelectItem value="Kano">Kano State</SelectItem>
                  <SelectItem value="Katsina">Katsina State</SelectItem>
                  <SelectItem value="Kaduna">Kaduna State</SelectItem>
                  <SelectItem value="Oyo">Oyo State</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Sector</label>
              <Select value={sector} onValueChange={setSector}>
                <SelectTrigger data-testid="select-sector">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sectors</SelectItem>
                  <SelectItem value="health">Health</SelectItem>
                  <SelectItem value="water">Water & Sanitation</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                  <SelectItem value="agriculture">Agriculture</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger data-testid="select-status">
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

            <div className="flex items-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleApplyFilters}
                data-testid="button-apply-filters"
                className="flex-1"
              >
                Apply
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetFilters}
                data-testid="button-reset-filters"
                className="flex-1"
              >
                Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Active Programs"
          value={formatNumber(summary.activePrograms)}
          subtext="Programs funded"
          icon={Briefcase}
          trend={{ value: 12, isPositive: true }}
          color="blue"
          data-testid="kpi-active-programs"
        />
        <KpiCard
          label="People Reached"
          value={formatNumber(summary.peopleReached)}
          subtext="Direct beneficiaries"
          icon={Users}
          trend={{ value: 8, isPositive: true }}
          color="green"
          data-testid="kpi-people-reached"
        />
        <KpiCard
          label="Satisfaction Score"
          value={`${summary.satisfactionScore || 0}%`}
          subtext="Community feedback"
          icon={CheckCircle}
          trend={{ value: 5, isPositive: true }}
          color="emerald"
          data-testid="kpi-satisfaction"
        />
        <KpiCard
          label="Overall Risk Level"
          value={summary.riskLevel.toUpperCase()}
          subtext={`${summary.budgetUtilization}% budget used`}
          icon={AlertTriangle}
          trend={null}
          color={summary.riskLevel === "high" ? "red" : summary.riskLevel === "medium" ? "yellow" : "green"}
          data-testid="kpi-risk-level"
        />
      </div>

      {/* Secondary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <MetricCard
          label="Issues Resolved"
          value={`${summary.resolvedPercentage}%`}
          icon={CheckCircle}
          trend={{ value: 7, isPositive: true }}
          color="text-green-600"
        />
        <MetricCard
          label="Open Issues"
          value={formatNumber(summary.issueVolume)}
          icon={AlertCircle}
          trend={{ value: 3, isPositive: false }}
          color="text-orange-600"
        />
        <MetricCard
          label="Avg Response Time"
          value={`${summary.averageResponseTime} days`}
          icon={Calendar}
          trend={{ value: 2, isPositive: true }}
          color="text-blue-600"
        />
      </div>

      {/* Alerts & Risks Section */}
      {topAlerts.length > 0 && (
        <Card className="border-l-4 border-l-red-500 bg-red-50/50 dark:bg-red-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-900 dark:text-red-300">
              <AlertTriangle className="w-5 h-5" />
              Active Alerts & Risks
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {topAlerts.map((alert) => (
              <div
                key={alert.id}
                className="p-4 bg-white dark:bg-slate-900 rounded-lg border-l-4"
                style={{
                  borderLeftColor: alert.severity === "critical" ? "#dc2626" : alert.severity === "high" ? "#f97316" : "#eab308",
                }}
                data-testid={`alert-item-${alert.id}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-sm">{alert.programName}</p>
                    <p className="text-sm text-muted-foreground mt-1">{alert.message}</p>
                  </div>
                  <Badge className={getSeverityColor(alert.severity)}>
                    {alert.severity.toUpperCase()}
                  </Badge>
                </div>
                <div className="flex items-start gap-2 mt-3 p-3 bg-blue-50 dark:bg-blue-950/30 rounded">
                  <Zap className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-900 dark:text-blue-200">{alert.recommendedAction}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Main Tabs */}
      <Tabs defaultValue="programs" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="programs">Programs & Outcomes</TabsTrigger>
          <TabsTrigger value="issues">Issues & Feedback</TabsTrigger>
          <TabsTrigger value="trends">Trends & Analytics</TabsTrigger>
          <TabsTrigger value="reports">Reports & Export</TabsTrigger>
        </TabsList>

        {/* Programs Tab */}
        <TabsContent value="programs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Program Performance Logframe
              </CardTitle>
              <CardDescription>Track actual progress vs planned targets across all programs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-muted bg-muted/50">
                      <th className="text-left py-3 px-4 font-semibold">Program</th>
                      <th className="text-left py-3 px-4 font-semibold">Sector</th>
                      <th className="text-left py-3 px-4 font-semibold">Indicator</th>
                      <th className="text-right py-3 px-4 font-semibold">Target</th>
                      <th className="text-right py-3 px-4 font-semibold">Actual</th>
                      <th className="text-center py-3 px-4 font-semibold">Progress</th>
                      <th className="text-center py-3 px-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {indicators.map((indicator, idx) => (
                      <tr key={idx} className={idx % 2 === 0 ? "bg-white dark:bg-transparent" : "bg-muted/30 dark:bg-muted/10"}>
                        <td className="py-4 px-4 font-medium">{indicator.program}</td>
                        <td className="py-4 px-4">
                          <Badge variant="outline">{indicator.sector}</Badge>
                        </td>
                        <td className="py-4 px-4">{indicator.name}</td>
                        <td className="text-right py-4 px-4 font-medium">{formatNumber(indicator.target)}</td>
                        <td className="text-right py-4 px-4 font-medium">{formatNumber(indicator.actual)}</td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <Progress value={indicator.progress} className="w-20" />
                            <span className="text-xs font-semibold">{indicator.progress}%</span>
                          </div>
                        </td>
                        <td className="text-center py-4 px-4">
                          <Badge className={getStatusColor(indicator.status)}>
                            {indicator.status === "on-track" ? "On Track" : indicator.status === "at-risk" ? "At Risk" : "Off Track"}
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
          {criticalIssues.length > 0 && (
            <Card className="border-l-4 border-l-orange-500 bg-orange-50/50 dark:bg-orange-950/20">
              <CardHeader>
                <CardTitle className="text-orange-900 dark:text-orange-300">
                  Critical & High-Priority Issues
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {criticalIssues.map((issue) => (
                  <div key={issue.id} className="p-4 bg-white dark:bg-slate-900 rounded-lg border-l-4 border-l-orange-400">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold">{issue.program}</p>
                        <p className="text-sm text-muted-foreground mt-1">{issue.description}</p>
                      </div>
                      <Badge className={getSeverityColor(issue.severity)}>
                        {issue.severity.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {issue.region}
                      </span>
                      <span>{issue.reports} reports</span>
                      <span>Resolution: {issue.resolvedPercentage}%</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>All Community Issues</CardTitle>
              <CardDescription>Total issues: {issues.length} | Resolved: {summary.resolvedPercentage}%</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {issues.map((issue) => (
                  <div
                    key={issue.id}
                    className="p-3 border rounded-lg hover-elevate transition-all"
                    data-testid={`issue-item-${issue.id}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{issue.program}</p>
                        <p className="text-xs text-muted-foreground mt-1">{issue.description}</p>
                        <div className="flex gap-2 mt-2">
                          <Badge variant="secondary" className="text-xs">{issue.type}</Badge>
                          <Badge variant="secondary" className="text-xs">{issue.reports} reports</Badge>
                        </div>
                      </div>
                      <Badge className={getSeverityColor(issue.severity)} className="text-xs">
                        {issue.severity.toUpperCase()}
                      </Badge>
                    </div>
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
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Community Sentiment Trend
              </CardTitle>
              <CardDescription>Positive, neutral, and negative sentiment evolution over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <AreaChart data={sentimentTrend}>
                  <defs>
                    <linearGradient id="colorPositive" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorNeutral" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6b7280" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6b7280" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorNegative" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb" }}
                    labelStyle={{ color: "#000" }}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="positive"
                    stroke="#10b981"
                    fillOpacity={1}
                    fill="url(#colorPositive)"
                    name="Positive"
                  />
                  <Area
                    type="monotone"
                    dataKey="neutral"
                    stroke="#6b7280"
                    fillOpacity={1}
                    fill="url(#colorNeutral)"
                    name="Neutral"
                  />
                  <Area
                    type="monotone"
                    dataKey="negative"
                    stroke="#ef4444"
                    fillOpacity={1}
                    fill="url(#colorNegative)"
                    name="Negative"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Issue Types Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={issuesChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" name="Reports" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="w-5 h-5" />
                Generate & Export Reports
              </CardTitle>
              <CardDescription>Download comprehensive program analysis and data exports</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button
                  onClick={() => generatePdfMutation.mutate()}
                  disabled={generatePdfMutation.isPending}
                  className="h-auto flex-col gap-2 py-6"
                  data-testid="button-download-pdf"
                >
                  <Download className="h-6 w-6" />
                  <span>Download PDF Report</span>
                  {generatePdfMutation.isPending && <span className="text-xs">Generating...</span>}
                </Button>

                <Button
                  onClick={() => exportCsvMutation.mutate("outcomes")}
                  disabled={exportCsvMutation.isPending}
                  variant="outline"
                  className="h-auto flex-col gap-2 py-6"
                  data-testid="button-export-outcomes-csv"
                >
                  <FileText className="h-6 w-6" />
                  <span>Export Outcomes CSV</span>
                  {exportCsvMutation.isPending && <span className="text-xs">Exporting...</span>}
                </Button>

                <Button
                  onClick={() => aiSummaryMutation.mutate()}
                  disabled={aiSummaryMutation.isPending}
                  variant="outline"
                  className="h-auto flex-col gap-2 py-6"
                  data-testid="button-generate-ai-summary"
                >
                  <Zap className="h-6 w-6" />
                  <span>AI Summary</span>
                  {aiSummaryMutation.isPending && <span className="text-xs">Analyzing...</span>}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Report Contents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  "Executive Summary with key findings",
                  "Program Performance Overview by sector",
                  "Impact Metrics & KPI Analysis",
                  "Community Feedback Analysis & Sentiment",
                  "Risk Assessment & Recommended Actions",
                  "Financial Performance & Budget Utilization",
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                    <span className="text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ============================================================================
// COMPONENT: Enhanced KPI Card
// ============================================================================
interface KpiCardProps {
  label: string;
  value: string;
  subtext?: string;
  icon: React.ComponentType<{ className?: string }>;
  trend: { value: number; isPositive: boolean } | null;
  color: string;
}

function KpiCard({ label, value, subtext, icon: Icon, trend, color }: KpiCardProps) {
  const colorClasses: Record<string, string> = {
    blue: "bg-blue-50 dark:bg-blue-950/30 border-l-blue-500",
    green: "bg-green-50 dark:bg-green-950/30 border-l-green-500",
    emerald: "bg-emerald-50 dark:bg-emerald-950/30 border-l-emerald-500",
    orange: "bg-orange-50 dark:bg-orange-950/30 border-l-orange-500",
    red: "bg-red-50 dark:bg-red-950/30 border-l-red-500",
    yellow: "bg-yellow-50 dark:bg-yellow-950/30 border-l-yellow-500",
  };

  return (
    <Card className={`border-l-4 ${colorClasses[color] || colorClasses.blue}`}>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</p>
            <p className="text-3xl font-bold mt-2">{value}</p>
            {subtext && <p className="text-xs text-muted-foreground mt-1">{subtext}</p>}
            {trend && (
              <div className="flex items-center gap-1.5 mt-3">
                {trend.isPositive ? (
                  <>
                    <TrendingUp className="h-4 w-4 text-green-600" />
                    <span className="text-xs font-semibold text-green-600">+{trend.value}%</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="h-4 w-4 text-red-600" />
                    <span className="text-xs font-semibold text-red-600">{trend.value}%</span>
                  </>
                )}
              </div>
            )}
          </div>
          <Icon className="h-8 w-8 text-muted-foreground opacity-40 flex-shrink-0" />
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// COMPONENT: Metric Card
// ============================================================================
interface MetricCardProps {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  trend?: { value: number; isPositive: boolean };
  color: string;
}

function MetricCard({ label, value, icon: Icon, trend, color }: MetricCardProps) {
  return (
    <Card className="border-l-4 border-l-muted">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold mt-2">{value}</p>
            {trend && (
              <div className="flex items-center gap-1 mt-2">
                {trend.isPositive ? (
                  <>
                    <TrendingUp className="h-3 w-3 text-green-600" />
                    <span className="text-xs text-green-600">+{trend.value}%</span>
                  </>
                ) : (
                  <>
                    <TrendingDown className="h-3 w-3 text-red-600" />
                    <span className="text-xs text-red-600">{trend.value}%</span>
                  </>
                )}
              </div>
            )}
          </div>
          <Icon className={`h-6 w-6 opacity-60 ${color}`} />
        </div>
      </CardContent>
    </Card>
  );
}
