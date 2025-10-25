import FeedbackTrendChart from '../FeedbackTrendChart';

export default function FeedbackTrendChartExample() {
  const mockData = [
    { date: 'Jan', positive: 120, neutral: 80, negative: 45 },
    { date: 'Feb', positive: 150, neutral: 90, negative: 60 },
    { date: 'Mar', positive: 180, neutral: 100, negative: 55 },
    { date: 'Apr', positive: 200, neutral: 95, negative: 50 },
    { date: 'May', positive: 220, neutral: 110, negative: 65 },
    { date: 'Jun', positive: 240, neutral: 120, negative: 70 },
  ];

  return (
    <div className="p-6">
      <FeedbackTrendChart data={mockData} />
    </div>
  );
}
