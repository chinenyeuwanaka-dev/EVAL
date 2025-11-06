import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { ArrowLeft, ChevronLeft, ChevronRight, Download, FileJson, FileSpreadsheet } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { IndicatorFact } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

interface PaginatedResponse {
  facts: IndicatorFact[];
  total: number;
}

export default function MetricDetail() {
  const [, params] = useRoute("/metrics/:code");
  const code = params?.code || "";
  const [page, setPage] = useState(1);
  const limit = 20;
  const { toast } = useToast();

  const { data, isLoading, error } = useQuery<PaginatedResponse>({
    queryKey: ['/api/metrics', code, page],
    queryFn: async () => {
      const response = await fetch(`/api/metrics/${code}?page=${page}&limit=${limit}`);
      if (!response.ok) throw new Error('Failed to fetch metric details');
      return response.json();
    },
    enabled: !!code,
  });

  const totalPages = data ? Math.ceil(data.total / limit) : 0;

  const metricInfo: Record<string, { name: string; description: string }> = {
    'ENG-01': {
      name: 'Feedback Volume',
      description: 'Total number of feedback submissions received during the period',
    },
    'ENG-02': {
      name: 'Actionable Feedback Rate',
      description: 'Percentage of feedback that is actionable (requests, complaints, or suggestions)',
    },
    'EFF-01': {
      name: 'Average Time to First Response',
      description: 'Average time taken to provide the first response to feedback',
    },
    'RES-01': {
      name: 'Resolution Rate Within SLA',
      description: 'Percentage of feedback resolved within the Service Level Agreement timeframe',
    },
    'RES-02': {
      name: 'Resolution Quality Score',
      description: 'Average satisfaction score for resolved feedback',
    },
  };

  const info = metricInfo[code] || { name: code, description: '' };

  const formatValue = (value: number, unit: string | null) => {
    if (unit === 'percentage') return `${value}%`;
    if (unit === 'minutes') return `${value} min`;
    return value;
  };

  const formatDate = (dateString: string | Date) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = async () => {
    try {
      // Fetch all data (no pagination)
      const response = await fetch(`/api/metrics/${code}?page=1&limit=10000`);
      if (!response.ok) throw new Error('Failed to fetch data for export');
      const exportData: PaginatedResponse = await response.json();

      // Create CSV content
      const headers = ['Value', 'Unit', 'Period Start', 'Period End', 'Region', 'Channel', 'Gender', 'Age Group', 'Topic', 'Computed At'];
      const rows = exportData.facts.map(fact => [
        fact.value.toString(),
        fact.unit || '',
        formatDate(fact.periodStart),
        formatDate(fact.periodEnd),
        fact.region || '',
        fact.channel || '',
        fact.gender || '',
        fact.ageGroup || '',
        fact.topic || '',
        formatDate(fact.computedAt),
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      const timestamp = new Date().toISOString().split('T')[0];
      downloadFile(csvContent, `${code}_${timestamp}.csv`, 'text/csv');

      toast({
        title: "Export successful",
        description: `Exported ${exportData.facts.length} records to CSV`,
      });
    } catch (error) {
      console.error('Export failed:', error);
      toast({
        title: "Export failed",
        description: "Failed to export data. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleExportJSON = async () => {
    try {
      // Fetch all data (no pagination)
      const response = await fetch(`/api/metrics/${code}?page=1&limit=10000`);
      if (!response.ok) throw new Error('Failed to fetch data for export');
      const exportData: PaginatedResponse = await response.json();

      const jsonContent = JSON.stringify(exportData.facts, null, 2);
      const timestamp = new Date().toISOString().split('T')[0];
      downloadFile(jsonContent, `${code}_${timestamp}.json`, 'application/json');

      toast({
        title: "Export successful",
        description: `Exported ${exportData.facts.length} records to JSON`,
      });
    } catch (error) {
      console.error('Export failed:', error);
      toast({
        title: "Export failed",
        description: "Failed to export data. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="p-6 space-y-6" data-testid="page-metric-detail">
      <div className="flex items-center gap-4">
        <Link href="/insights">
          <Button variant="ghost" size="icon" data-testid="button-back">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-4xl font-semibold" data-testid="text-metric-name">{info.name}</h1>
            <Badge variant="outline" data-testid="badge-metric-code">{code}</Badge>
          </div>
          <p className="text-muted-foreground" data-testid="text-metric-description">
            {info.description}
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" data-testid="button-export">
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleExportCSV} data-testid="menu-item-export-csv">
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              Export as CSV
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleExportJSON} data-testid="menu-item-export-json">
              <FileJson className="w-4 h-4 mr-2" />
              Export as JSON
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {isLoading ? (
        <Card className="p-6">
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground" data-testid="text-loading">Loading metric data...</p>
          </div>
        </Card>
      ) : error ? (
        <Card className="p-6">
          <div className="flex items-center justify-center h-64">
            <p className="text-destructive" data-testid="text-error">Failed to load metric data. Please try again.</p>
          </div>
        </Card>
      ) : !data || data.facts.length === 0 ? (
        <Card className="p-6">
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground" data-testid="text-empty">No historical data available for this metric.</p>
          </div>
        </Card>
      ) : (
        <>
          <Card data-testid="card-metric-table">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Historical Data</h2>
                <p className="text-sm text-muted-foreground">
                  Showing {((page - 1) * limit) + 1} - {Math.min(page * limit, data.total)} of {data.total} records
                </p>
              </div>
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead data-testid="header-value">Value</TableHead>
                      <TableHead data-testid="header-period">Period Start</TableHead>
                      <TableHead data-testid="header-period-end">Period End</TableHead>
                      <TableHead data-testid="header-region">Region</TableHead>
                      <TableHead data-testid="header-channel">Channel</TableHead>
                      <TableHead data-testid="header-computed">Computed At</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.facts.map((fact, idx) => (
                      <TableRow key={fact.id} data-testid={`row-fact-${idx}`}>
                        <TableCell className="font-medium" data-testid={`cell-value-${idx}`}>
                          {formatValue(fact.value, fact.unit)}
                        </TableCell>
                        <TableCell data-testid={`cell-period-start-${idx}`}>
                          {formatDate(fact.periodStart)}
                        </TableCell>
                        <TableCell data-testid={`cell-period-end-${idx}`}>
                          {formatDate(fact.periodEnd)}
                        </TableCell>
                        <TableCell data-testid={`cell-region-${idx}`}>
                          {fact.region || <span className="text-muted-foreground">All</span>}
                        </TableCell>
                        <TableCell data-testid={`cell-channel-${idx}`}>
                          {fact.channel || <span className="text-muted-foreground">All</span>}
                        </TableCell>
                        <TableCell data-testid={`cell-computed-${idx}`}>
                          {formatDate(fact.computedAt)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </Card>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                data-testid="button-prev-page"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Previous
              </Button>
              <div className="flex items-center gap-2">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (page <= 3) {
                    pageNum = i + 1;
                  } else if (page >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = page - 2 + i;
                  }
                  return (
                    <Button
                      key={pageNum}
                      variant={page === pageNum ? "default" : "outline"}
                      size="sm"
                      onClick={() => setPage(pageNum)}
                      data-testid={`button-page-${pageNum}`}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                data-testid="button-next-page"
              >
                Next
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
