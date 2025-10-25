import FeedbackCard from '../FeedbackCard';

export default function FeedbackCardExample() {
  return (
    <div className="p-6 space-y-4 max-w-4xl">
      <FeedbackCard
        id={1}
        text="The new community center is fantastic! Great facilities and the staff are very helpful. My kids love the swimming pool."
        sentiment="Positive"
        sentimentScore={0.92}
        rating={5}
        source="Web Form"
        region="Lower Hutt"
        postcode="5010"
        topics={["Community Center", "Facilities"]}
        createdAt={new Date('2024-03-15')}
      />
      <FeedbackCard
        id={2}
        text="Road maintenance on Main Street has been poor. Multiple potholes reported but no action taken for weeks."
        sentiment="Negative"
        sentimentScore={0.78}
        rating={2}
        source="SMS"
        region="Upper Hutt"
        postcode="5018"
        topics={["Roads", "Maintenance"]}
        createdAt={new Date('2024-03-10')}
      />
    </div>
  );
}
