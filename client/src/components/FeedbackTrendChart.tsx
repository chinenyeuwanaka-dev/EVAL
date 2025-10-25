import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

interface TrendData {
  date: string;
  positive: number;
  neutral: number;
  negative: number;
}

interface FeedbackTrendChartProps {
  data: TrendData[];
}

export default function FeedbackTrendChart({ data }: FeedbackTrendChartProps) {
  return (
    <Card className="p-6" data-testid="card-trend-chart">
      <h3 className="text-lg font-semibold mb-4">Feedback Trends</h3>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
          <XAxis 
            dataKey="date" 
            stroke="hsl(var(--muted-foreground))"
            style={{ fontSize: '12px' }}
          />
          <YAxis 
            stroke="hsl(var(--muted-foreground))"
            style={{ fontSize: '12px' }}
          />
          <Tooltip 
            contentStyle={{
              backgroundColor: 'hsl(var(--popover))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '6px',
            }}
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="positive" 
            stroke="hsl(142 76% 36%)" 
            strokeWidth={2}
            name="Positive"
          />
          <Line 
            type="monotone" 
            dataKey="neutral" 
            stroke="hsl(48 96% 53%)" 
            strokeWidth={2}
            name="Neutral"
          />
          <Line 
            type="monotone" 
            dataKey="negative" 
            stroke="hsl(0 84% 60%)" 
            strokeWidth={2}
            name="Negative"
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}
