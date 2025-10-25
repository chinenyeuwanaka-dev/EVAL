import { db } from "./db";
import { 
  feedback, 
  feedbackSources, 
  insights, 
  consent,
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
  type TopicCount
} from "@shared/schema";
import { eq, desc, sql, and } from "drizzle-orm";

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
}

export const storage = new DatabaseStorage();
