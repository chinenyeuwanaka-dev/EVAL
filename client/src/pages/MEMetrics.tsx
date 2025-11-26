import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { BarChart, TrendingUp, Clock, CheckCircle, Star, Users, Filter, Heart, MessageCircle, Upload, Download, FileText, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { MEIndicators, EvaluationDocument } from "@shared/schema";
import { getSectorConfig, getSectorBadgeClasses } from "@/lib/sectorColors";
import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import communityImage from '@assets/stock_images/diverse_community_me_8b84bacc.jpg';
import dashboardImage from '@assets/stock_images/data_dashboard_analy_33a75f66.jpg';
import feedbackImage from '@assets/stock_images/community_feedback_s_b3d02d74.jpg';

interface MetricCardProps {
  title: string;
  code: string;
  value: string;
  unit: string;
  description: string;
  explanation: string;
  icon: React.ElementType;
  color: string;
}

function MetricCard({ title, code, value, unit, description, explanation, icon: Icon, color }: MetricCardProps) {
  return (
    <Card data-testid={`card-metric-${code}`} className="hover-elevate">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">{title}</CardTitle>
              <CardDescription className="text-xs font-mono">{code}</CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="font-mono text-xs">{unit}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="text-4xl font-bold" data-testid={`text-value-${code}`}>{value}</div>
          <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
          <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50 border border-muted">
            <Heart className="h-4 w-4 mt-0.5 text-primary flex-shrink-0" />
            <p className="text-xs leading-relaxed">{explanation}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function MEMetrics() {
  const { toast } = useToast();
  const [selectedRegion, setSelectedRegion] = useState<string>("all");
  const [selectedGender, setSelectedGender] = useState<string>("all");
  const [selectedChannel, setSelectedChannel] = useState<string>("all");
  const [selectedSector, setSelectedSector] = useState<string>("all");
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [showImages] = useState(true);
  const [uploadForm, setUploadForm] = useState({
    title: "",
    documentType: "policy",
    sector: "health",
    description: "",
    fileName: "",
    uploadedBy: "",
    fileUrl: "",
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const buildQueryString = () => {
    const params = new URLSearchParams();
    if (selectedRegion && selectedRegion !== "all") params.append("region", selectedRegion);
    if (selectedGender && selectedGender !== "all") params.append("gender", selectedGender);
    if (selectedChannel && selectedChannel !== "all") params.append("channel", selectedChannel);
    return params.toString() ? `?${params.toString()}` : "";
  };

  const { data: indicators, isLoading } = useQuery<MEIndicators>({
    queryKey: ['/api/indicators', selectedRegion, selectedGender, selectedChannel],
    queryFn: async () => {
      const response = await fetch(`/api/indicators${buildQueryString()}`);
      if (!response.ok) throw new Error('Failed to fetch indicators');
      return response.json();
    },
  });

  const { data: evaluationDocs = [] } = useQuery<EvaluationDocument[]>({
    queryKey: ['/api/evaluation-documents'],
  });

  const uploadMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('POST', '/api/evaluation-documents', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/evaluation-documents'] });
      toast({
        title: "Success",
        description: "Document uploaded successfully",
      });
      setUploadDialogOpen(false);
      setUploadForm({ title: "", documentType: "policy", sector: "health", description: "", fileName: "", uploadedBy: "", fileUrl: "" });
      setSelectedFile(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to upload document",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest('DELETE', `/api/evaluation-documents/${id}`, null);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/evaluation-documents'] });
      toast({
        title: "Success",
        description: "Document deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete document",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setUploadForm({ 
        ...uploadForm, 
        fileName: file.name,
        fileUrl: `uploads/${file.name}`, // Simulated file path
      });
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.title || !uploadForm.uploadedBy || !selectedFile) {
      toast({
        title: "Error",
        description: "Please fill in all required fields and select a file",
        variant: "destructive",
      });
      return;
    }
    
    // In a production system, you would upload the file to object storage here
    // For now, we'll simulate this by storing metadata
    const documentData = {
      ...uploadForm,
      fileName: selectedFile.name,
      fileSize: selectedFile.size,
      fileUrl: `uploads/${selectedFile.name}`, // Simulated storage path
    };
    
    uploadMutation.mutate(documentData);
  };

  const handleDownloadReport = () => {
    const reportData = {
      generatedAt: new Date().toISOString(),
      filters: { region: selectedRegion, gender: selectedGender, channel: selectedChannel },
      metrics: indicators,
    };
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `evaluation-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({
      title: "Success",
      description: "Evaluation report downloaded successfully",
    });
  };

  const clearFilters = () => {
    setSelectedRegion("all");
    setSelectedGender("all");
    setSelectedChannel("all");
  };

  const hasActiveFilters = (selectedRegion && selectedRegion !== "all") || 
                           (selectedGender && selectedGender !== "all") || 
                           (selectedChannel && selectedChannel !== "all");

  if (isLoading) {
    return (
      <div className="space-y-6" data-testid="page-me-metrics">
        <div className="relative h-64 bg-muted/30 rounded-lg animate-pulse" />
        <div className="px-6 space-y-6">
          {[...Array(5)].map((_, idx) => (
            <div key={idx} className="h-48 bg-muted/30 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!indicators) {
    return (
      <div className="p-6" data-testid="page-me-metrics">
        <h1 className="text-4xl font-semibold">Your Voice Matters</h1>
        <p className="text-muted-foreground mt-2">Unable to load impact metrics</p>
      </div>
    );
  }

  // Hero section with images
  const heroContent = (
    <div className="space-y-6 mb-8" data-testid="section-me-hero">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        <Card className="overflow-hidden hover-elevate">
          <div className="h-48 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 relative">
            <img 
              src={communityImage} 
              alt="Community engagement" 
              className="w-full h-full object-cover"
            />
          </div>
          <CardContent className="p-4">
            <h3 className="font-semibold text-lg mb-2">Community Voices</h3>
            <p className="text-sm text-muted-foreground">Listen and understand what matters most to your community</p>
          </CardContent>
        </Card>

        <Card className="overflow-hidden hover-elevate">
          <div className="h-48 bg-gradient-to-br from-green-500/20 to-emerald-500/20 relative">
            <img 
              src={dashboardImage} 
              alt="Analytics dashboard" 
              className="w-full h-full object-cover"
            />
          </div>
          <CardContent className="p-4">
            <h3 className="font-semibold text-lg mb-2">Real-Time Analytics</h3>
            <p className="text-sm text-muted-foreground">Track engagement and measure impact with live dashboards</p>
          </CardContent>
        </Card>

        <Card className="overflow-hidden hover-elevate">
          <div className="h-48 bg-gradient-to-br from-purple-500/20 to-pink-500/20 relative">
            <img 
              src={feedbackImage} 
              alt="Community feedback" 
              className="w-full h-full object-cover"
            />
          </div>
          <CardContent className="p-4">
            <h3 className="font-semibold text-lg mb-2">Actionable Insights</h3>
            <p className="text-sm text-muted-foreground">Convert feedback into data-driven decisions for change</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
        <CardContent className="p-6 sm:p-8">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">Your Voice Matters</h2>
          <p className="text-muted-foreground mb-4">
            Monitoring & Evaluation metrics help us understand the impact of your participation and ensure we're serving your community effectively. 
            Track how community voices are being heard and transformed into real action.
          </p>
        </CardContent>
      </Card>
    </div>
  );

  const metricsData = [
    {
      title: "Community Voices Heard",
      code: indicators.feedbackVolume.code,
      value: String(indicators.feedbackVolume.value),
      unit: "voices",
      description: "Every message counts! This shows how many people like you have shared their thoughts with us.",
      explanation: "Your feedback helps us understand what matters most to your community. The more voices we hear, the better we can serve you.",
      icon: Users,
      color: "bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
    },
    {
      title: "Action-Ready Feedback",
      code: indicators.actionableRate.code,
      value: `${String(indicators.actionableRate.value)}%`,
      unit: "percentage",
      description: "This shows what portion of feedback helps us take concrete action to improve our community.",
      explanation: "When you share requests, concerns, or suggestions, we can turn your ideas into real changes that benefit everyone.",
      icon: TrendingUp,
      color: "bg-green-500/10 text-green-600 dark:bg-green-500/20 dark:text-green-400",
    },
    {
      title: "Response Time",
      code: indicators.avgResponseTime.code,
      value: String(indicators.avgResponseTime.value) === "0" ? "Coming soon" : `${parseFloat(String(indicators.avgResponseTime.value)).toFixed(0)} minutes`,
      unit: "response time",
      description: "We're committed to acknowledging your feedback quickly so you know we're listening.",
      explanation: "Faster responses mean we're actively monitoring and valuing your input. We're working every day to be more responsive to your needs.",
      icon: Clock,
      color: "bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
    },
    {
      title: "Promises Kept",
      code: indicators.slaComplianceRate.code,
      value: `${String(indicators.slaComplianceRate.value)}%`,
      unit: "on-time rate",
      description: "This measures how well we follow through on our commitment to address issues within our promised timeframe.",
      explanation: "When we say we'll help, we mean it. This shows how often we meet our deadlines to resolve community concerns.",
      icon: CheckCircle,
      color: "bg-purple-500/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400",
    },
    {
      title: "Community Satisfaction",
      code: indicators.qualityScore.code,
      value: String(indicators.qualityScore.value) === "0" ? "Building trust" : `${String(indicators.qualityScore.value)}/100`,
      unit: "satisfaction",
      description: "Your ratings help us know if we're truly making a positive difference in your life.",
      explanation: "After we resolve an issue, we ask how we did. Higher scores mean happier community members and better service for everyone.",
      icon: Star,
      color: "bg-pink-500/10 text-pink-600 dark:bg-pink-500/20 dark:text-pink-400",
    },
  ];

  const overviewChartData = [
    { name: "Voices", value: parseFloat(String(indicators.feedbackVolume.value)) },
    { name: "Action-Ready %", value: parseFloat(String(indicators.actionableRate.value)) },
    { name: "Satisfaction", value: parseFloat(String(indicators.qualityScore.value || "0")) },
    { name: "Promises Kept %", value: parseFloat(String(indicators.slaComplianceRate.value)) },
  ];

  return (
    <div className="space-y-0" data-testid="page-me-metrics">
      <div className="relative h-80 overflow-hidden">
        <img 
          src={communityImage} 
          alt="Community members engaged in civic participation" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/40" />
        <div className="absolute inset-0 flex items-center px-6 md:px-12">
          <div className="max-w-3xl space-y-4">
            <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight">
              Your Voice Creates Real Impact
            </h1>
            <p className="text-xl text-white/90 leading-relaxed">
              See how community feedback transforms into meaningful action and positive change
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30">
                <MessageCircle className="h-3 w-3 mr-1" />
                Real-Time Metrics
              </Badge>
              <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30">
                <BarChart className="h-3 w-3 mr-1" />
                Community Impact
              </Badge>
              <Button
                onClick={handleDownloadReport}
                variant="default"
                size="sm"
                className="bg-white/90 text-black hover:bg-white border-white backdrop-blur-sm"
                data-testid="button-download-report"
              >
                <Download className="h-4 w-4 mr-2" />
                Download Report
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 md:p-8 space-y-8">
        <Card className="bg-gradient-to-br from-blue-500/5 to-purple-500/5 border-2 border-primary/20">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary/10">
                <MessageCircle className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-xl">How to Use This Dashboard</CardTitle>
                <CardDescription>Follow these simple steps to understand community impact</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                    1
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-1">View Overall Impact</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Scroll down to see the 5 colorful metric cards showing how we're serving your community
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-sm">
                    2
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-1">Filter By Your Area</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Use the dropdowns below to see metrics specific to your neighborhood or demographic group
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-sm">
                    3
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-1">Read Each Metric</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Each card has a heart icon box explaining what the number means for you
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold text-sm">
                    4
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-1">Check the Visual Chart</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      See a quick visual summary in the bar chart showing key performance areas
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-pink-600 text-white flex items-center justify-center font-bold text-sm">
                    5
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm mb-1">Share Your Thoughts</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Have ideas on how we can improve? Use the Feedback page to let us know!
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-primary/10 border border-primary/20 mt-4">
                  <p className="text-xs font-medium text-center">
                    💡 Tip: Bookmark this page to track our progress over time
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Filter className="h-5 w-5 text-primary" />
                <CardTitle>Explore By Community</CardTitle>
              </div>
              {hasActiveFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  data-testid="button-clear-filters"
                >
                  Show All
                </Button>
              )}
            </div>
            <CardDescription>
              Filter to see how we're doing in your specific neighborhood or demographic group
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Your Neighborhood</label>
                <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                  <SelectTrigger data-testid="select-region">
                    <SelectValue placeholder="All Areas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Neighborhoods</SelectItem>
                    <SelectItem value="Downtown">Downtown</SelectItem>
                    <SelectItem value="Uptown">Uptown</SelectItem>
                    <SelectItem value="Midtown">Midtown</SelectItem>
                    <SelectItem value="Suburbs">Suburbs</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Demographics</label>
                <Select value={selectedGender} onValueChange={setSelectedGender}>
                  <SelectTrigger data-testid="select-gender">
                    <SelectValue placeholder="Everyone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Everyone</SelectItem>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="non-binary">Non-Binary</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">How You Reached Us</label>
                <Select value={selectedChannel} onValueChange={setSelectedChannel}>
                  <SelectTrigger data-testid="select-channel">
                    <SelectValue placeholder="All Methods" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Contact Methods</SelectItem>
                    <SelectItem value="web_form">Website</SelectItem>
                    <SelectItem value="sms">Text Message</SelectItem>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                    <SelectItem value="social_media">Social Media</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-primary/30">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                <div>
                  <CardTitle>Evaluation Documents</CardTitle>
                  <CardDescription>Upload policies, legislation, and programs for evaluation</CardDescription>
                </div>
              </div>
              <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-upload-document">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Document
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[550px]">
                  <DialogHeader>
                    <DialogTitle>Upload Evaluation Document</DialogTitle>
                    <DialogDescription>
                      Upload policy documents, legislation, or program files for evaluation and impact assessment
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleUploadSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="title">Document Title *</Label>
                      <Input
                        id="title"
                        value={uploadForm.title}
                        onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                        placeholder="e.g., Community Safety Policy 2024"
                        required
                        data-testid="input-doc-title"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="documentType">Document Type *</Label>
                      <Select
                        value={uploadForm.documentType}
                        onValueChange={(value) => setUploadForm({ ...uploadForm, documentType: value })}
                      >
                        <SelectTrigger id="documentType" data-testid="select-doc-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="policy">Policy</SelectItem>
                          <SelectItem value="legislation">Legislation</SelectItem>
                          <SelectItem value="program">Program</SelectItem>
                          <SelectItem value="report">Report</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sector">Sector *</Label>
                      <Select
                        value={uploadForm.sector}
                        onValueChange={(value) => setUploadForm({ ...uploadForm, sector: value })}
                      >
                        <SelectTrigger id="sector" data-testid="select-doc-sector">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="health">Health</SelectItem>
                          <SelectItem value="food_security">Food Security</SelectItem>
                          <SelectItem value="agriculture">Agriculture</SelectItem>
                          <SelectItem value="education">Education</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="file">Select File *</Label>
                      <Input
                        id="file"
                        type="file"
                        onChange={handleFileSelect}
                        accept=".pdf,.doc,.docx,.txt"
                        required
                        data-testid="input-file"
                        className="cursor-pointer"
                      />
                      {selectedFile && (
                        <p className="text-xs text-muted-foreground">
                          Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
                        </p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="uploadedBy">Uploaded By *</Label>
                      <Input
                        id="uploadedBy"
                        value={uploadForm.uploadedBy}
                        onChange={(e) => setUploadForm({ ...uploadForm, uploadedBy: e.target.value })}
                        placeholder="Your name"
                        required
                        data-testid="input-uploaded-by"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Description (Optional)</Label>
                      <Textarea
                        id="description"
                        value={uploadForm.description}
                        onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                        placeholder="Brief description of the document..."
                        rows={3}
                        data-testid="textarea-description"
                      />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setUploadDialogOpen(false)}
                        data-testid="button-cancel-upload"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={uploadMutation.isPending}
                        data-testid="button-submit-upload"
                      >
                        {uploadMutation.isPending ? "Uploading..." : "Upload"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {evaluationDocs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p className="text-sm">No documents uploaded yet</p>
                <p className="text-xs mt-1">Upload your first policy, legislation, or program document</p>
              </div>
            ) : (
              <div className="space-y-3">
                {evaluationDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover-elevate"
                    data-testid={`doc-item-${doc.id}`}
                  >
                    <div className="flex items-center gap-3 flex-1">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm truncate">{doc.title}</h4>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <Badge variant="outline" className="text-xs">{doc.documentType}</Badge>
                          <Badge 
                            variant="outline" 
                            className={`text-xs border ${getSectorBadgeClasses(doc.sector || "health")}`}
                          >
                            {getSectorConfig(doc.sector || "health").label}
                          </Badge>
                          <span className="text-xs text-muted-foreground">{doc.fileName}</span>
                        </div>
                        {doc.description && (
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{doc.description}</p>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(doc.id)}
                      disabled={deleteMutation.isPending}
                      data-testid={`button-delete-doc-${doc.id}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div>
          <div className="flex items-center gap-2 mb-6">
            <Heart className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-semibold">How We're Doing</h2>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {metricsData.map((metric) => (
              <MetricCard key={metric.code} {...metric} />
            ))}
          </div>
        </div>

        <Separator className="my-8" />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart className="h-5 w-5" />
                Impact at a Glance
              </CardTitle>
              <CardDescription>Visual summary of our community metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsBarChart data={overviewChartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="name" 
                    className="text-xs"
                    tick={{ fill: 'currentColor' }}
                  />
                  <YAxis 
                    className="text-xs"
                    tick={{ fill: 'currentColor' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Bar 
                    dataKey="value" 
                    fill="hsl(var(--primary))" 
                    radius={[8, 8, 0, 0]}
                  />
                </RechartsBarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>What This Means For You</CardTitle>
              <CardDescription>Understanding these numbers</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg overflow-hidden">
                <img 
                  src={dashboardImage} 
                  alt="Data visualization showing community metrics" 
                  className="w-full h-32 object-cover"
                />
              </div>
              <p className="text-sm leading-relaxed">
                Every number on this page represents real people in your community and the positive changes we're making together. 
                When you see these metrics improve, it means we're getting better at listening, responding, and serving you.
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
          <CardContent className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div className="space-y-4">
                <h3 className="text-2xl font-semibold">Your Feedback Matters</h3>
                <p className="text-sm leading-relaxed">
                  These metrics aren't just numbers - they represent real conversations, solved problems, and strengthened trust 
                  between our organization and community members like you.
                </p>
                <p className="text-sm leading-relaxed">
                  Every time you share feedback, request help, or suggest improvements, you're helping us build a better, 
                  more responsive community for everyone.
                </p>
                <div className="flex items-center gap-2 pt-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="text-sm font-medium">Together, we're making progress</span>
                </div>
              </div>
              <div className="rounded-lg overflow-hidden shadow-lg">
                <img 
                  src={feedbackImage} 
                  alt="Community members providing feedback" 
                  className="w-full h-64 object-cover"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>How to Read These Metrics</CardTitle>
            <CardDescription>A simple guide for community members</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:bg-blue-500/20">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm">Community Voices Heard</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Higher numbers mean more people are participating and sharing their experiences with us.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-green-500/10 text-green-600 dark:bg-green-500/20">
                  <TrendingUp className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm">Action-Ready Feedback</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Shows what percentage of messages help us make real improvements in your community.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:bg-amber-500/20">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm">Response Time</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Lower times mean we're getting back to you faster. We're always working to improve this.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
