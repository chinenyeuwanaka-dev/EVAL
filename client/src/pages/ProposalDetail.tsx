import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertArgumentSchema, insertVoteSchema, type Proposal, type ArgumentMap, type ConsensusMeter, type Argument } from "@shared/schema";
import { z } from "zod";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ThumbsUp, MessageSquare, ArrowRight, CheckCircle2, XCircle, Users } from "lucide-react";
import { getSectorConfig, getSectorBadgeClasses } from "@/lib/sectorColors";

const argumentFormSchema = insertArgumentSchema.extend({
  content: z.string().min(10, "Argument must be at least 10 characters"),
});

type ArgumentFormValues = z.infer<typeof argumentFormSchema>;

export default function ProposalDetail() {
  const [, params] = useRoute("/proposals/:id");
  const proposalId = params?.id ? parseInt(params.id) : 0;
  const { toast } = useToast();
  const [isArgDialogOpen, setIsArgDialogOpen] = useState(false);
  const [isVoteDialogOpen, setIsVoteDialogOpen] = useState(false);
  const [voterName, setVoterName] = useState("");

  const { data: proposal } = useQuery<Proposal>({
    queryKey: ["/api/proposals", proposalId],
    enabled: proposalId > 0,
  });

  const { data: argumentMap } = useQuery<ArgumentMap>({
    queryKey: ["/api/proposals", proposalId, "argument-map"],
    enabled: proposalId > 0,
  });

  const { data: consensus } = useQuery<ConsensusMeter>({
    queryKey: ["/api/proposals", proposalId, "consensus"],
    enabled: proposalId > 0,
  });

  const argForm = useForm<ArgumentFormValues>({
    resolver: zodResolver(argumentFormSchema),
    defaultValues: {
      proposalId: 0,
      content: "",
      stance: "pro",
      authorName: "",
    },
  });

  // Update proposalId in form when route params are available
  useEffect(() => {
    if (proposalId > 0) {
      argForm.setValue("proposalId", proposalId);
    }
  }, [proposalId, argForm]);

  const createArgMutation = useMutation({
    mutationFn: async (data: ArgumentFormValues) => {
      return await apiRequest("POST", "/api/arguments", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proposals", proposalId, "argument-map"] });
      toast({ title: "Success", description: "Argument added successfully!" });
      setIsArgDialogOpen(false);
      argForm.reset({
        proposalId,
        content: "",
        stance: "pro",
        authorName: "",
      });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to add argument", variant: "destructive" });
    },
  });

  const voteMutation = useMutation({
    mutationFn: async (voteValue: string) => {
      const voteData = {
        proposalId,
        voterIdentifier: voterName || `anonymous-${Date.now()}`,
        voteValue: { type: "approval", value: voteValue },
      };
      return await apiRequest("POST", "/api/votes", voteData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proposals", proposalId, "consensus"] });
      toast({ title: "Success", description: "Vote recorded successfully!" });
      setIsVoteDialogOpen(false);
      setVoterName("");
    },
    onError: (error: any) => {
      if (error.message?.includes("Already voted")) {
        toast({ title: "Already Voted", description: "You have already voted on this proposal", variant: "destructive" });
      } else {
        toast({ title: "Error", description: "Failed to record vote", variant: "destructive" });
      }
    },
  });

  const voteOnArgument = useMutation({
    mutationFn: async ({ argId, increment }: { argId: number; increment: number }) => {
      return await apiRequest("POST", `/api/arguments/${argId}/vote`, { increment });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proposals", proposalId, "argument-map"] });
    },
  });

  if (!proposal || !argumentMap) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/2" />
          <div className="h-20 bg-muted rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl" data-testid="page-proposal-detail">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2" data-testid="text-proposal-title">
              {proposal.title}
            </h1>
            <p className="text-muted-foreground">{proposal.description}</p>
          </div>
          <div className="flex gap-2 ml-4 flex-shrink-0">
            <Badge 
              variant="outline" 
              className={`border ${getSectorBadgeClasses(proposal.sector || "health")}`}
            >
              {getSectorConfig(proposal.sector || "health").label}
            </Badge>
            <Badge>
              {proposal.status}
            </Badge>
          </div>
        </div>

        {/* Consensus Meter */}
        {consensus && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Consensus Meter
              </CardTitle>
              <CardDescription>Real-time community agreement</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between text-sm font-medium mb-2">
                  <span className="text-green-600 dark:text-green-400">Yes ({consensus.yesVotes})</span>
                  <span className="text-red-600 dark:text-red-400">No ({consensus.noVotes})</span>
                </div>
                <Progress value={consensus.consensusPercentage} className="h-3" />
                <div className="text-center">
                  <span className="text-2xl font-bold">
                    {consensus.consensusPercentage}% Agreement
                  </span>
                  <p className="text-sm text-muted-foreground mt-1">
                    {consensus.totalVotes} total votes
                  </p>
                </div>
                <div className="flex gap-2 justify-center">
                  <Dialog open={isVoteDialogOpen} onOpenChange={setIsVoteDialogOpen}>
                    <DialogTrigger asChild>
                      <Button data-testid="button-vote">Cast Your Vote</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Vote on Proposal</DialogTitle>
                        <DialogDescription>
                          Your vote will be recorded anonymously
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <label className="text-sm font-medium">Your Name (Optional)</label>
                          <Input
                            placeholder="Anonymous"
                            value={voterName}
                            onChange={(e) => setVoterName(e.target.value)}
                            data-testid="input-voter-name"
                          />
                        </div>
                        <div className="flex gap-4">
                          <Button
                            className="flex-1"
                            onClick={() => voteMutation.mutate("yes")}
                            disabled={voteMutation.isPending}
                            data-testid="button-vote-yes"
                          >
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Yes
                          </Button>
                          <Button
                            className="flex-1"
                            variant="outline"
                            onClick={() => voteMutation.mutate("no")}
                            disabled={voteMutation.isPending}
                            data-testid="button-vote-no"
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            No
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Argument Map */}
        <div className="mb-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold">Argument Map</h2>
          <Dialog open={isArgDialogOpen} onOpenChange={setIsArgDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-add-argument">
                <MessageSquare className="h-4 w-4 mr-2" />
                Add Argument
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Your Argument</DialogTitle>
                <DialogDescription>
                  Contribute to the deliberation with a pro or con argument
                </DialogDescription>
              </DialogHeader>
              <Form {...argForm}>
                <form onSubmit={argForm.handleSubmit((data) => createArgMutation.mutate(data))} className="space-y-4">
                  <FormField
                    control={argForm.control}
                    name="stance"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Stance</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-stance">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="pro">Pro (Support)</SelectItem>
                            <SelectItem value="con">Con (Oppose)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={argForm.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Argument</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Provide your reasoning..."
                            className="min-h-[100px]"
                            data-testid="input-argument-content"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={argForm.control}
                    name="authorName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Name (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Anonymous" data-testid="input-author-name" {...field} value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <DialogFooter>
                    <Button type="submit" disabled={createArgMutation.isPending} data-testid="button-submit-argument">
                      {createArgMutation.isPending ? "Adding..." : "Add Argument"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Pros and Cons Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Pros Column */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-1 bg-green-500 rounded" />
              <h3 className="text-xl font-semibold text-green-600 dark:text-green-400">
                Supporting Arguments ({argumentMap.pros.length})
              </h3>
            </div>
            <div className="space-y-3">
              {argumentMap.pros.map((arg: Argument) => (
                <Card key={arg.id} className="hover-elevate" data-testid={`card-argument-${arg.id}`}>
                  <CardContent className="pt-4">
                    <p className="text-sm mb-3">{arg.content}</p>
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span>{arg.authorName || "Anonymous"}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7"
                        onClick={() => voteOnArgument.mutate({ argId: arg.id, increment: 1 })}
                        data-testid={`button-upvote-${arg.id}`}
                      >
                        <ThumbsUp className="h-3 w-3 mr-1" />
                        {arg.votes}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {argumentMap.pros.length === 0 && (
                <Card className="p-8 text-center text-muted-foreground">
                  <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No supporting arguments yet</p>
                </Card>
              )}
            </div>
          </div>

          {/* Cons Column */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-1 bg-red-500 rounded" />
              <h3 className="text-xl font-semibold text-red-600 dark:text-red-400">
                Opposing Arguments ({argumentMap.cons.length})
              </h3>
            </div>
            <div className="space-y-3">
              {argumentMap.cons.map((arg: Argument) => (
                <Card key={arg.id} className="hover-elevate" data-testid={`card-argument-${arg.id}`}>
                  <CardContent className="pt-4">
                    <p className="text-sm mb-3">{arg.content}</p>
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span>{arg.authorName || "Anonymous"}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7"
                        onClick={() => voteOnArgument.mutate({ argId: arg.id, increment: 1 })}
                        data-testid={`button-upvote-${arg.id}`}
                      >
                        <ThumbsUp className="h-3 w-3 mr-1" />
                        {arg.votes}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {argumentMap.cons.length === 0 && (
                <Card className="p-8 text-center text-muted-foreground">
                  <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No opposing arguments yet</p>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
