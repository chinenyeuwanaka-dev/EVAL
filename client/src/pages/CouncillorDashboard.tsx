import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { IssueCard } from "@/components/IssueCard";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Filter, RotateCcw } from "lucide-react";
import type { Feedback } from "@shared/schema";

type ResolutionStatus = "open" | "responded" | "resolved" | "closed";

interface KanbanColumn {
  id: ResolutionStatus;
  label: string;
  color: string;
  description: string;
}

const COLUMNS: KanbanColumn[] = [
  { id: "open", label: "New", color: "bg-blue-500/10 border-blue-500", description: "Newly submitted issues" },
  { id: "responded", label: "In Progress", color: "bg-yellow-500/10 border-yellow-500", description: "Being worked on" },
  { id: "resolved", label: "Resolved", color: "bg-green-500/10 border-green-500", description: "Issue resolved" },
  { id: "closed", label: "Closed", color: "bg-gray-500/10 border-gray-500", description: "Case closed" },
];

export default function CouncillorDashboard() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSentiment, setSelectedSentiment] = useState<string | null>(null);
  const [draggedIssue, setDraggedIssue] = useState<{ id: number; status: ResolutionStatus } | null>(null);

  // Fetch all feedback
  const { data: allFeedback = [], isLoading } = useQuery<Feedback[]>({
    queryKey: ["/api/feedback"],
    queryFn: async () => {
      const response = await fetch("/api/feedback?limit=500");
      if (!response.ok) throw new Error("Failed to fetch feedback");
      return response.json();
    },
  });

  // Update feedback status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, newStatus }: { id: number; newStatus: ResolutionStatus }) => {
      return apiRequest("PATCH", `/api/feedback/${id}`, { resolutionStatus: newStatus });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/feedback"] });
      toast({
        title: "Success",
        description: "Issue status updated",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update issue status",
        variant: "destructive",
      });
    },
  });

  // Filter feedback
  const filteredFeedback = allFeedback.filter((item) => {
    const matchesSearch = searchTerm === "" || 
      item.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.region?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSentiment = selectedSentiment === null || item.sentiment === selectedSentiment;
    
    return matchesSearch && matchesSentiment;
  });

  // Group feedback by status
  const feedbackByStatus = COLUMNS.reduce((acc, column) => {
    acc[column.id] = filteredFeedback.filter(
      (item) => (item.resolutionStatus || "open") === column.id
    );
    return acc;
  }, {} as Record<ResolutionStatus, Feedback[]>);

  const handleDragStart = (e: React.DragEvent, issueId: number, status: ResolutionStatus) => {
    setDraggedIssue({ id: issueId, status });
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, targetStatus: ResolutionStatus) => {
    e.preventDefault();
    if (draggedIssue && draggedIssue.status !== targetStatus) {
      updateStatusMutation.mutate({
        id: draggedIssue.id,
        newStatus: targetStatus,
      });
    }
    setDraggedIssue(null);
  };

  const handleStatusChange = (issueId: number, newStatus: string) => {
    updateStatusMutation.mutate({
      id: issueId,
      newStatus: newStatus as ResolutionStatus,
    });
  };

  const handleReset = () => {
    setSearchTerm("");
    setSelectedSentiment(null);
  };

  if (isLoading) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <div className="h-40 bg-muted/30 rounded-lg animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-96 bg-muted/30 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6" data-testid="page-councillor-dashboard">
      {/* Header */}
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2" data-testid="text-dashboard-title">
            Councillor Dashboard
          </h1>
          <p className="text-muted-foreground">
            Manage community issues and track resolution progress
          </p>
        </div>

        {/* Filters */}
        <div className="space-y-3 bg-muted/30 p-4 rounded-lg border">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            <span className="font-semibold text-sm">Filters</span>
          </div>

          <Input
            placeholder="Search issues by content or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
            data-testid="input-search-issues"
          />

          <div className="flex items-center gap-2 flex-wrap">
            {["positive", "neutral", "negative"].map((sentiment) => (
              <Button
                key={sentiment}
                variant={selectedSentiment === sentiment ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedSentiment(selectedSentiment === sentiment ? null : sentiment)}
                className="capitalize"
                data-testid={`button-filter-${sentiment}`}
              >
                {sentiment}
              </Button>
            ))}
            {(searchTerm || selectedSentiment) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="gap-1"
                data-testid="button-reset-filters"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </Button>
            )}
          </div>

          <div className="text-xs text-muted-foreground">
            Showing {filteredFeedback.length} of {allFeedback.length} issues
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {COLUMNS.map((column) => (
          <Card
            key={column.id}
            className={`border-l-4 flex flex-col ${column.color} min-h-96`}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column.id)}
            data-testid={`column-${column.id}`}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{column.label}</CardTitle>
                  <CardDescription className="text-xs">{column.description}</CardDescription>
                </div>
                <Badge variant="outline" data-testid={`badge-count-${column.id}`}>
                  {feedbackByStatus[column.id].length}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="flex-1 overflow-hidden">
              <ScrollArea className="h-full pr-4">
                <div className="space-y-2">
                  {feedbackByStatus[column.id].length === 0 ? (
                    <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
                      No issues
                    </div>
                  ) : (
                    feedbackByStatus[column.id].map((issue) => (
                      <div
                        key={issue.id}
                        onDragStart={(e) =>
                          handleDragStart(e, issue.id, column.id)
                        }
                      >
                        <IssueCard
                          issue={issue}
                          onDragStart={(e) =>
                            handleDragStart(e, issue.id, column.id)
                          }
                          onStatusChange={handleStatusChange}
                        />
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
