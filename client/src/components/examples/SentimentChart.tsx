import SentimentChart from '../SentimentChart';

export default function SentimentChartExample() {
  const mockData = [
    { sentiment: 'Positive', count: 1423, percentage: 50 },
    { sentiment: 'Neutral', count: 854, percentage: 30 },
    { sentiment: 'Negative', count: 570, percentage: 20 },
  ];

  return (
    <div className="p-6">
      <SentimentChart data={mockData} />
    </div>
  );
}
