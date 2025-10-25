import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare, Smartphone, Share2, Globe, MoreHorizontal } from "lucide-react";

interface Source {
  id: number;
  name: string;
  channelId: string;
  active: boolean;
  totalFeedback: number;
  recentFeedback: number;
}

interface SourcesPanelProps {
  sources: Source[];
  onSourceClick?: (sourceId: number) => void;
}

export default function SourcesPanel({ sources, onSourceClick }: SourcesPanelProps) {
  const getSourceIcon = (name: string) => {
    switch(name.toLowerCase()) {
      case 'sms': return <Smartphone className="w-4 h-4" />;
      case 'whatsapp': return <MessageSquare className="w-4 h-4" />;
      case 'social': return <Share2 className="w-4 h-4" />;
      default: return <Globe className="w-4 h-4" />;
    }
  };

  return (
    <Card className="p-6" data-testid="card-sources-panel">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Feedback Channels</h3>
        <Button variant="outline" size="sm" data-testid="button-add-source">
          Add Channel
        </Button>
      </div>
      <div className="space-y-3">
        {sources.map((source) => (
          <div
            key={source.id}
            className="flex items-center justify-between p-4 border rounded-md hover-elevate cursor-pointer"
            onClick={() => onSourceClick?.(source.id)}
            data-testid={`source-${source.id}`}
          >
            <div className="flex items-center gap-3 flex-1">
              <div className="p-2 bg-muted rounded-md">
                {getSourceIcon(source.name)}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium" data-testid={`text-source-name-${source.id}`}>
                    {source.name}
                  </span>
                  <Badge 
                    variant={source.active ? "default" : "secondary"}
                    data-testid={`badge-source-status-${source.id}`}
                  >
                    {source.active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1" data-testid={`text-source-channel-${source.id}`}>
                  {source.channelId}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium" data-testid={`text-source-total-${source.id}`}>
                  {source.totalFeedback}
                </p>
                <p className="text-xs text-muted-foreground">
                  +{source.recentFeedback} today
                </p>
              </div>
              <Button variant="ghost" size="icon" data-testid={`button-source-menu-${source.id}`}>
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
