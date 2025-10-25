import { pgTable, text, serial, timestamp, integer, jsonb, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const feedbackSources = pgTable("feedback_sources", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  type: varchar("type", { length: 50 }).notNull(), // 'web_form', 'sms', 'whatsapp', 'social_media'
  active: integer("active").notNull().default(1), // 1 = active, 0 = inactive
  config: jsonb("config"), // Store channel-specific configuration
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const feedback = pgTable("feedback", {
  id: serial("id").primaryKey(),
  sourceId: integer("source_id").references(() => feedbackSources.id).notNull(),
  content: text("content").notNull(),
  sentiment: varchar("sentiment", { length: 20 }), // 'positive', 'neutral', 'negative'
  sentimentScore: integer("sentiment_score"), // -100 to 100
  topics: text("topics").array(), // Extracted topics/tags
  region: varchar("region", { length: 100 }), // Geographic region
  demographic: jsonb("demographic"), // Age, gender, etc.
  contactInfo: text("contact_info"), // Phone, email, social handle
  processed: integer("processed").notNull().default(0), // 0 = pending, 1 = processed by AI
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insights = pgTable("insights", {
  id: serial("id").primaryKey(),
  feedbackId: integer("feedback_id").references(() => feedback.id).notNull(),
  insightType: varchar("insight_type", { length: 50 }).notNull(), // 'topic', 'sentiment', 'trend', 'regional'
  insightData: jsonb("insight_data").notNull(), // Structured insight information
  confidence: integer("confidence"), // 0-100 confidence score
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const consent = pgTable("consent", {
  id: serial("id").primaryKey(),
  feedbackId: integer("feedback_id").references(() => feedback.id).notNull(),
  consentType: varchar("consent_type", { length: 50 }).notNull(), // 'data_storage', 'contact', 'public_display'
  granted: integer("granted").notNull(), // 1 = granted, 0 = denied
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Insert schemas
export const insertFeedbackSourceSchema = createInsertSchema(feedbackSources).omit({
  id: true,
  createdAt: true,
});

export const insertFeedbackSchema = createInsertSchema(feedback).omit({
  id: true,
  createdAt: true,
  sentiment: true,
  sentimentScore: true,
  topics: true,
  processed: true,
});

export const insertInsightSchema = createInsertSchema(insights).omit({
  id: true,
  createdAt: true,
});

export const insertConsentSchema = createInsertSchema(consent).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertFeedbackSource = z.infer<typeof insertFeedbackSourceSchema>;
export type FeedbackSource = typeof feedbackSources.$inferSelect;

export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;
export type Feedback = typeof feedback.$inferSelect;

export type InsertInsight = z.infer<typeof insertInsightSchema>;
export type Insight = typeof insights.$inferSelect;

export type InsertConsent = z.infer<typeof insertConsentSchema>;
export type Consent = typeof consent.$inferSelect;

// Analytics types
export type SentimentSummary = {
  positive: number;
  neutral: number;
  negative: number;
  total: number;
};

export type RegionalStats = {
  region: string;
  count: number;
  avgSentiment: number;
};

export type TopicCount = {
  topic: string;
  count: number;
};

export type DashboardStats = {
  totalFeedback: number;
  processedFeedback: number;
  avgSentiment: number;
  sentimentDistribution: SentimentSummary;
  topRegions: RegionalStats[];
  topTopics: TopicCount[];
  recentFeedback: Feedback[];
};
