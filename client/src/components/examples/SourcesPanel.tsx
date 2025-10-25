import SourcesPanel from '../SourcesPanel';

export default function SourcesPanelExample() {
  const mockSources = [
    { id: 1, name: 'Web Form', channelId: 'feedback.council.govt.nz', active: true, totalFeedback: 1234, recentFeedback: 45 },
    { id: 2, name: 'SMS', channelId: '+64 21 123 4567', active: true, totalFeedback: 856, recentFeedback: 23 },
    { id: 3, name: 'WhatsApp', channelId: '+64 21 765 4321', active: true, totalFeedback: 542, recentFeedback: 18 },
    { id: 4, name: 'Social', channelId: '@councilpage', active: false, totalFeedback: 215, recentFeedback: 0 },
  ];

  return (
    <div className="p-6">
      <SourcesPanel 
        sources={mockSources}
        onSourceClick={(id) => console.log('Source clicked:', id)}
      />
    </div>
  );
}
