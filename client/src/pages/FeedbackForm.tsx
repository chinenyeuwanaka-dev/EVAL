import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { ArrowLeft } from "lucide-react";

const feedbackFormSchema = z.object({
  sentiment: z.enum(["positive", "neutral", "negative"]),
  issueType: z.enum(["health", "education", "power", "water_sanitation", "infrastructure", "security", "agriculture", "economic_financial", "social_services", "other"]),
  issueTypeOther: z.string().optional(),
  urgency: z.enum(["low", "medium", "high", "critical"]),
  state: z.string().min(1, "State is required"),
  lga: z.string().min(1, "LGA is required"),
  community: z.string().min(1, "Community/street/landmark is required"),
  affectedParty: z.enum(["me", "household", "business", "community", "specific_group"]),
  affectedGroupDescription: z.string().optional(),
  duration: z.enum(["less_than_month", "1_3_months", "3_6_months", "6_12_months", "over_year"]),
  severity: z.enum(["minor", "moderate", "serious", "critical"]),
  description: z.string().min(10, "Description must be at least 10 characters"),
  desiredOutcomes: z.array(z.enum(["fix_issue", "more_information", "investigate", "improve_service", "engage_community", "policy_change"])).min(1, "Select at least one desired outcome"),
  reportedBefore: z.enum(["yes", "no"]),
  satisfactionWithResponse: z.enum(["very_satisfied", "satisfied", "neutral", "dissatisfied", "very_dissatisfied"]),
  additionalComments: z.string().optional(),
});

type FeedbackFormValues = z.infer<typeof feedbackFormSchema>;

