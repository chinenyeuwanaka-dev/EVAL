import { Card } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

interface SentimentData {
  sentiment: string;
  count: number;
  percentage: number;
}

interface SentimentChartProps {
  data: SentimentData[];
}

const COLORS = {
  Positive: 'hsl(142 76% 36%)',
  Neutral: 'hsl(48 96% 53%)',
  Negative: 'hsl(0 84% 60%)',
};

export default function SentimentChart({ data }: SentimentChartProps) {
  return (
    <Card className="p-6" data-testid="card-sentiment-chart">
      <h3 className="text-lg font-semibold mb-4">Sentiment Distribution</h3>
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ percentage }) => `${percentage}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="count"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[entry.sentiment as keyof typeof COLORS]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
      <div className="grid grid-cols-3 gap-4 mt-4">
        {data.map((item) => (
          <div key={item.sentiment} className="text-center">
            <p className="text-2xl font-bold" data-testid={`text-sentiment-${item.sentiment.toLowerCase()}-count`}>
              {item.count}
            </p>
            <p className="text-sm text-muted-foreground">{item.sentiment}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
