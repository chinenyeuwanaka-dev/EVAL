import FeedbackCard from "@/components/FeedbackCard";
import FilterPanel from "@/components/FilterPanel";
import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Download, Search, Plus, MessageCircle } from "lucide-react";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFeedbackSchema, type Feedback } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

interface FilterState {
  searchTerm?: string;
  sentiment?: string;
  source?: string;
  region?: string;
  topics?: string[];
  dateRange?: { from?: Date; to?: Date };
}

export default function FeedbackPage() {
  const [filters, setFilters] = useState<FilterState>({});
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: feedbackData = [], isLoading } = useQuery<Feedback[]>({
    queryKey: ['/api/feedback'],
  });

  const { data: sources = [] } = useQuery<any[]>({
    queryKey: ['/api/feedback-sources'],
  });

  const form = useForm({
    resolver: zodResolver(insertFeedbackSchema.extend({
      content: insertFeedbackSchema.shape.content.min(10, "Feedback must be at least 10 characters"),
    })),
    defaultValues: {
      sourceId: 1,
      content: "",
      region: "",
      demographic: {},
      contactInfo: "",
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest('POST', '/api/feedback', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/feedback'] });
      queryClient.invalidateQueries({ queryKey: ['/api/analytics/dashboard'] });
      toast({
        title: "Success",
        description: "Your feedback has been submitted and is being analyzed.",
      });
      form.reset();
      setDialogOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit feedback",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: any) => {
    submitMutation.mutate(data);
  };

  const filteredFeedback = feedbackData.filter(item => {
    // Text search filter
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      const matchesContent = item.content.toLowerCase().includes(searchLower);
      const matchesRegion = item.region?.toLowerCase().includes(searchLower);
      const matchesTopics = item.topics?.some(topic => 
        topic.toLowerCase().includes(searchLower)
      );
      if (!matchesContent && !matchesRegion && !matchesTopics) {
        return false;
      }
    }

    // Sentiment filter
    if (filters.sentiment && filters.sentiment !== 'all') {
      const itemSentiment = item.sentiment === 'positive' ? 'Positive' : 
                           item.sentiment === 'negative' ? 'Negative' : 'Neutral';
      if (itemSentiment !== filters.sentiment) {
        return false;
      }
    }

    // Source filter (match by sourceId)
    if (filters.source && filters.source !== 'all') {
      const sourceMatch = sources.find(s => s.name === filters.source);
      if (sourceMatch && item.sourceId !== sourceMatch.id) {
        return false;
      }
    }

    // Region filter
    if (filters.region && filters.region !== 'all') {
      if (item.region !== filters.region) {
        return false;
      }
    }

    // Date range filter
    if (filters.dateRange?.from) {
      const itemDate = new Date(item.createdAt);
      const filterDate = new Date(filters.dateRange.from);
      filterDate.setHours(0, 0, 0, 0);
      if (itemDate < filterDate) {
        return false;
      }
    }

    // Topics filter
    if (filters.topics && filters.topics.length > 0) {
      const hasMatchingTopic = filters.topics.some(filterTopic =>
        item.topics?.some(itemTopic => 
          itemTopic.toLowerCase().includes(filterTopic.toLowerCase())
        )
      );
      if (!hasMatchingTopic) {
        return false;
      }
    }

    return true;
  });

  return (
    <div className="p-6" data-testid="page-feedback">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-4xl font-semibold" data-testid="text-page-title">Community Policy Issues</h1>
            <p className="text-muted-foreground mt-2">Every voice matters. Browse, submit, and respond to policy issues to build stronger community connections.</p>
          </div>
          <div className="flex gap-2">
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button data-testid="button-submit-feedback">
                  <Plus className="w-4 h-4 mr-2" />
                  Submit Policy Issue
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Submit Policy Issue</DialogTitle>
                  <DialogDescription>
                    Share your concerns, ideas, or feedback about community services. Your input helps improve our policies and programs.
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="content"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Your Policy Issue or Feedback</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Describe the issue, suggestion, or question you'd like to share..."
                              className="min-h-32"
                              data-testid="input-feedback-content"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="sourceId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Source</FormLabel>
                          <Select
                            onValueChange={(value) => field.onChange(parseInt(value))}
                            defaultValue={field.value.toString()}
                          >
                            <FormControl>
                              <SelectTrigger data-testid="select-source">
                                <SelectValue placeholder="Select a source" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {sources.map((source: any) => (
                                <SelectItem key={source.id} value={source.id.toString()}>
                                  {source.name}
                                </SelectItem>
                              ))}
                              {sources.length === 0 && (
                                <SelectItem value="1">Web Form</SelectItem>
                              )}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="region"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Region (Optional)</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Lower Hutt"
                              data-testid="input-region"
                              {...field}
                              value={field.value || ""}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="contactInfo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact Info (Optional)</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Email or phone number"
                              data-testid="input-contact"
                              {...field}
                              value={field.value || ""}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setDialogOpen(false)}
                        data-testid="button-cancel"
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={submitMutation.isPending}
                        data-testid="button-submit"
                      >
                        {submitMutation.isPending ? "Submitting..." : "Submit"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
            <Button variant="outline" data-testid="button-export">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <FilterPanel onFilterChange={setFilters} sources={sources} />
        </div>

        <div className="lg:col-span-3 space-y-4">
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, idx) => (
                <div key={idx} className="h-48 bg-muted/30 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-muted-foreground" data-testid="text-feedback-count">
                  Showing {filteredFeedback.length} feedback items
                </p>
              </div>

              {filteredFeedback.length === 0 ? (
                (filters.searchTerm || filters.sentiment || filters.source || filters.region || filters.topics) ? (
                  <Card className="p-8 text-center">
                    <p className="text-muted-foreground">No policy issues match your filters. Try adjusting your search criteria.</p>
                  </Card>
                ) : (
                  <EmptyState
                    icon={MessageCircle}
                    title="No Policy Issues Yet"
                    description="Be the first to share community feedback! Submit a policy issue to help decision-makers understand what matters to citizens. Your voice can spark important conversations and drive positive change."
                    primaryAction={{
                      label: "Submit Policy Issue",
                      href: "/submit"
                    }}
                    secondaryAction={{
                      label: "Learn How It Works",
                      href: "/about"
                    }}
                    iconColor="text-blue-600"
                  />
                )
              ) : (
                filteredFeedback.map((feedback) => (
                  <FeedbackCard
                    key={feedback.id}
                    id={feedback.id}
                    text={feedback.content}
                    sentiment={feedback.sentiment === 'positive' ? 'Positive' : feedback.sentiment === 'negative' ? 'Negative' : 'Neutral'}
                    sentimentScore={feedback.sentimentScore ? (feedback.sentimentScore + 100) / 200 : 0.5}
                    rating={feedback.sentimentScore ? Math.round((feedback.sentimentScore + 100) / 200 * 5) : 3}
                    source={`Source #${feedback.sourceId}`}
                    region={feedback.region || "Unknown"}
                    postcode=""
                    topics={feedback.topics || []}
                    createdAt={new Date(feedback.createdAt)}
                  />
                ))
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
