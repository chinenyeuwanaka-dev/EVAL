import FeedbackCard from "@/components/FeedbackCard";
import FilterPanel from "@/components/FilterPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, Search } from "lucide-react";
import { useState } from "react";

export default function Feedback() {
  const [searchTerm, setSearchTerm] = useState("");

  const feedbackData = [
    {
      id: 1,
      text: "The new community center is fantastic! Great facilities and the staff are very helpful. My kids love the swimming pool and the library section is well-stocked with books.",
      sentiment: 'Positive' as const,
      sentimentScore: 0.92,
      rating: 5,
      source: "Web Form",
      region: "Lower Hutt",
      postcode: "5010",
      topics: ["Community Center", "Facilities", "Library"],
      createdAt: new Date('2024-03-15'),
    },
    {
      id: 2,
      text: "Road maintenance on Main Street has been poor. Multiple potholes reported but no action taken for weeks. This is creating safety hazards for cyclists and damaging vehicles.",
      sentiment: 'Negative' as const,
      sentimentScore: 0.78,
      rating: 2,
      source: "SMS",
      region: "Upper Hutt",
      postcode: "5018",
      topics: ["Roads", "Maintenance", "Safety"],
      createdAt: new Date('2024-03-10'),
    },
    {
      id: 3,
      text: "The public transport schedule changes are okay. Some improvements in frequency during peak hours but still room for better weekend services.",
      sentiment: 'Neutral' as const,
      sentimentScore: 0.55,
      rating: 3,
      source: "Web Form",
      region: "Wellington CBD",
      postcode: "6011",
      topics: ["Public Transport", "Schedule"],
      createdAt: new Date('2024-03-12'),
    },
    {
      id: 4,
      text: "Love the new park developments! The playground equipment is modern and safe. Great addition to our neighborhood.",
      sentiment: 'Positive' as const,
      sentimentScore: 0.89,
      rating: 5,
      source: "WhatsApp",
      region: "Porirua",
      postcode: "5022",
      topics: ["Parks", "Playground", "Development"],
      createdAt: new Date('2024-03-14'),
    },
    {
      id: 5,
      text: "Waste collection service has been inconsistent lately. Bins not collected on scheduled days multiple times this month.",
      sentiment: 'Negative' as const,
      sentimentScore: 0.72,
      rating: 2,
      source: "SMS",
      region: "Lower Hutt",
      postcode: "5012",
      topics: ["Waste Management", "Service"],
      createdAt: new Date('2024-03-08'),
    },
  ];

  return (
    <div className="p-6" data-testid="page-feedback">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-4xl font-semibold" data-testid="text-page-title">Feedback</h1>
            <p className="text-muted-foreground mt-2">Browse and analyze community feedback</p>
          </div>
          <Button variant="outline" data-testid="button-export">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search feedback..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
            data-testid="input-search-feedback"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <FilterPanel onFilterChange={(filters) => console.log('Filters:', filters)} />
        </div>

        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground" data-testid="text-feedback-count">
              Showing {feedbackData.length} of 2,847 feedback items
            </p>
          </div>

          {feedbackData.map((feedback) => (
            <FeedbackCard key={feedback.id} {...feedback} />
          ))}

          <div className="flex justify-center pt-4">
            <Button variant="outline" data-testid="button-load-more">
              Load More
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
