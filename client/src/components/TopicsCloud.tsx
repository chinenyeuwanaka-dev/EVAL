import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

interface Topic {
  name: string;
  count: number;
  trend: number;
}

interface TopicsCloudProps {
  topics: Topic[];
}

export default function TopicsCloud({ topics }: TopicsCloudProps) {
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);

  const maxCount = Math.max(...topics.map(t => t.count));
  
  const getSize = (count: number) => {
    const ratio = count / maxCount;
    if (ratio > 0.7) return 'text-lg';
    if (ratio > 0.4) return 'text-base';
    return 'text-sm';
  };

  return (
    <Card className="p-6" data-testid="card-topics-cloud">
      <h3 className="text-lg font-semibold mb-4">Popular Topics</h3>
      <div className="flex flex-wrap gap-2">
        {topics.map((topic, idx) => (
          <Badge
            key={idx}
            variant={selectedTopic === topic.name ? "default" : "secondary"}
            className={`cursor-pointer hover-elevate active-elevate-2 ${getSize(topic.count)}`}
            onClick={() => setSelectedTopic(selectedTopic === topic.name ? null : topic.name)}
            data-testid={`badge-topic-${idx}`}
          >
            {topic.name} ({topic.count})
            {topic.trend !== 0 && (
              <span className={`ml-1 ${topic.trend > 0 ? 'text-sentiment-positive' : 'text-sentiment-negative'}`}>
                {topic.trend > 0 ? '↑' : '↓'}
              </span>
            )}
          </Badge>
        ))}
      </div>
      {selectedTopic && (
        <p className="text-sm text-muted-foreground mt-4" data-testid="text-selected-topic">
          Showing feedback for: <span className="font-medium text-foreground">{selectedTopic}</span>
        </p>
      )}
    </Card>
  );
}
