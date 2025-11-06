import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ToastAction } from "@/components/ui/toast";
import { ArrowLeft, Send, ExternalLink } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFeedbackSchema, type FeedbackSource } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import CascadingGeographySelect from "@/components/CascadingGeographySelect";
import ScreenReaderAnnouncement from "@/components/ScreenReaderAnnouncement";
import { useState } from "react";

export default function Submit() {
  const [srMessage, setSrMessage] = useState("");
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: sources = [] } = useQuery<FeedbackSource[]>({
    queryKey: ['/api/feedback-sources'],
  });

  const enhancedSchema = insertFeedbackSchema.extend({
    content: insertFeedbackSchema.shape.content
      .min(20, "Please provide at least 20 characters to help us understand your issue better")
      .max(5000, "Feedback must be less than 5000 characters"),
  }).superRefine((data, ctx) => {
    if (data.contactInfo && data.contactInfo.length > 0) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.contactInfo)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please enter a valid email address",
          path: ["contactInfo"],
        });
      }
    }
  });

  const form = useForm({
    resolver: zodResolver(enhancedSchema),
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
      setSrMessage("Submitting your policy issue...");
      return await apiRequest('POST', '/api/feedback', data);
    },
    onSuccess: (response: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/feedback'] });
      queryClient.invalidateQueries({ queryKey: ['/api/analytics/dashboard'] });
      
      const receiptId = response?.id ? `EVAL-${String(response.id).padStart(6, '0')}` : 'EVAL-PENDING';
      
      setSrMessage(`Success! Your policy issue has been submitted. Receipt ID: ${receiptId}`);
      
      toast({
        title: "Submission Successful!",
        description: `Your policy issue has been submitted and is being analyzed. Receipt ID: ${receiptId}`,
        duration: 8000,
        action: (
          <ToastAction
            altText="View insights"
            onClick={() => setLocation('/insights')}
            data-testid="button-view-insights"
            className="min-h-11"
          >
            View Insights
          </ToastAction>
        ),
      });
      form.reset();
    },
    onError: (error: any) => {
      setSrMessage(`Submission failed: ${error.message || "Please check your connection and try again"}`);
      
      toast({
        title: "Submission Failed",
        description: error.message || "We couldn't submit your feedback. Please check your connection and try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: any) => {
    submitMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20" data-testid="page-submit">
      <ScreenReaderAnnouncement message={srMessage} politeness="assertive" />
      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 lg:py-8 max-w-3xl">
        <div className="mb-4 sm:mb-6">
          <Link href="/dashboard">
            <Button variant="ghost" className="min-h-11" data-testid="button-back">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        <div className="mb-6 sm:mb-8 text-center px-4">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 sm:mb-3" data-testid="text-page-title">Submit a Policy Issue</h1>
          <p className="text-base sm:text-lg text-muted-foreground">
            Your voice shapes better policies. Share your concerns, ideas, or feedback to help improve our community.
          </p>
        </div>

        <Card>
          <CardHeader className="p-4 sm:p-6">
            <CardTitle className="text-lg sm:text-xl">Tell Us What Matters</CardTitle>
            <CardDescription className="text-sm sm:text-base">
              Whether it's a complaint, suggestion, or question about public services, your input helps us understand community needs and drive positive change.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Policy Issue or Feedback *</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Describe the issue, suggestion, or question you'd like to share... (minimum 20 characters)"
                          className="min-h-[150px] min-w-full"
                          data-testid="input-content"
                        />
                      </FormControl>
                      <div className="flex justify-between items-center">
                        <FormMessage />
                        <span className="text-xs text-muted-foreground" data-testid="text-char-count">
                          {field.value?.length || 0} / 5000 characters
                        </span>
                      </div>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="sourceId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>How are you submitting this? *</FormLabel>
                      <Select
                        onValueChange={(value) => field.onChange(parseInt(value))}
                        value={field.value?.toString()}
                      >
                        <FormControl>
                          <SelectTrigger data-testid="select-source" className="min-h-11">
                            <SelectValue placeholder="Select how you're submitting" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {sources.map((source) => (
                            <SelectItem key={source.id} value={source.id.toString()}>
                              {source.name}
                            </SelectItem>
                          ))}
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
                      <FormLabel>Your Location (Optional)</FormLabel>
                      <FormControl>
                        <div>
                          <CascadingGeographySelect
                            value={field.value}
                            onChange={field.onChange}
                            disabled={submitMutation.isPending}
                          />
                        </div>
                      </FormControl>
                      <p className="text-xs text-muted-foreground mt-1" id="region-description">
                        This helps us understand regional patterns and prioritize local issues
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contactInfo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Email (Optional)</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="email"
                          placeholder="your.email@example.com"
                          data-testid="input-contact"
                          aria-describedby="email-description"
                          className="min-h-11"
                        />
                      </FormControl>
                      <p className="text-xs text-muted-foreground mt-1" id="email-description">
                        Provide your email if you'd like updates on how your feedback is being addressed
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 pt-4">
                  <Link href="/dashboard" className="w-full sm:w-auto order-2 sm:order-1">
                    <Button type="button" variant="outline" data-testid="button-cancel" className="w-full sm:w-auto min-h-11">
                      Cancel
                    </Button>
                  </Link>
                  <Button
                    type="submit"
                    disabled={submitMutation.isPending}
                    data-testid="button-submit"
                    className="w-full sm:w-auto order-1 sm:order-2 min-h-11"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {submitMutation.isPending ? "Submitting..." : "Submit Feedback"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="mt-6 sm:mt-8 text-center text-xs sm:text-sm text-muted-foreground px-4">
          <p>All submissions are analyzed using AI to identify sentiment, topics, and urgency.</p>
          <p className="mt-1">Your feedback helps inform policy decisions and community improvements.</p>
        </div>
      </div>
    </div>
  );
}
