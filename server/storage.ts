import { db } from "./db";
import { 
  feedback, 
  feedbackSources, 
  insights, 
  consent,
  proposals,
  proposalArguments,
  argLinks,
  votes,
  deliberationRooms,
  roomMessages,
  type Feedback,
  type FeedbackSource,
  type Insight,
  type Consent,
  type InsertFeedback,
  type InsertFeedbackSource,
  type InsertInsight,
  type InsertConsent,
  type DashboardStats,
  type SentimentSummary,
  type RegionalStats,
  type TopicCount,
  type Proposal,
  type InsertProposal,
  type Argument,
  type InsertArgument,
  type ArgLink,
  type InsertArgLink,
  type Vote,
  type InsertVote,
  type DeliberationRoom,
  type InsertDeliberationRoom,
  type RoomMessage,
  type InsertRoomMessage,
  type ConsensusMeter,
  type ArgumentMap,
  type ProposalWithStats
} from "@shared/schema";
import { eq, desc, sql, and, inArray, or } from "drizzle-orm";

export interface IStorage {
  // Feedback Sources
  createFeedbackSource(source: InsertFeedbackSource): Promise<FeedbackSource>;
  getFeedbackSources(): Promise<FeedbackSource[]>;
  getFeedbackSource(id: number): Promise<FeedbackSource | undefined>;
  updateFeedbackSourceStatus(id: number, active: number): Promise<void>;

  // Feedback
  createFeedback(feedbackData: InsertFeedback): Promise<Feedback>;
  getFeedback(id: number): Promise<Feedback | undefined>;
  getAllFeedback(limit?: number): Promise<Feedback[]>;
  getUnprocessedFeedback(): Promise<Feedback[]>;
  updateFeedbackAnalysis(id: number, sentiment: string, sentimentScore: number, topics: string[]): Promise<void>;
  markFeedbackProcessed(id: number): Promise<void>;
  getFeedbackByRegion(region: string): Promise<Feedback[]>;

  // Insights
  createInsight(insightData: InsertInsight): Promise<Insight>;
  getInsightsByFeedback(feedbackId: number): Promise<Insight[]>;
  getAllInsights(): Promise<Insight[]>;

  // Consent
  createConsent(consentData: InsertConsent): Promise<Consent>;
  getConsentByFeedback(feedbackId: number): Promise<Consent[]>;

  // Analytics
  getDashboardStats(): Promise<DashboardStats>;
  getSentimentDistribution(): Promise<SentimentSummary>;
  getRegionalStats(): Promise<RegionalStats[]>;
  getTopTopics(limit?: number): Promise<TopicCount[]>;

  // NodePulse - Proposals
  createProposal(proposalData: InsertProposal): Promise<Proposal>;
  getProposal(id: number): Promise<Proposal | undefined>;
  getAllProposals(status?: string): Promise<Proposal[]>;
  getProposalsWithStats(): Promise<ProposalWithStats[]>;
  updateProposalStatus(id: number, status: string): Promise<void>;

  // NodePulse - Arguments
  createArgument(argumentData: InsertArgument): Promise<Argument>;
  getArgumentsByProposal(proposalId: number): Promise<Argument[]>;
  getArgumentMap(proposalId: number): Promise<ArgumentMap>;
  voteOnArgument(argumentId: number, increment: number): Promise<void>;

  // NodePulse - Argument Links
  createArgLink(linkData: InsertArgLink): Promise<ArgLink>;
  getArgLinksByProposal(proposalId: number): Promise<ArgLink[]>;

  // NodePulse - Votes
  createVote(voteData: InsertVote): Promise<Vote>;
  getVotesByProposal(proposalId: number): Promise<Vote[]>;
  getConsensusMeter(proposalId: number): Promise<ConsensusMeter>;
  hasVoted(proposalId: number, voterIdentifier: string): Promise<boolean>;

  // NodePulse - Deliberation Rooms
  createDeliberationRoom(roomData: InsertDeliberationRoom): Promise<DeliberationRoom>;
  getDeliberationRoom(id: number): Promise<DeliberationRoom | undefined>;
  getAllDeliberationRooms(status?: string): Promise<DeliberationRoom[]>;
  updateRoomStatus(id: number, status: string): Promise<void>;
  updateRoomSummary(id: number, summary: string): Promise<void>;

