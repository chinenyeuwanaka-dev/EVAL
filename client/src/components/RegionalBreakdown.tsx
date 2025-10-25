import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MapPin, TrendingUp, TrendingDown } from "lucide-react";

interface RegionData {
  name: string;
  count: number;
  sentiment: {
    positive: number;
    neutral: number;
    negative: number;
  };
  avgRating: number;
}

interface RegionalBreakdownProps {
  regions: RegionData[];
}

export default function RegionalBreakdown({ regions }: RegionalBreakdownProps) {
  const maxCount = Math.max(...regions.map(r => r.count));

  return (
    <Card className="p-6" data-testid="card-regional-breakdown">
      <h3 className="text-lg font-semibold mb-4">Regional Breakdown</h3>
      <div className="space-y-6">
        {regions.map((region, idx) => {
          const positivePercent = (region.sentiment.positive / region.count) * 100;
          
          return (
            <div key={idx} className="space-y-2" data-testid={`region-${idx}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium" data-testid={`text-region-name-${idx}`}>
                    {region.name}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm text-muted-foreground" data-testid={`text-region-count-${idx}`}>
                    {region.count} responses
                  </span>
                  <span className="text-sm font-medium flex items-center gap-1" data-testid={`text-region-rating-${idx}`}>
                    {positivePercent > 50 ? (
                      <TrendingUp className="w-4 h-4 text-sentiment-positive" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-sentiment-negative" />
                    )}
                    {region.avgRating.toFixed(1)}
                  </span>
                </div>
              </div>
              <Progress 
                value={(region.count / maxCount) * 100} 
                className="h-2"
                data-testid={`progress-region-${idx}`}
              />
              <div className="flex gap-2 text-xs">
                <span className="text-sentiment-positive">
                  {region.sentiment.positive} positive
                </span>
                <span className="text-sentiment-neutral">
                  {region.sentiment.neutral} neutral
                </span>
                <span className="text-sentiment-negative">
                  {region.sentiment.negative} negative
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
