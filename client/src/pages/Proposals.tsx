import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProposalSchema, type ProposalWithStats } from "@shared/schema";
import { z } from "zod";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Plus, TrendingUp, MessageSquare, Users, CheckCircle2, Vote, Search, Filter, X } from "lucide-react";
import { getSectorConfig, getSectorBadgeClasses } from "@/lib/sectorColors";
import EmptyState from "@/components/EmptyState";

const proposalFormSchema = insertProposalSchema.extend({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
});

type ProposalFormValues = z.infer<typeof proposalFormSchema>;

export default function Proposals() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sectorFilter, setSectorFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showFilters, setShowFilters] = useState(false);

  const { data: proposals, isLoading } = useQuery<ProposalWithStats[]>({
    queryKey: ["/api/proposals/with-stats"],
  });

  const form = useForm<ProposalFormValues>({
    resolver: zodResolver(proposalFormSchema),
    defaultValues: {
      title: "",
      description: "",
      sector: "health",
      status: "active",
      votingType: "approval",
      creatorName: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: ProposalFormValues) => {
      return await apiRequest("POST", "/api/proposals", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proposals/with-stats"] });
      toast({ title: "Success", description: "Proposal created successfully!" });
      setIsDialogOpen(false);
      form.reset();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create proposal", variant: "destructive" });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20";
      case "closed": return "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20";
      case "implemented": return "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20";
      default: return "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20";
    }
  };

  const getConsensusColor = (percentage: number) => {
    if (percentage >= 70) return "text-green-600 dark:text-green-400";
    if (percentage >= 40) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const filteredProposals = proposals?.filter(proposal => {
    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const matchesTitle = proposal.title.toLowerCase().includes(searchLower);
      const matchesDescription = proposal.description.toLowerCase().includes(searchLower);
      if (!matchesTitle && !matchesDescription) {
        return false;
      }
    }

    // Sector filter
    if (sectorFilter && sectorFilter !== 'all') {
      if (proposal.sector !== sectorFilter) {
        return false;
      }
    }

    // Status filter
    if (statusFilter && statusFilter !== 'all') {
      if (proposal.status !== statusFilter) {
        return false;
      }
    }

    return true;
  }) || [];

  return (
    <div className="container mx-auto p-6 max-w-7xl" data-testid="page-proposals">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-3xl font-bold mb-2" data-testid="text-page-title">
              Community Proposals
            </h1>
            <p className="text-muted-foreground">
              Shape your community's future—deliberate on proposals, weigh evidence, and make decisions together democratically.
            </p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-proposal">
                <Plus className="h-4 w-4 mr-2" />
                New Proposal
              </Button>
            </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Create New Proposal</DialogTitle>
              <DialogDescription>
                Submit a policy proposal for community deliberation and voting.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Proposal Title</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Expand bike lane network in downtown"
                          data-testid="input-proposal-title"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Provide details about your proposal, including rationale and expected impact..."
                          className="min-h-[120px]"
                          data-testid="input-proposal-description"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="sector"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sector</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-sector">
                            <SelectValue placeholder="Select sector" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="health">Health</SelectItem>
                          <SelectItem value="food_security">Food Security</SelectItem>
                          <SelectItem value="agriculture">Agriculture</SelectItem>
                          <SelectItem value="education">Education</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="votingType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Voting Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-voting-type">
                            <SelectValue placeholder="Select voting type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="approval">Approval (Yes/No)</SelectItem>
                          <SelectItem value="ranked">Ranked Choice</SelectItem>
                          <SelectItem value="pairwise">Pairwise Comparison</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="creatorName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Your Name (Optional)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Anonymous"
                          data-testid="input-creator-name"
                          {...field}
                          value={field.value || ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsDialogOpen(false)}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createMutation.isPending}
                    data-testid="button-submit"
                  >
                    {createMutation.isPending ? "Creating..." : "Create Proposal"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search proposals..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search-proposals"
            />
          </div>

          <div className="flex gap-2 items-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              data-testid="button-toggle-filters"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filters
              {(sectorFilter !== 'all' || statusFilter !== 'all') && (
                <Badge variant="secondary" className="ml-2">{[sectorFilter !== 'all', statusFilter !== 'all'].filter(Boolean).length}</Badge>
              )}
            </Button>
          </div>
        </div>

        {showFilters && (
          <div className="mt-4 p-4 border rounded-lg bg-muted/30 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label htmlFor="sector-filter" className="text-sm font-medium">
                  Sector
                </label>
                <Select value={sectorFilter} onValueChange={setSectorFilter}>
                  <SelectTrigger id="sector-filter" data-testid="select-sector-filter">
                    <SelectValue placeholder="All sectors" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All sectors</SelectItem>
                    <SelectItem value="health">Health</SelectItem>
                    <SelectItem value="food_security">Food Security</SelectItem>
                    <SelectItem value="agriculture">Agriculture</SelectItem>
                    <SelectItem value="education">Education</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label htmlFor="status-filter" className="text-sm font-medium">
                  Status
                </label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger id="status-filter" data-testid="select-status-filter">
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                    <SelectItem value="implemented">Implemented</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {(sectorFilter !== 'all' || statusFilter !== 'all' || searchTerm) && (
              <div className="pt-4 border-t">
                <p className="text-sm font-medium mb-2">Active Filters:</p>
                <div className="flex flex-wrap gap-2">
                  {searchTerm && (
                    <Badge variant="secondary" data-testid="badge-active-filter-search">
                      Search: {searchTerm}
                      <X 
                        className="w-3 h-3 ml-1 cursor-pointer" 
                        onClick={() => setSearchTerm('')}
                      />
                    </Badge>
                  )}
                  {sectorFilter !== 'all' && (
                    <Badge variant="secondary" data-testid="badge-active-filter-sector">
                      Sector: {sectorFilter === 'health' ? 'Health' : sectorFilter === 'food_security' ? 'Food Security' : sectorFilter === 'agriculture' ? 'Agriculture' : 'Education'}
                      <X 
                        className="w-3 h-3 ml-1 cursor-pointer" 
                        onClick={() => setSectorFilter('all')}
                      />
                    </Badge>
                  )}
                  {statusFilter !== 'all' && (
                    <Badge variant="secondary" data-testid="badge-active-filter-status">
                      Status: {statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
                      <X 
                        className="w-3 h-3 ml-1 cursor-pointer" 
                        onClick={() => setStatusFilter('all')}
                      />
                    </Badge>
                  )}
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSectorFilter('all');
                  setStatusFilter('all');
                  setSearchTerm('');
                }}
                data-testid="button-clear-filters"
              >
                Clear all filters
              </Button>
            </div>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-muted rounded w-3/4 mb-2" />
                <div className="h-4 bg-muted rounded w-1/2" />
              </CardHeader>
              <CardContent>
                <div className="h-20 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredProposals.length > 0 ? (
        <>
          <div className="mb-4">
            <p className="text-sm text-muted-foreground" data-testid="text-proposals-count">
              Showing {filteredProposals.length} {filteredProposals.length === 1 ? 'proposal' : 'proposals'}
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredProposals.map((proposal) => (
            <Card
              key={proposal.id}
              className="hover-elevate cursor-pointer"
              onClick={() => setLocation(`/proposals/${proposal.id}`)}
              data-testid={`card-proposal-${proposal.id}`}
            >
              <CardHeader>
                <div className="flex justify-between items-start gap-2 mb-2">
                  <CardTitle className="text-lg line-clamp-2">{proposal.title}</CardTitle>
                  <div className="flex gap-2 flex-shrink-0">
                    <Badge 
                      variant="outline" 
                      className={`text-xs border ${getSectorBadgeClasses(proposal.sector || "health")}`}
                    >
                      {getSectorConfig(proposal.sector || "health").label}
                    </Badge>
                    <Badge className={getStatusColor(proposal.status)} variant="outline">
                      {proposal.status}
                    </Badge>
                  </div>
                </div>
                <CardDescription className="line-clamp-2">
                  {proposal.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <MessageSquare className="h-4 w-4" />
                    <span>{proposal.totalArguments} arguments</span>
                  </div>
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{proposal.totalVotes} votes</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t">
                  <span className="text-sm text-muted-foreground">Consensus</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-lg font-bold ${getConsensusColor(proposal.consensusPercentage)}`}>
                      {proposal.consensusPercentage}%
                    </span>
                    {proposal.consensusPercentage >= 70 && (
                      <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                    )}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="text-xs text-muted-foreground">
                {proposal.creatorName && `Proposed by ${proposal.creatorName}`}
              </CardFooter>
            </Card>
            ))}
          </div>
        </>
      ) : proposals && proposals.length > 0 ? (
        <Card className="p-8 text-center">
          <p className="text-muted-foreground">
            No proposals match your search and filters. Try adjusting your criteria.
          </p>
        </Card>
      ) : (
        <EmptyState
          icon={Vote}
          title="No Proposals Yet"
          description="Shape your community's future through democratic deliberation. Create a proposal to gather diverse perspectives, engage in structured debate, and make collective decisions on important policy issues."
          primaryAction={{
            label: "Submit Policy Issue First",
            href: "/submit"
          }}
          secondaryAction={{
            label: "Learn About NodePulse",
            href: "/about"
          }}
          iconColor="text-purple-600"
        />
      )}
    </div>
  );
}