export default function FeedbackForm() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackFormSchema),
    defaultValues: {
      sentiment: "neutral",
      issueType: "health",
      urgency: "medium",
      state: "",
      lga: "",
      community: "",
      affectedParty: "me",
      duration: "less_than_month",
      severity: "moderate",
      description: "",
      desiredOutcomes: [],
      reportedBefore: "no",
      satisfactionWithResponse: "neutral",
      additionalComments: "",
    },
  });

  async function onSubmit(values: FeedbackFormValues) {
    try {
      setIsSubmitting(true);

      // Construct the content from form data
      const content = `${values.issueType === "other" ? values.issueTypeOther : values.issueType}: ${values.description}`;

      // Send to backend
      await apiRequest("POST", "/api/feedback", {
        sourceId: 1, // Default to web form
        content,
        sentiment: values.sentiment,
        region: `${values.state}, ${values.lga}, ${values.community}`,
        demographic: {
          affectedParty: values.affectedParty,
          affectedGroupDescription: values.affectedGroupDescription,
        },
        intent: "complaint",
        // Store structured data in contactInfo as JSON
        contactInfo: JSON.stringify({
          urgency: values.urgency,
          duration: values.duration,
          severity: values.severity,
          desiredOutcomes: values.desiredOutcomes,
          reportedBefore: values.reportedBefore,
          satisfactionWithResponse: values.satisfactionWithResponse,
          additionalComments: values.additionalComments,
        }),
      });

      // Invalidate feedback cache to show new submission
      queryClient.invalidateQueries({ queryKey: ["/api/feedback"] });

      toast({
        title: "Success!",
        description: "Your feedback has been submitted successfully. Thank you for helping us improve.",
      });

      // Redirect to insights page
      setLocation("/insights");
    } catch (error) {
      console.error("Error submitting feedback:", error);
      toast({
        title: "Error",
        description: "Failed to submit feedback. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 max-w-3xl" data-testid="page-feedback-form">
      <Button
        variant="ghost"
        onClick={() => setLocation("/")}
        className="mb-6"
        data-testid="button-back-to-landing"
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Landing Page
      </Button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">
          Community Feedback Form
        </h1>
        <p className="text-muted-foreground">
          Help us understand the issues affecting your community. Your feedback drives real change and informs policy decisions.
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* Section 1: About the Issue */}
          <Card>
            <CardHeader>
              <CardTitle>About the Issue</CardTitle>
              <CardDescription>Tell us what's happening in your community</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Sentiment Poll */}
              <FormField
                control={form.control}
                name="sentiment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>How would you rate your sentiment?</FormLabel>
                    <FormControl>
                      <RadioGroup value={field.value} onValueChange={field.onChange}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="positive" id="sentiment-positive" />
                          <Label htmlFor="sentiment-positive" className="cursor-pointer">Positive</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="neutral" id="sentiment-neutral" />
                          <Label htmlFor="sentiment-neutral" className="cursor-pointer">Neutral</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="negative" id="sentiment-negative" />
                          <Label htmlFor="sentiment-negative" className="cursor-pointer">Negative</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Issue Type */}
              <FormField
                control={form.control}
                name="issueType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>What type of issue are you reporting?</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger data-testid="select-issue-type">
                          <SelectValue placeholder="Select issue type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="health">Health</SelectItem>
                        <SelectItem value="education">Education</SelectItem>
                        <SelectItem value="power">Power/Electricity</SelectItem>
                        <SelectItem value="water_sanitation">Water & Sanitation</SelectItem>
                        <SelectItem value="infrastructure">Infrastructure</SelectItem>
                        <SelectItem value="security">Security</SelectItem>
                        <SelectItem value="agriculture">Agriculture</SelectItem>
                        <SelectItem value="economic_financial">Economic/Financial</SelectItem>
                        <SelectItem value="social_services">Social Services</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Other Issue Type */}
              {form.watch("issueType") === "other" && (
                <FormField
                  control={form.control}
                  name="issueTypeOther"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Please specify the issue type</FormLabel>
                      <FormControl>
                        <Input placeholder="Type the issue..." {...field} data-testid="input-issue-type-other" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Urgency */}
              <FormField
                control={form.control}
                name="urgency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>How urgent is this issue?</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger data-testid="select-urgency">
                          <SelectValue placeholder="Select urgency level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Location Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="state"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>State</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter state" {...field} data-testid="input-state" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lga"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>LGA (Local Government Area)</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter LGA" {...field} data-testid="input-lga" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="community"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Community/Street/Landmark</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter location" {...field} data-testid="input-community" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Experience & Impact */}
          <Card>
            <CardHeader>
              <CardTitle>Experience & Impact</CardTitle>
              <CardDescription>Help us understand how this issue affects you</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Who is affected */}
              <FormField
                control={form.control}
                name="affectedParty"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Who is affected by this issue?</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger data-testid="select-affected-party">
                          <SelectValue placeholder="Select who is affected" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="me">Me</SelectItem>
                        <SelectItem value="household">My Household</SelectItem>
                        <SelectItem value="business">My Business</SelectItem>
                        <SelectItem value="community">My Community</SelectItem>
                        <SelectItem value="specific_group">A Specific Group</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Specific group description */}
              {form.watch("affectedParty") === "specific_group" && (
                <FormField
                  control={form.control}
                  name="affectedGroupDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Describe the affected group</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., farmers, students, elderly..." {...field} data-testid="input-affected-group" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Duration */}
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>How long has this issue existed?</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger data-testid="select-duration">
                          <SelectValue placeholder="Select duration" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="less_than_month">Less than a month</SelectItem>
                        <SelectItem value="1_3_months">1-3 months</SelectItem>
                        <SelectItem value="3_6_months">3-6 months</SelectItem>
                        <SelectItem value="6_12_months">6-12 months</SelectItem>
                        <SelectItem value="over_year">Over a year</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Severity */}
              <FormField
                control={form.control}
                name="severity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>What is the severity of impact?</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger data-testid="select-severity">
                          <SelectValue placeholder="Select severity" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="minor">Minor</SelectItem>
                        <SelectItem value="moderate">Moderate</SelectItem>
                        <SelectItem value="serious">Serious</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Description */}
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Describe the specific problem</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Provide detailed information about the issue..."
                        className="resize-none h-32"
                        {...field}
                        data-testid="textarea-description"
                      />
                    </FormControl>
                    <FormDescription>Minimum 10 characters required</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Section 3: Expectations & Outcomes */}
          <Card>
            <CardHeader>
              <CardTitle>Expectations & Outcomes</CardTitle>
              <CardDescription>What would you like to see happen?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Desired Outcomes */}
              <FormField
                control={form.control}
                name="desiredOutcomes"
                render={() => (
                  <FormItem>
                    <FormLabel>What outcomes do you desire? (Select all that apply)</FormLabel>
                    <div className="space-y-3">
                      {[
                        { id: "fix_issue", label: "Fix the issue" },
                        { id: "more_information", label: "Provide more information" },
                        { id: "investigate", label: "Investigate the problem" },
                        { id: "improve_service", label: "Improve service delivery" },
                        { id: "engage_community", label: "Engage the community" },
                        { id: "policy_change", label: "Policy/regulation change" },
                      ].map((outcome) => (
                        <FormField
                          key={outcome.id}
                          control={form.control}
                          name="desiredOutcomes"
                          render={({ field }) => (
                            <FormItem className="flex items-center space-x-2">
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(outcome.id as any)}
                                  onCheckedChange={(checked) => {
                                    const updated = checked
                                      ? [...(field.value || []), outcome.id]
                                      : field.value?.filter((v) => v !== outcome.id) || [];
                                    field.onChange(updated);
                                  }}
                                  data-testid={`checkbox-outcome-${outcome.id}`}
                                />
                              </FormControl>
                              <FormLabel htmlFor={outcome.id} className="cursor-pointer font-normal">
                                {outcome.label}
                              </FormLabel>
                            </FormItem>
                          )}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Reported Before */}
              <FormField
                control={form.control}
                name="reportedBefore"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Have you reported this issue before?</FormLabel>
                    <FormControl>
                      <RadioGroup value={field.value} onValueChange={field.onChange}>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="yes" id="reported-yes" />
                          <Label htmlFor="reported-yes" className="cursor-pointer">Yes</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="no" id="reported-no" />
                          <Label htmlFor="reported-no" className="cursor-pointer">No</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Section 4: Satisfaction & Follow-Up */}
          <Card>
            <CardHeader>
              <CardTitle>Satisfaction & Follow-Up</CardTitle>
              <CardDescription>Tell us about your experience with government responses</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Satisfaction with Government Response */}
              <FormField
                control={form.control}
                name="satisfactionWithResponse"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>How satisfied are you with government response to this issue?</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger data-testid="select-satisfaction">
                          <SelectValue placeholder="Select satisfaction level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="very_satisfied">Very Satisfied</SelectItem>
                        <SelectItem value="satisfied">Satisfied</SelectItem>
                        <SelectItem value="neutral">Neutral</SelectItem>
                        <SelectItem value="dissatisfied">Dissatisfied</SelectItem>
                        <SelectItem value="very_dissatisfied">Very Dissatisfied</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Additional Comments */}
              <FormField
                control={form.control}
                name="additionalComments"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Comments (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Any other feedback or suggestions..."
                        className="resize-none h-24"
                        {...field}
                        data-testid="textarea-additional-comments"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Submit Section */}
          <div className="flex gap-4">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1"
              data-testid="button-submit-feedback"
            >
              {isSubmitting ? "Submitting..." : "Submit Feedback"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setLocation("/")}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
