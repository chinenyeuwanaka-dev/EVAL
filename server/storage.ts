import { db } from "./db";
import { 
  feedback, 
  feedbackSources, 
  insights, 
  consent,
  indicatorFacts,
  evaluationDocuments,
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
  type IndicatorFact,
  type InsertIndicatorFact,
  type EvaluationDocument,
  type InsertEvaluationDocument,
  type DashboardStats,
  type SentimentSummary,
  type RegionalStats,
  type TopicCount,
  type IndicatorFilters,
  type IndicatorResult,
  type MEIndicators,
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
  updateFeedbackAnalysis(id: number, sentiment: string, sentimentScore: number, topics: string[], intent: string): Promise<void>;
  markFeedbackProcessed(id: number): Promise<void>;
  getFeedbackByRegion(region: string): Promise<Feedback[]>;
  // M&E: Update feedback status for tracking metrics
  updateFeedbackResponse(id: number, firstResponseAt: Date): Promise<void>;
  updateFeedbackResolution(id: number, resolvedAt: Date, satisfactionScore?: number): Promise<void>;
  updateFeedbackStatus(id: number, status: string): Promise<void>;

  // Insights
  createInsight(insightData: InsertInsight): Promise<Insight>;
  getInsightsByFeedback(feedbackId: number): Promise<Insight[]>;
  getAllInsights(): Promise<Insight[]>;

  // Consent
  createConsent(consentData: InsertConsent): Promise<Consent>;
  getConsentByFeedback(feedbackId: number): Promise<Consent[]>;

  // Analytics
  getDashboardStats(): Promise<DashboardStats>;
  getSentimentDistribution(periodStart?: Date, periodEnd?: Date): Promise<SentimentSummary>;
  getRegionalStats(periodStart?: Date, periodEnd?: Date): Promise<RegionalStats[]>;
  getTopTopics(limit?: number, periodStart?: Date, periodEnd?: Date): Promise<TopicCount[]>;

  // M&E: Indicator calculation methods
  calculateIndicators(filters: IndicatorFilters): Promise<MEIndicators>;
  saveIndicatorFact(fact: InsertIndicatorFact): Promise<IndicatorFact>;
  getIndicatorFacts(filters: IndicatorFilters): Promise<IndicatorFact[]>;
  getIndicatorFactsPaginated(indicatorCode: string, page: number, limit: number, filters?: IndicatorFilters): Promise<{ facts: IndicatorFact[]; total: number }>;

  // M&E: Evaluation Documents
  createEvaluationDocument(docData: InsertEvaluationDocument): Promise<EvaluationDocument>;
  getEvaluationDocuments(status?: string, documentType?: string): Promise<EvaluationDocument[]>;
  deleteEvaluationDocument(id: number): Promise<void>;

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
    topics: string[],
    intent: string
  ): Promise<void> {
    await db
      .update(feedback)
      .set({ sentiment, sentimentScore, topics, intent })
      .where(eq(feedback.id, id));
  }

  async markFeedbackProcessed(id: number): Promise<void> {
    await db.update(feedback).set({ processed: 1 }).where(eq(feedback.id, id));
  }

  async getFeedbackByRegion(region: string): Promise<Feedback[]> {
    return await db.select().from(feedback).where(eq(feedback.region, region));
  }

  // M&E: Update feedback status for tracking metrics
  async updateFeedbackResponse(id: number, firstResponseAt: Date): Promise<void> {
    await db
      .update(feedback)
      .set({ firstResponseAt, resolutionStatus: "responded" })
      .where(eq(feedback.id, id));
  }

  async updateFeedbackResolution(id: number, resolvedAt: Date, satisfactionScore?: number): Promise<void> {
    await db
      .update(feedback)
      .set({ 
        resolvedAt, 
        resolutionStatus: "resolved",
        satisfactionScore: satisfactionScore ?? null
      })
      .where(eq(feedback.id, id));
  }

  async updateFeedbackStatus(id: number, status: string): Promise<void> {
    await db
      .update(feedback)
      .set({ resolutionStatus: status })
      .where(eq(feedback.id, id));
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

  async getSentimentDistribution(periodStart?: Date, periodEnd?: Date): Promise<SentimentSummary> {
    const conditions: any[] = [eq(feedback.processed, 1)];
    
    if (periodStart) conditions.push(sql`${feedback.createdAt} >= ${periodStart}`);
    if (periodEnd) conditions.push(sql`${feedback.createdAt} <= ${periodEnd}`);

    const allFeedback = await db
      .select()
      .from(feedback)
      .where(conditions.length === 1 ? conditions[0] : and(...conditions));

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

  async getRegionalStats(periodStart?: Date, periodEnd?: Date): Promise<RegionalStats[]> {
    const conditions: any[] = [
      eq(feedback.processed, 1),
      sql`${feedback.region} IS NOT NULL`
    ];
    
    if (periodStart) conditions.push(sql`${feedback.createdAt} >= ${periodStart}`);
    if (periodEnd) conditions.push(sql`${feedback.createdAt} <= ${periodEnd}`);

    const allFeedback = await db
      .select()
      .from(feedback)
      .where(and(...conditions));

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

  async getTopTopics(limit: number = 10, periodStart?: Date, periodEnd?: Date): Promise<TopicCount[]> {
    const conditions: any[] = [
      eq(feedback.processed, 1),
      sql`${feedback.topics} IS NOT NULL`
    ];
    
    if (periodStart) conditions.push(sql`${feedback.createdAt} >= ${periodStart}`);
    if (periodEnd) conditions.push(sql`${feedback.createdAt} <= ${periodEnd}`);

    const allFeedback = await db
      .select()
      .from(feedback)
      .where(and(...conditions));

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

  // M&E: Indicator Calculation Methods
  
  /**
   * Calculate all M&E indicators with optional filtering
   * ENG-01: Feedback volume (unique count)
   * ENG-02: Actionable feedback rate (% request/complaint/suggestion)
   * EFF-01: Avg time to first response (minutes)
   * RES-01: Resolution rate within SLA (%)
   * RES-02: Resolution quality score (avg satisfaction or sentiment proxy)
   */
  async calculateIndicators(filters: IndicatorFilters): Promise<MEIndicators> {
    const now = new Date();
    const periodStart = filters.periodStart || new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); // Default: 30 days ago
    const periodEnd = filters.periodEnd || now;

    // Build WHERE conditions based on filters
    const conditions: any[] = [
      sql`${feedback.createdAt} >= ${periodStart}`,
      sql`${feedback.createdAt} <= ${periodEnd}`,
    ];

    if (filters.region) conditions.push(eq(feedback.region, filters.region));
    if (filters.gender) conditions.push(sql`${feedback.demographic}->>'gender' = ${filters.gender}`);
    if (filters.ageGroup) conditions.push(sql`${feedback.demographic}->>'ageGroup' = ${filters.ageGroup}`);
    if (filters.topic) conditions.push(sql`${filters.topic} = ANY(${feedback.topics})`);
    
    // For channel filter, join with sources
    let baseQuery = db.select().from(feedback);
    if (filters.channel) {
      const sourcesWithChannel = await db
        .select()
        .from(feedbackSources)
        .where(eq(feedbackSources.type, filters.channel));
      const sourceIds = sourcesWithChannel.map(s => s.id);
      if (sourceIds.length > 0) {
        conditions.push(inArray(feedback.sourceId, sourceIds));
      }
    }

    const filteredFeedback = await baseQuery.where(and(...conditions));

    // ENG-01: Unique feedback volume
    const feedbackVolume: IndicatorResult = {
      code: 'ENG-01',
      name: 'Unique Feedback Volume',
      value: filteredFeedback.length,
      unit: 'count',
      filters,
      metadata: { sampleSize: filteredFeedback.length },
      computedAt: now,
    };

    // ENG-02: Actionable feedback rate
    const actionableIntents = ['request', 'complaint', 'suggestion'];
    const actionableFeedback = filteredFeedback.filter(f => 
      f.intent && actionableIntents.includes(f.intent)
    );
    const actionableRate: IndicatorResult = {
      code: 'ENG-02',
      name: 'Actionable Feedback Rate',
      value: filteredFeedback.length > 0 
        ? Math.round((actionableFeedback.length / filteredFeedback.length) * 100)
        : 0,
      unit: 'percentage',
      filters,
      metadata: { 
        total: filteredFeedback.length,
        actionable: actionableFeedback.length,
      },
      computedAt: now,
    };

    // EFF-01: Average time to first response (in minutes)
    const respondedFeedback = filteredFeedback.filter(f => f.firstResponseAt);
    let avgResponseMinutes = 0;
    if (respondedFeedback.length > 0) {
      const totalMinutes = respondedFeedback.reduce((sum, f) => {
        const created = new Date(f.createdAt).getTime();
        const responded = new Date(f.firstResponseAt!).getTime();
        return sum + ((responded - created) / 1000 / 60); // Convert ms to minutes
      }, 0);
      avgResponseMinutes = Math.round(totalMinutes / respondedFeedback.length);
    }
    const avgResponseTime: IndicatorResult = {
      code: 'EFF-01',
      name: 'Average Time to First Response',
      value: avgResponseMinutes,
      unit: 'minutes',
      filters,
      metadata: { 
        responded: respondedFeedback.length,
        total: filteredFeedback.length,
      },
      computedAt: now,
    };

    // RES-01: Resolution rate within SLA
    const resolvedFeedback = filteredFeedback.filter(f => f.resolvedAt);
    const resolvedWithinSLA = resolvedFeedback.filter(f => {
      const created = new Date(f.createdAt).getTime();
      const resolved = new Date(f.resolvedAt!).getTime();
      const actualMinutes = (resolved - created) / 1000 / 60;
      const slaTarget = f.slaTargetMinutes || 1440; // Default 24 hours
      return actualMinutes <= slaTarget;
    });
    const slaComplianceRate: IndicatorResult = {
      code: 'RES-01',
      name: 'Resolution Rate Within SLA',
      value: resolvedFeedback.length > 0
        ? Math.round((resolvedWithinSLA.length / resolvedFeedback.length) * 100)
        : 0,
      unit: 'percentage',
      filters,
      metadata: { 
        resolved: resolvedFeedback.length,
        withinSLA: resolvedWithinSLA.length,
      },
      computedAt: now,
    };

    // RES-02: Resolution quality score (satisfaction or sentiment proxy)
    const feedbackWithQuality = filteredFeedback.filter(f => 
      f.satisfactionScore !== null && f.satisfactionScore !== undefined ||
      (f.sentimentScore !== null && f.sentimentScore !== undefined)
    );
    let avgQuality = 0;
    if (feedbackWithQuality.length > 0) {
      const totalQuality = feedbackWithQuality.reduce((sum, f) => {
        // Use satisfactionScore if available, else map sentiment score (-100 to 100) to (0 to 100)
        const score = f.satisfactionScore ?? ((f.sentimentScore || 0) + 100) / 2;
        return sum + score;
      }, 0);
      avgQuality = Math.round(totalQuality / feedbackWithQuality.length);
    }
    const qualityScore: IndicatorResult = {
      code: 'RES-02',
      name: 'Resolution Quality Score',
      value: avgQuality,
      unit: 'score',
      filters,
      metadata: { 
        withQualityData: feedbackWithQuality.length,
        total: filteredFeedback.length,
      },
      computedAt: now,
    };

    return {
      feedbackVolume,
      actionableRate,
      avgResponseTime,
      slaComplianceRate,
      qualityScore,
    };
  }

  async saveIndicatorFact(fact: InsertIndicatorFact): Promise<IndicatorFact> {
    const [saved] = await db.insert(indicatorFacts).values(fact).returning();
    return saved;
  }

  async getIndicatorFacts(filters: IndicatorFilters): Promise<IndicatorFact[]> {
    const conditions: any[] = [];
    
    if (filters.gender) conditions.push(eq(indicatorFacts.gender, filters.gender));
    if (filters.ageGroup) conditions.push(eq(indicatorFacts.ageGroup, filters.ageGroup));
    if (filters.region) conditions.push(eq(indicatorFacts.region, filters.region));
    if (filters.channel) conditions.push(eq(indicatorFacts.channel, filters.channel));
    if (filters.topic) conditions.push(eq(indicatorFacts.topic, filters.topic));
    if (filters.periodStart) conditions.push(sql`${indicatorFacts.periodStart} >= ${filters.periodStart}`);
    if (filters.periodEnd) conditions.push(sql`${indicatorFacts.periodEnd} <= ${filters.periodEnd}`);

    if (conditions.length > 0) {
      return await db.select().from(indicatorFacts).where(and(...conditions)).orderBy(desc(indicatorFacts.computedAt));
    }
    
    return await db.select().from(indicatorFacts).orderBy(desc(indicatorFacts.computedAt)).limit(100);
  }

  async getIndicatorFactsPaginated(
    indicatorCode: string, 
    page: number = 1, 
    limit: number = 20, 
    filters?: IndicatorFilters
  ): Promise<{ facts: IndicatorFact[]; total: number }> {
    const conditions: any[] = [eq(indicatorFacts.indicatorCode, indicatorCode)];
    
    if (filters?.gender) conditions.push(eq(indicatorFacts.gender, filters.gender));
    if (filters?.ageGroup) conditions.push(eq(indicatorFacts.ageGroup, filters.ageGroup));
    if (filters?.region) conditions.push(eq(indicatorFacts.region, filters.region));
    if (filters?.channel) conditions.push(eq(indicatorFacts.channel, filters.channel));
    if (filters?.topic) conditions.push(eq(indicatorFacts.topic, filters.topic));
    if (filters?.periodStart) conditions.push(sql`${indicatorFacts.periodStart} >= ${filters.periodStart}`);
    if (filters?.periodEnd) conditions.push(sql`${indicatorFacts.periodEnd} <= ${filters.periodEnd}`);

    const whereClause = conditions.length === 1 ? conditions[0] : and(...conditions);
    
    // Get total count
    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(indicatorFacts)
      .where(whereClause);
    const total = Number(countResult[0]?.count || 0);

    // Get paginated results
    const offset = (page - 1) * limit;
    const facts = await db
      .select()
      .from(indicatorFacts)
      .where(whereClause)
      .orderBy(desc(indicatorFacts.computedAt))
      .limit(limit)
      .offset(offset);

    return { facts, total };
  }

  // M&E - Evaluation Documents
  async createEvaluationDocument(docData: InsertEvaluationDocument): Promise<EvaluationDocument> {
    const [newDoc] = await db.insert(evaluationDocuments).values(docData).returning();
    return newDoc;
  }

  async getEvaluationDocuments(status?: string, documentType?: string): Promise<EvaluationDocument[]> {
    const conditions: any[] = [];
    
    if (status) conditions.push(eq(evaluationDocuments.status, status));
    if (documentType) conditions.push(eq(evaluationDocuments.documentType, documentType));

    if (conditions.length > 0) {
      return await db.select().from(evaluationDocuments).where(and(...conditions)).orderBy(desc(evaluationDocuments.createdAt));
    }
    
    return await db.select().from(evaluationDocuments).orderBy(desc(evaluationDocuments.createdAt));
  }

  async deleteEvaluationDocument(id: number): Promise<void> {
    await db.delete(evaluationDocuments).where(eq(evaluationDocuments.id, id));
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