  // NodePulse - Room Messages
  createRoomMessage(messageData: InsertRoomMessage): Promise<RoomMessage>;
  getMessagesByRoom(roomId: number): Promise<RoomMessage[]>;
}

export class DatabaseStorage implements IStorage {
  // Feedback Sources
  async createFeedbackSource(source: InsertFeedbackSource): Promise<FeedbackSource> {
    const [newSource] = await db.insert(feedbackSources).values(source).returning();
    return newSource;
  }

  async getFeedbackSources(): Promise<FeedbackSource[]> {
    return await db.select().from(feedbackSources);
  }

  async getFeedbackSource(id: number): Promise<FeedbackSource | undefined> {
    const [source] = await db.select().from(feedbackSources).where(eq(feedbackSources.id, id));
    return source;
  }

  async updateFeedbackSourceStatus(id: number, active: number): Promise<void> {
    await db.update(feedbackSources).set({ active }).where(eq(feedbackSources.id, id));
  }

  // Feedback
  async createFeedback(feedbackData: InsertFeedback): Promise<Feedback> {
    const [newFeedback] = await db.insert(feedback).values(feedbackData).returning();
    return newFeedback;
  }

  async getFeedback(id: number): Promise<Feedback | undefined> {
    const [item] = await db.select().from(feedback).where(eq(feedback.id, id));
    return item;
  }

  async getAllFeedback(limit: number = 100): Promise<Feedback[]> {
    return await db.select().from(feedback).orderBy(desc(feedback.createdAt)).limit(limit);
  }

  async getUnprocessedFeedback(): Promise<Feedback[]> {
    return await db.select().from(feedback).where(eq(feedback.processed, 0));
  }

  async updateFeedbackAnalysis(
    id: number,
    sentiment: string,
    sentimentScore: number,
    topics: string[]
  ): Promise<void> {
    await db
      .update(feedback)
      .set({ sentiment, sentimentScore, topics })
      .where(eq(feedback.id, id));
  }

  async markFeedbackProcessed(id: number): Promise<void> {
    await db.update(feedback).set({ processed: 1 }).where(eq(feedback.id, id));
  }

  async getFeedbackByRegion(region: string): Promise<Feedback[]> {
    return await db.select().from(feedback).where(eq(feedback.region, region));
  }

  // Insights
  async createInsight(insightData: InsertInsight): Promise<Insight> {
    const [newInsight] = await db.insert(insights).values(insightData).returning();
    return newInsight;
  }

  async getInsightsByFeedback(feedbackId: number): Promise<Insight[]> {
    return await db.select().from(insights).where(eq(insights.feedbackId, feedbackId));
  }

  async getAllInsights(): Promise<Insight[]> {
    return await db.select().from(insights).orderBy(desc(insights.createdAt));
  }

  // Consent
  async createConsent(consentData: InsertConsent): Promise<Consent> {
    const [newConsent] = await db.insert(consent).values(consentData).returning();
    return newConsent;
  }

  async getConsentByFeedback(feedbackId: number): Promise<Consent[]> {
    return await db.select().from(consent).where(eq(consent.feedbackId, feedbackId));
  }

  // Analytics
  async getDashboardStats(): Promise<DashboardStats> {
    const allFeedback = await this.getAllFeedback(1000);
    const processedFeedback = allFeedback.filter(f => f.processed === 1);
    
    const sentimentDistribution = await this.getSentimentDistribution();
    const topRegions = await this.getRegionalStats();
    const topTopics = await this.getTopTopics(10);
    const recentFeedback = allFeedback.slice(0, 20);

    const avgSentiment = processedFeedback.length > 0
      ? processedFeedback.reduce((sum, f) => sum + (f.sentimentScore || 0), 0) / processedFeedback.length
      : 0;

    return {
      totalFeedback: allFeedback.length,
      processedFeedback: processedFeedback.length,
      avgSentiment: Math.round(avgSentiment),
      sentimentDistribution,
      topRegions,
      topTopics,
      recentFeedback,
    };
  }

  async getSentimentDistribution(): Promise<SentimentSummary> {
    const allFeedback = await db
      .select()
      .from(feedback)
      .where(eq(feedback.processed, 1));

    const positive = allFeedback.filter((f: Feedback) => f.sentiment === 'positive').length;
    const neutral = allFeedback.filter((f: Feedback) => f.sentiment === 'neutral').length;
    const negative = allFeedback.filter((f: Feedback) => f.sentiment === 'negative').length;

    return {
      positive,
      neutral,
      negative,
      total: allFeedback.length,
    };
  }

