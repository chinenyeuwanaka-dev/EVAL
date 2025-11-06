import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MessageCircle, 
  BarChart3, 
  Vote, 
  Search, 
  HelpCircle,
  Radio,
  FileText,
  Send,
  CheckCircle,
  AlertCircle,
  Info
} from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";

export default function Help() {
  const [searchQuery, setSearchQuery] = useState("");

  const helpSections = {
    gettingStarted: [
      {
        question: "What is EVAL and how does it work?",
        answer: "EVAL (Evaluation + Democracy) is a civic engagement platform that helps communities share feedback, participate in democratic decisions, and track social impact. It combines feedback collection, AI analysis, M&E metrics, and deliberative democracy into one platform.",
        icon: Info,
      },
      {
        question: "How do I submit a policy issue or feedback?",
        answer: "Click 'Submit Policy Issue' in the sidebar or from the home page. Fill out the form with your concern (20-5,000 characters), optionally add your contact info and location, and submit. You'll receive a receipt ID (EVAL-XXXXXX) to track your submission.",
        icon: Send,
      },
      {
        question: "What happens after I submit feedback?",
        answer: "Your feedback is instantly analyzed by AI to detect sentiment (positive/neutral/negative), extract key topics, and categorize intent. Decision-makers can then view aggregated insights on dashboards and create proposals based on community needs.",
        icon: CheckCircle,
      },
    ],
    feedback: [
      {
        question: "What channels can I use to submit feedback?",
        answer: "You can submit feedback through the web form, WhatsApp, SMS, or social media. All channels are monitored and submissions are processed equally through our AI analysis system.",
        icon: MessageCircle,
      },
      {
        question: "How is my feedback analyzed?",
        answer: "We use OpenAI GPT-4o-mini to automatically analyze sentiment (positive/neutral/negative), extract key topics, identify intent (request/complaint/suggestion/question/informational), and assess urgency. This helps decision-makers quickly understand community needs.",
        icon: BarChart3,
      },
      {
        question: "Can I track my submitted feedback?",
        answer: "Yes! When you submit feedback, you receive a receipt ID (format: EVAL-XXXXXX). You can use this ID to track the status of your submission and see if it has been addressed by decision-makers.",
        icon: Search,
      },
      {
        question: "What information should I include in my feedback?",
        answer: "Be specific and detailed (20-5,000 characters). Include what the issue is, where it's happening, how it affects you or your community, and what you'd like to see changed. You can optionally provide contact info for follow-up.",
        icon: FileText,
      },
    ],
    insights: [
      {
        question: "What are M&E Metrics?",
        answer: "M&E (Monitoring & Evaluation) Metrics are key performance indicators that track how well the platform responds to community needs. We measure: Feedback Volume, Actionable Feedback Rate, Response Time, Resolution Rate, and Quality Score.",
        icon: BarChart3,
      },
      {
        question: "How do I filter insights by region or topic?",
        answer: "On the Insights and M&E Metrics pages, use the filter controls at the top. You can filter by region, topic, channel, sentiment, and time period. All charts update automatically when you change filters.",
        icon: Search,
      },
      {
        question: "What do the sentiment colors mean?",
        answer: "Green represents positive feedback, yellow/amber represents neutral feedback, and red represents negative feedback. These colors help you quickly identify the community's mood on different topics.",
        icon: AlertCircle,
      },
    ],
    proposals: [
      {
        question: "What is NodePulse Democracy?",
        answer: "NodePulse is our deliberative democracy system where policymakers create proposals based on community feedback. Citizens can view proposals, submit structured arguments (support/oppose), link arguments together, and vote on outcomes.",
        icon: Vote,
      },
      {
        question: "How do I participate in a proposal discussion?",
        answer: "Navigate to the Proposals page, click on a proposal to view details, then click 'Add Argument' to submit your support or opposition. You can also link your argument to existing arguments to show relationships between different perspectives.",
        icon: MessageCircle,
      },
      {
        question: "What voting methods are available?",
        answer: "EVAL supports multiple voting methods including Simple Majority, Approval Voting, Ranked Choice, and Quadratic Voting. The method used depends on the proposal type and what decision-makers choose.",
        icon: CheckCircle,
      },
      {
        question: "How are discussions summarized?",
        answer: "Our AI automatically groups similar arguments and generates concise summaries to help decision-makers understand the key points from both supporters and opponents. This makes it easier to see diverse perspectives at a glance.",
        icon: FileText,
      },
    ],
    sources: [
      {
        question: "What are Feedback Sources?",
        answer: "Feedback Sources are the different channels (web form, WhatsApp, SMS, social media) through which community feedback is collected. Each source can be configured with specific settings and monitoring rules.",
        icon: Radio,
      },
      {
        question: "How do I add a new feedback source?",
        answer: "Navigate to the Sources page and click 'Add Source'. Choose the channel type (WhatsApp, SMS, etc.), provide necessary configuration (phone number, API keys), and enable monitoring. All new feedback from that source will be automatically ingested and analyzed.",
        icon: Send,
      },
    ],
  };

  const allQuestions = Object.values(helpSections).flat();
  const filteredQuestions = searchQuery
    ? allQuestions.filter(
        (item) =>
          item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.answer.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl" data-testid="page-help">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
            <HelpCircle className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-page-title">Help Center</h1>
            <p className="text-muted-foreground">Find answers to common questions and learn how to use EVAL</p>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search for help topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-help"
          />
        </div>
      </div>

      {filteredQuestions ? (
        <Card data-testid="card-search-results">
          <CardHeader>
            <CardTitle>Search Results</CardTitle>
            <CardDescription>
              Found {filteredQuestions.length} {filteredQuestions.length === 1 ? 'result' : 'results'} for "{searchQuery}"
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredQuestions.length > 0 ? (
              <Accordion type="single" collapsible className="w-full">
                {filteredQuestions.map((item, index) => (
                  <AccordionItem key={index} value={`search-${index}`}>
                    <AccordionTrigger className="text-left" data-testid={`accordion-trigger-search-${index}`}>
                      <div className="flex items-start gap-3">
                        <item.icon className="w-5 h-5 mt-0.5 text-primary flex-shrink-0" />
                        <span>{item.question}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground pl-8" data-testid={`accordion-content-search-${index}`}>
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No help topics found matching your search.</p>
                <p className="text-sm mt-2">Try different keywords or browse topics below.</p>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="getting-started" className="w-full" data-testid="tabs-help">
          <TabsList className="grid w-full grid-cols-5 mb-8">
            <TabsTrigger value="getting-started" data-testid="tab-getting-started">
              Getting Started
            </TabsTrigger>
            <TabsTrigger value="feedback" data-testid="tab-feedback">
              Policy Issues
            </TabsTrigger>
            <TabsTrigger value="insights" data-testid="tab-insights">
              Insights & M&E
            </TabsTrigger>
            <TabsTrigger value="proposals" data-testid="tab-proposals">
              Proposals
            </TabsTrigger>
            <TabsTrigger value="sources" data-testid="tab-sources">
              Sources
            </TabsTrigger>
          </TabsList>

          <TabsContent value="getting-started" data-testid="content-getting-started">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="w-5 h-5" />
                  Getting Started with EVAL
                </CardTitle>
                <CardDescription>
                  New to EVAL? Start here to learn the basics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {helpSections.gettingStarted.map((item, index) => (
                    <AccordionItem key={index} value={`getting-started-${index}`}>
                      <AccordionTrigger className="text-left" data-testid={`accordion-trigger-start-${index}`}>
                        <div className="flex items-start gap-3">
                          <item.icon className="w-5 h-5 mt-0.5 text-primary flex-shrink-0" />
                          <span>{item.question}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground pl-8" data-testid={`accordion-content-start-${index}`}>
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="feedback" data-testid="content-feedback">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  Submitting Policy Issues
                </CardTitle>
                <CardDescription>
                  Learn how to share your feedback with decision-makers
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {helpSections.feedback.map((item, index) => (
                    <AccordionItem key={index} value={`feedback-${index}`}>
                      <AccordionTrigger className="text-left" data-testid={`accordion-trigger-feedback-${index}`}>
                        <div className="flex items-start gap-3">
                          <item.icon className="w-5 h-5 mt-0.5 text-primary flex-shrink-0" />
                          <span>{item.question}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground pl-8" data-testid={`accordion-content-feedback-${index}`}>
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="insights" data-testid="content-insights">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Understanding Insights & M&E Metrics
                </CardTitle>
                <CardDescription>
                  Learn how to read dashboards and track impact
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {helpSections.insights.map((item, index) => (
                    <AccordionItem key={index} value={`insights-${index}`}>
                      <AccordionTrigger className="text-left" data-testid={`accordion-trigger-insights-${index}`}>
                        <div className="flex items-start gap-3">
                          <item.icon className="w-5 h-5 mt-0.5 text-primary flex-shrink-0" />
                          <span>{item.question}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground pl-8" data-testid={`accordion-content-insights-${index}`}>
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="proposals" data-testid="content-proposals">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Vote className="w-5 h-5" />
                  Participating in Proposals
                </CardTitle>
                <CardDescription>
                  Learn about NodePulse Democracy and how to engage
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {helpSections.proposals.map((item, index) => (
                    <AccordionItem key={index} value={`proposals-${index}`}>
                      <AccordionTrigger className="text-left" data-testid={`accordion-trigger-proposals-${index}`}>
                        <div className="flex items-start gap-3">
                          <item.icon className="w-5 h-5 mt-0.5 text-primary flex-shrink-0" />
                          <span>{item.question}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground pl-8" data-testid={`accordion-content-proposals-${index}`}>
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sources" data-testid="content-sources">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Radio className="w-5 h-5" />
                  Managing Feedback Sources
                </CardTitle>
                <CardDescription>
                  Learn how to configure and monitor feedback channels
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {helpSections.sources.map((item, index) => (
                    <AccordionItem key={index} value={`sources-${index}`}>
                      <AccordionTrigger className="text-left" data-testid={`accordion-trigger-sources-${index}`}>
                        <div className="flex items-start gap-3">
                          <item.icon className="w-5 h-5 mt-0.5 text-primary flex-shrink-0" />
                          <span>{item.question}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground pl-8" data-testid={`accordion-content-sources-${index}`}>
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      <Card className="mt-8 border-primary/20" data-testid="card-contact">
        <CardHeader>
          <CardTitle>Still Need Help?</CardTitle>
          <CardDescription>Can't find what you're looking for?</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/about" className="flex-1">
              <Button variant="outline" className="w-full" data-testid="button-learn-more">
                <Info className="w-4 h-4 mr-2" />
                Learn More About EVAL
              </Button>
            </Link>
            <Link href="/submit" className="flex-1">
              <Button className="w-full" data-testid="button-submit-issue">
                <MessageCircle className="w-4 h-4 mr-2" />
                Submit a Policy Issue
              </Button>
            </Link>
          </div>
          <div className="text-sm text-muted-foreground text-center pt-4 border-t">
            <p>For technical support or platform issues, please contact your system administrator.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
