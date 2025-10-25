import RegionalBreakdown from '../RegionalBreakdown';

export default function RegionalBreakdownExample() {
  const mockRegions = [
    {
      name: 'Lower Hutt',
      count: 842,
      sentiment: { positive: 450, neutral: 280, negative: 112 },
      avgRating: 4.2,
    },
    {
      name: 'Upper Hutt',
      count: 623,
      sentiment: { positive: 320, neutral: 210, negative: 93 },
      avgRating: 3.8,
    },
    {
      name: 'Wellington CBD',
      count: 589,
      sentiment: { positive: 380, neutral: 150, negative: 59 },
      avgRating: 4.4,
    },
    {
      name: 'Porirua',
      count: 445,
      sentiment: { positive: 220, neutral: 165, negative: 60 },
      avgRating: 3.9,
    },
  ];

  return (
    <div className="p-6">
      <RegionalBreakdown regions={mockRegions} />
    </div>
  );
}
