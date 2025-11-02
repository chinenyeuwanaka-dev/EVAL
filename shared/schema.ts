import { pgTable, text, serial, timestamp, integer, jsonb, varchar } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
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
  // M&E tracking fields
  intent: varchar("intent", { length: 50 }), // 'request', 'complaint', 'suggestion', 'informational', 'question'
  firstResponseAt: timestamp("first_response_at"), // When first response was provided
  resolvedAt: timestamp("resolved_at"), // When issue was marked resolved
  resolutionStatus: varchar("resolution_status", { length: 50 }).default("open"), // 'open', 'responded', 'resolved', 'closed'
  satisfactionScore: integer("satisfaction_score"), // 0-100, or uses sentiment as proxy if not provided
  slaTargetMinutes: integer("sla_target_minutes").default(1440), // SLA target in minutes (default 24 hours)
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

// M&E Indicator Facts Table
// Stores computed Monitoring & Evaluation metrics for social programs
export const indicatorFacts = pgTable("indicator_facts", {
  id: serial("id").primaryKey(),
  indicatorCode: varchar("indicator_code", { length: 50 }).notNull(), // 'ENG-01', 'ENG-02', 'EFF-01', 'RES-01', 'RES-02'
  indicatorName: varchar("indicator_name", { length: 200 }).notNull(), // Descriptive name
  value: integer("value").notNull(), // Numeric value (use decimal precision where needed)
  unit: varchar("unit", { length: 50 }), // 'count', 'percentage', 'minutes', 'score'
  // Dimension filters for disaggregation
  gender: varchar("gender", { length: 50 }), // Filter by gender
  ageGroup: varchar("age_group", { length: 50 }), // Filter by age group
  region: varchar("region", { length: 100 }), // Filter by region
  channel: varchar("channel", { length: 50 }), // Filter by feedback channel
  topic: varchar("topic", { length: 100 }), // Filter by topic
  // Metadata
  periodStart: timestamp("period_start").notNull(), // Start of measurement period
  periodEnd: timestamp("period_end").notNull(), // End of measurement period
  computedAt: timestamp("computed_at").notNull().defaultNow(), // When metric was calculated
  metadata: jsonb("metadata"), // Additional context (e.g., sample size, confidence intervals)
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// M&E Evaluation Documents Table
// Stores policy documents, legislation, and program files for evaluation
export const evaluationDocuments = pgTable("evaluation_documents", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(), // Document title
  documentType: varchar("document_type", { length: 50 }).notNull(), // 'policy', 'legislation', 'program', 'report'
  sector: varchar("sector", { length: 50 }).notNull().default("health"), // 'health', 'food_security', 'agriculture', 'education'
  description: text("description"), // Optional description
  fileUrl: text("file_url"), // URL or path to the document
  fileName: varchar("file_name", { length: 255 }).notNull(), // Original filename
  fileSize: integer("file_size"), // File size in bytes
  uploadedBy: varchar("uploaded_by", { length: 100 }), // Who uploaded it
  tags: text("tags").array(), // Tags for categorization
  status: varchar("status", { length: 50 }).default("active"), // 'active', 'archived'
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
  intent: true,
  satisfactionScore: true,
});

export const insertInsightSchema = createInsertSchema(insights).omit({
  id: true,
  createdAt: true,
});

export const insertConsentSchema = createInsertSchema(consent).omit({
  id: true,
  createdAt: true,
});

export const insertIndicatorFactSchema = createInsertSchema(indicatorFacts).omit({
  id: true,
  createdAt: true,
  computedAt: true,
});

export const insertEvaluationDocumentSchema = createInsertSchema(evaluationDocuments).omit({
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

export type InsertIndicatorFact = z.infer<typeof insertIndicatorFactSchema>;
export type IndicatorFact = typeof indicatorFacts.$inferSelect;

export type InsertEvaluationDocument = z.infer<typeof insertEvaluationDocumentSchema>;
export type EvaluationDocument = typeof evaluationDocuments.$inferSelect;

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

// M&E (Monitoring & Evaluation) Types

// Filter dimensions for disaggregating M&E indicators
export type IndicatorFilters = {
  gender?: string;
  ageGroup?: string;
  region?: string;
  channel?: string;
  topic?: string;
  periodStart?: Date;
  periodEnd?: Date;
};

// Computed indicator result with metadata
export type IndicatorResult = {
  code: string; // ENG-01, ENG-02, etc.
  name: string;
  value: number;
  unit: string;
  filters: IndicatorFilters;
  metadata?: Record<string, any>;
  computedAt: Date;
};

// All M&E indicators response
export type MEIndicators = {
  // ENG-01: Unique feedback volume (count of distinct messages/posts)
  feedbackVolume: IndicatorResult;
  // ENG-02: Actionable feedback rate (% of messages that are requests, complaints, or suggestions)
  actionableRate: IndicatorResult;
  // EFF-01: Average time to first response (in minutes)
  avgResponseTime: IndicatorResult;
  // RES-01: Resolution rate within SLA (% of tickets closed on time)
  slaComplianceRate: IndicatorResult;
  // RES-02: Resolution quality score (average satisfaction rating, or proxy from sentiment)
  qualityScore: IndicatorResult;
};

// NodePulse Deliberative Democracy Tables

export const proposals = pgTable("proposals", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  sector: varchar("sector", { length: 50 }).notNull().default("health"), // 'health', 'food_security', 'agriculture', 'education'
  status: varchar("status", { length: 50 }).notNull().default("active"), // 'draft', 'active', 'closed', 'implemented'
  creatorName: varchar("creator_name", { length: 100 }),
  votingType: varchar("voting_type", { length: 50 }).notNull().default("approval"), // 'approval', 'ranked', 'pairwise'
  startDate: timestamp("start_date").notNull().defaultNow(),
  endDate: timestamp("end_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const proposalArguments = pgTable("proposal_arguments", {
  id: serial("id").primaryKey(),
  proposalId: integer("proposal_id").references(() => proposals.id).notNull(),
  content: text("content").notNull(),
  stance: varchar("stance", { length: 20 }).notNull(), // 'pro', 'con'
  authorName: varchar("author_name", { length: 100 }),
  votes: integer("votes").notNull().default(0), // Upvotes for this argument
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const argLinks = pgTable("arg_links", {
  id: serial("id").primaryKey(),
  sourceArgId: integer("source_arg_id").references(() => proposalArguments.id).notNull(),
  targetArgId: integer("target_arg_id").references(() => proposalArguments.id).notNull(),
  linkType: varchar("link_type", { length: 20 }).notNull(), // 'supports', 'rebuts'
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const votes = pgTable("votes", {
  id: serial("id").primaryKey(),
  proposalId: integer("proposal_id").references(() => proposals.id).notNull(),
  voterIdentifier: varchar("voter_identifier", { length: 100 }).notNull(), // Anonymous identifier or user ID
  voteValue: jsonb("vote_value").notNull(), // { type: 'approval', value: 'yes' } or { type: 'ranked', value: [1,2,3] }
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  uniqueVote: sql`UNIQUE(${table.proposalId}, ${table.voterIdentifier})`,
}));

export const deliberationRooms = pgTable("deliberation_rooms", {
  id: serial("id").primaryKey(),
  proposalId: integer("proposal_id").references(() => proposals.id),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  status: varchar("status", { length: 50 }).notNull().default("scheduled"), // 'scheduled', 'active', 'completed'
  participantCount: integer("participant_count").notNull().default(0),
  summary: text("summary"), // AI-generated summary after completion
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const roomMessages = pgTable("room_messages", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").references(() => deliberationRooms.id).notNull(),
  authorName: varchar("author_name", { length: 100 }).notNull(),
  content: text("content").notNull(),
  messageType: varchar("message_type", { length: 50 }).notNull().default("comment"), // 'comment', 'question', 'proposal'
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Insert schemas for NodePulse tables
export const insertProposalSchema = createInsertSchema(proposals).omit({
  id: true,
  createdAt: true,
});

export const insertArgumentSchema = createInsertSchema(proposalArguments).omit({
  id: true,
  createdAt: true,
  votes: true,
});

export const insertArgLinkSchema = createInsertSchema(argLinks).omit({
  id: true,
  createdAt: true,
});

export const insertVoteSchema = createInsertSchema(votes).omit({
  id: true,
  createdAt: true,
});

export const insertDeliberationRoomSchema = createInsertSchema(deliberationRooms).omit({
  id: true,
  createdAt: true,
  participantCount: true,
});

export const insertRoomMessageSchema = createInsertSchema(roomMessages).omit({
  id: true,
  createdAt: true,
});

// Types for NodePulse
export type InsertProposal = z.infer<typeof insertProposalSchema>;
export type Proposal = typeof proposals.$inferSelect;

export type InsertArgument = z.infer<typeof insertArgumentSchema>;
export type Argument = typeof proposalArguments.$inferSelect;

export type InsertArgLink = z.infer<typeof insertArgLinkSchema>;
export type ArgLink = typeof argLinks.$inferSelect;

export type InsertVote = z.infer<typeof insertVoteSchema>;
export type Vote = typeof votes.$inferSelect;

export type InsertDeliberationRoom = z.infer<typeof insertDeliberationRoomSchema>;
export type DeliberationRoom = typeof deliberationRooms.$inferSelect;

export type InsertRoomMessage = z.infer<typeof insertRoomMessageSchema>;
export type RoomMessage = typeof roomMessages.$inferSelect;

// NodePulse Analytics types
export type ConsensusMeter = {
  proposalId: number;
  totalVotes: number;
  yesVotes: number;
  noVotes: number;
  consensusPercentage: number; // 0-100
};

export type ArgumentMap = {
  proposalId: number;
  pros: Argument[];
  cons: Argument[];
  links: ArgLink[];
};

export type ProposalWithStats = Proposal & {
  totalArguments: number;
  totalVotes: number;
  consensusPercentage: number;
};
