import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { GripVertical, ChevronRight } from "lucide-react";
import type { Feedback } from "@shared/schema";

type ResolutionStatus = "open" | "responded" | "resolved" | "closed";

interface IssueCardProps {
  issue: Feedback;
  onDragStart: (e: React.DragEvent, issueId: number) => void;
  onStatusChange: (issueId: number, newStatus: string) => void;
}

export function IssueCard({ issue, onDragStart, onStatusChange }: IssueCardProps) {
  const getSeverityColor = (sentiment?: string) => {
    switch (sentiment) {
      case "negative":
        return "destructive";
      case "positive":
        return "default";
      default:
        return "secondary";
    }
  };

  const getStatusBadgeColor = (status?: string) => {
    switch (status) {
      case "open":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "responded":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "resolved":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "closed":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const nextStatus = (
    {
      open: "responded",
      responded: "resolved",
      resolved: "closed",
      closed: "open",
    } as const
  )[(issue.resolutionStatus as ResolutionStatus) || "open"] || "responded";

  return (
    <Card
      draggable
      onDragStart={(e) => onDragStart(e, issue.id)}
      className="cursor-move hover-elevate mb-3 transition-all"
      data-testid={`card-issue-${issue.id}`}
    >
      <CardHeader className="pb-3 flex flex-row items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <GripVertical className="h-4 w-4 text-muted-foreground flex-shrink-0" aria-hidden="true" />
            <Badge variant={getSeverityColor(issue.sentiment)} className="flex-shrink-0">
              {issue.sentiment || "neutral"}
            </Badge>
          </div>
          <CardTitle className="text-sm line-clamp-2" data-testid={`text-issue-title-${issue.id}`}>
            {issue.content.substring(0, 60)}...
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Location */}
        {issue.region && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-semibold">Location:</span>
            <span data-testid={`text-region-${issue.id}`}>{issue.region}</span>
          </div>
        )}

        {/* Intent/Type */}
        {issue.intent && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-semibold">Type:</span>
            <Badge variant="outline" className="text-xs">
              {issue.intent}
            </Badge>
          </div>
        )}

        {/* Creation Date */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="font-semibold">Submitted:</span>
          <span data-testid={`text-date-${issue.id}`}>
            {format(new Date(issue.createdAt), "MMM d, yyyy")}
          </span>
        </div>

        {/* Satisfaction Score */}
        {issue.satisfactionScore !== undefined && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="font-semibold">Satisfaction:</span>
            <span data-testid={`text-satisfaction-${issue.id}`}>
              {issue.satisfactionScore}/100
            </span>
          </div>
        )}

        {/* Action Button to Move to Next Status */}
        <Button
          size="sm"
          variant="ghost"
          onClick={() => onStatusChange(issue.id, nextStatus)}
          className="w-full justify-between text-xs hover-lift"
          data-testid={`button-move-issue-${issue.id}`}
        >
          <span>Move to {nextStatus}</span>
          <ChevronRight className="h-3 w-3" />
        </Button>
      </CardContent>
    </Card>
  );
}