  async getRegionalStats(): Promise<RegionalStats[]> {
    const allFeedback = await db
      .select()
      .from(feedback)
      .where(and(eq(feedback.processed, 1), sql`${feedback.region} IS NOT NULL`));

    const regionMap = new Map<string, { count: number; totalSentiment: number }>();

    allFeedback.forEach((f: Feedback) => {
      if (!f.region) return;
      
      const existing = regionMap.get(f.region) || { count: 0, totalSentiment: 0 };
      regionMap.set(f.region, {
        count: existing.count + 1,
        totalSentiment: existing.totalSentiment + (f.sentimentScore || 0),
      });
    });

    return Array.from(regionMap.entries())
      .map(([region, data]) => ({
        region,
        count: data.count,
        avgSentiment: Math.round(data.totalSentiment / data.count),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  async getTopTopics(limit: number = 10): Promise<TopicCount[]> {
    const allFeedback = await db
      .select()
      .from(feedback)
      .where(and(eq(feedback.processed, 1), sql`${feedback.topics} IS NOT NULL`));

    const topicMap = new Map<string, number>();

    allFeedback.forEach((f: Feedback) => {
      if (!f.topics || !Array.isArray(f.topics)) return;
      f.topics.forEach((topic: string) => {
        topicMap.set(topic, (topicMap.get(topic) || 0) + 1);
      });
    });

    return Array.from(topicMap.entries())
      .map(([topic, count]) => ({ topic, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }

  // NodePulse - Proposals
  async createProposal(proposalData: InsertProposal): Promise<Proposal> {
    const [newProposal] = await db.insert(proposals).values(proposalData).returning();
    return newProposal;
  }

  async getProposal(id: number): Promise<Proposal | undefined> {
    const [proposal] = await db.select().from(proposals).where(eq(proposals.id, id));
    return proposal;
  }

  async getAllProposals(status?: string): Promise<Proposal[]> {
    if (status) {
      return await db.select().from(proposals).where(eq(proposals.status, status)).orderBy(desc(proposals.createdAt));
    }
    return await db.select().from(proposals).orderBy(desc(proposals.createdAt));
  }

  async getProposalsWithStats(): Promise<ProposalWithStats[]> {
    const allProposals = await this.getAllProposals();
    
    const proposalsWithStats = await Promise.all(
      allProposals.map(async (proposal) => {
        const args = await this.getArgumentsByProposal(proposal.id);
        const proposalVotes = await this.getVotesByProposal(proposal.id);
        const consensus = await this.getConsensusMeter(proposal.id);
        
        return {
          ...proposal,
          totalArguments: args.length,
          totalVotes: proposalVotes.length,
          consensusPercentage: consensus.consensusPercentage,
        };
      })
    );
    
    return proposalsWithStats;
  }

  async updateProposalStatus(id: number, status: string): Promise<void> {
    await db.update(proposals).set({ status }).where(eq(proposals.id, id));
  }

  // NodePulse - Arguments
  async createArgument(argumentData: InsertArgument): Promise<Argument> {
    const [newArgument] = await db.insert(proposalArguments).values(argumentData).returning();
    return newArgument;
  }

  async getArgumentsByProposal(proposalId: number): Promise<Argument[]> {
    return await db.select().from(proposalArguments).where(eq(proposalArguments.proposalId, proposalId)).orderBy(desc(proposalArguments.votes));
  }

  async getArgumentMap(proposalId: number): Promise<ArgumentMap> {
    const args = await this.getArgumentsByProposal(proposalId);
    const links = await this.getArgLinksByProposal(proposalId);
    
    return {
      proposalId,
      pros: args.filter(arg => arg.stance === 'pro'),
      cons: args.filter(arg => arg.stance === 'con'),
      links,
    };
  }

  async voteOnArgument(argumentId: number, increment: number): Promise<void> {
    const [arg] = await db.select().from(proposalArguments).where(eq(proposalArguments.id, argumentId));
    if (arg) {
      await db.update(proposalArguments).set({ votes: arg.votes + increment }).where(eq(proposalArguments.id, argumentId));
    }
  }

  // NodePulse - Argument Links
  async createArgLink(linkData: InsertArgLink): Promise<ArgLink> {
    // Validate that both arguments belong to the same proposal
    const [sourceArg] = await db.select().from(proposalArguments).where(eq(proposalArguments.id, linkData.sourceArgId));
    const [targetArg] = await db.select().from(proposalArguments).where(eq(proposalArguments.id, linkData.targetArgId));
    
    if (!sourceArg || !targetArg) {
      throw new Error("One or both arguments not found");
    }
    
    if (sourceArg.proposalId !== targetArg.proposalId) {
      throw new Error("Arguments must belong to the same proposal");
    }
    
    const [newLink] = await db.insert(argLinks).values(linkData).returning();
    return newLink;
  }

  async getArgLinksByProposal(proposalId: number): Promise<ArgLink[]> {
    const args = await this.getArgumentsByProposal(proposalId);
    const argIds = args.map(arg => arg.id);
    
    if (argIds.length === 0) return [];
    
    return await db.select().from(argLinks).where(
      or(
        inArray(argLinks.sourceArgId, argIds),
        inArray(argLinks.targetArgId, argIds)
      )
    );
  }

  // NodePulse - Votes
  async createVote(voteData: InsertVote): Promise<Vote> {
    const [newVote] = await db.insert(votes).values(voteData).returning();
    return newVote;
  }

  async getVotesByProposal(proposalId: number): Promise<Vote[]> {
    return await db.select().from(votes).where(eq(votes.proposalId, proposalId));
  }

  async getConsensusMeter(proposalId: number): Promise<ConsensusMeter> {
    const proposalVotes = await this.getVotesByProposal(proposalId);
    
    let yesVotes = 0;
    let noVotes = 0;
    
    proposalVotes.forEach(vote => {
      const voteValue = vote.voteValue as { type: string; value: string };
      if (voteValue.type === 'approval') {
        if (voteValue.value === 'yes') yesVotes++;
        if (voteValue.value === 'no') noVotes++;
      }
    });
    
    const totalVotes = yesVotes + noVotes;
    const consensusPercentage = totalVotes > 0 ? Math.round((yesVotes / totalVotes) * 100) : 0;
    
    return {
      proposalId,
      totalVotes,
      yesVotes,
      noVotes,
      consensusPercentage,
    };
  }

  async hasVoted(proposalId: number, voterIdentifier: string): Promise<boolean> {
    const [vote] = await db.select().from(votes).where(
      and(eq(votes.proposalId, proposalId), eq(votes.voterIdentifier, voterIdentifier))
    );
    return !!vote;
  }

  // NodePulse - Deliberation Rooms
  async createDeliberationRoom(roomData: InsertDeliberationRoom): Promise<DeliberationRoom> {
    const [newRoom] = await db.insert(deliberationRooms).values(roomData).returning();
    return newRoom;
  }

  async getDeliberationRoom(id: number): Promise<DeliberationRoom | undefined> {
    const [room] = await db.select().from(deliberationRooms).where(eq(deliberationRooms.id, id));
    return room;
  }

  async getAllDeliberationRooms(status?: string): Promise<DeliberationRoom[]> {
    if (status) {
      return await db.select().from(deliberationRooms).where(eq(deliberationRooms.status, status)).orderBy(desc(deliberationRooms.startTime));
    }
    return await db.select().from(deliberationRooms).orderBy(desc(deliberationRooms.startTime));
  }

  async updateRoomStatus(id: number, status: string): Promise<void> {
    await db.update(deliberationRooms).set({ status }).where(eq(deliberationRooms.id, id));
  }

  async updateRoomSummary(id: number, summary: string): Promise<void> {
    await db.update(deliberationRooms).set({ summary }).where(eq(deliberationRooms.id, id));
  }

  // NodePulse - Room Messages
  async createRoomMessage(messageData: InsertRoomMessage): Promise<RoomMessage> {
    const [newMessage] = await db.insert(roomMessages).values(messageData).returning();
    return newMessage;
  }

  async getMessagesByRoom(roomId: number): Promise<RoomMessage[]> {
    return await db.select().from(roomMessages).where(eq(roomMessages.roomId, roomId)).orderBy(desc(roomMessages.createdAt));
  }
}

export const storage = new DatabaseStorage();
