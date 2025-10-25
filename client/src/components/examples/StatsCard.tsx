import StatsCard from '../StatsCard';
import { MessageSquare } from 'lucide-react';

export default function StatsCardExample() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
      <StatsCard 
        title="Total Feedback" 
        value="2,847" 
        icon={MessageSquare}
        trend={{ value: 12.5, isPositive: true }}
      />
    </div>
  );
}
