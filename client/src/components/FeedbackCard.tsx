import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MessageSquare, MapPin, Calendar, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";

interface FeedbackCardProps {
  id: number;
  text: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  sentimentScore: number;
  rating?: number;
  source: string;
  region?: string;
  postcode?: string;
  topics: string[];
  createdAt: Date;
}

export default function FeedbackCard({
  id,
  text,
  sentiment,
  sentimentScore,
  rating,
  source,
  region,
  postcode,
  topics,
  createdAt,
}: FeedbackCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const truncatedText = text.length > 150 ? text.substring(0, 150) + '...' : text;
  
  const getSentimentColor = (sent: string) => {
    switch(sent) {
      case 'Positive': return 'bg-sentiment-positive/10 text-sentiment-positive border-sentiment-positive/20';
      case 'Negative': return 'bg-sentiment-negative/10 text-sentiment-negative border-sentiment-negative/20';
      default: return 'bg-sentiment-neutral/10 text-sentiment-neutral border-sentiment-neutral/20';
    }
  };

  const getSourceIcon = (src: string) => {
    return <MessageSquare className="w-3 h-3" />;
  };

  return (
    <Card className="p-6 hover-elevate" data-testid={`card-feedback-${id}`}>
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className={getSentimentColor(sentiment)} data-testid={`badge-sentiment-${id}`}>
            {sentiment}
          </Badge>
          <Badge variant="outline" data-testid={`badge-source-${id}`}>
            {getSourceIcon(source)}
            <span className="ml-1">{source}</span>
          </Badge>
          {rating && (
            <Badge variant="secondary" data-testid={`badge-rating-${id}`}>
              ⭐ {rating}/5
            </Badge>
          )}
        </div>
        <span className="text-xs text-muted-foreground font-mono" data-testid={`text-sentiment-score-${id}`}>
          {(sentimentScore * 100).toFixed(0)}%
        </span>
      </div>

      <p className="text-base leading-relaxed mb-4" data-testid={`text-feedback-${id}`}>
        {isExpanded ? text : truncatedText}
      </p>

      {text.length > 150 && (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setIsExpanded(!isExpanded)}
          data-testid={`button-expand-${id}`}
          className="mb-4"
        >
          <ExternalLink className="w-4 h-4 mr-2" />
          {isExpanded ? 'Show less' : 'Read more'}
        </Button>
      )}

      {topics.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {topics.map((topic, idx) => (
            <Badge key={idx} variant="secondary" data-testid={`badge-topic-${id}-${idx}`}>
              {topic}
            </Badge>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-muted-foreground pt-4 border-t">
        <div className="flex items-center gap-4">
          {region && (
            <span className="flex items-center gap-1" data-testid={`text-region-${id}`}>
              <MapPin className="w-3 h-3" />
              {region}
            </span>
          )}
          {postcode && (
            <span data-testid={`text-postcode-${id}`}>
              {postcode}
            </span>
          )}
        </div>
        <span className="flex items-center gap-1" data-testid={`text-date-${id}`}>
          <Calendar className="w-3 h-3" />
          {format(createdAt, 'MMM d, yyyy')}
        </span>
      </div>
    </Card>
  );
}
