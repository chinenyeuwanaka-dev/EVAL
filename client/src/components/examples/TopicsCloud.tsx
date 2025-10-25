import TopicsCloud from '../TopicsCloud';

export default function TopicsCloudExample() {
  const mockTopics = [
    { name: 'Roads', count: 342, trend: 12 },
    { name: 'Parks', count: 256, trend: -5 },
    { name: 'Public Transport', count: 198, trend: 8 },
    { name: 'Community Centers', count: 187, trend: 15 },
    { name: 'Waste Management', count: 145, trend: 0 },
    { name: 'Street Lighting', count: 132, trend: -3 },
    { name: 'Libraries', count: 98, trend: 7 },
    { name: 'Sports Facilities', count: 76, trend: 4 },
  ];

  return (
    <div className="p-6">
      <TopicsCloud topics={mockTopics} />
    </div>
  );
}
