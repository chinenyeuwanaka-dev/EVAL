import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { feedbackService } from "./services/feedback-service";
import { proposalService } from "./services/proposal-service";
import { metricsService } from "./services/metrics-service";
import { analyzeFeedback } from "./sentiment-analyzer";
import { summarizeDiscussion, groupSimilarArguments } from "./discussion-summarizer";
import { 
  insertFeedbackSchema, 
  insertFeedbackSourceSchema,
  insertProposalSchema,
  insertArgumentSchema,
  insertArgLinkSchema,
  insertVoteSchema,
  insertDeliberationRoomSchema,
  insertRoomMessageSchema,
  insertEvaluationDocumentSchema,
  type IndicatorFilters
} from "@shared/schema";
import { z } from "zod";
import { swaggerSpec } from "./swagger";

export async function registerRoutes(app: Express): Promise<Server> {
  // Swagger/OpenAPI Documentation
  app.get("/api-docs", (_req, res) => {
    res.json(swaggerSpec);
  });

  // Health Check
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Feedback Sources
  app.get("/api/feedback-sources", async (req, res) => {
    try {
      const sources = await storage.getFeedbackSources();
      res.json(sources);
    } catch (error) {
      console.error("Error fetching feedback sources:", error);
      res.status(500).json({ error: "Failed to fetch feedback sources" });
    }
  });

  app.post("/api/feedback-sources", async (req, res) => {
    try {
      const validatedData = insertFeedbackSourceSchema.parse(req.body);
      const source = await storage.createFeedbackSource(validatedData);
      res.status(201).json(source);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Error creating feedback source:", error);
        res.status(500).json({ error: "Failed to create feedback source" });
      }
    }
  });

  app.patch("/api/feedback-sources/:id/status", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { active } = req.body;
      
      if (typeof active !== 'number' || (active !== 0 && active !== 1)) {
        return res.status(400).json({ error: "Active must be 0 or 1" });
      }

      await storage.updateFeedbackSourceStatus(id, active);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating feedback source status:", error);
      res.status(500).json({ error: "Failed to update feedback source status" });
    }
  });

  // Feedback
  app.get("/api/feedback", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
      const feedback = await storage.getAllFeedback(limit);
      res.json(feedback);
    } catch (error) {
      console.error("Error fetching feedback:", error);
      res.status(500).json({ error: "Failed to fetch feedback" });
    }
  });

  app.get("/api/feedback/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const feedback = await storage.getFeedback(id);
      
      if (!feedback) {
        return res.status(404).json({ error: "Feedback not found" });
      }
      
      res.json(feedback);
    } catch (error) {
      console.error("Error fetching feedback:", error);
      res.status(500).json({ error: "Failed to fetch feedback" });
    }
  });

  app.post("/api/feedback", async (req, res) => {
    try {
      const validatedData = insertFeedbackSchema.parse(req.body);
      const newFeedback = await feedbackService.createFeedback(validatedData);
      res.status(201).json(newFeedback);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Error creating feedback:", error);
        res.status(500).json({ error: "Failed to create feedback" });
      }
    }
  });

  // Process unprocessed feedback
  app.post("/api/feedback/process", async (req, res) => {
    try {
      const unprocessed = await storage.getUnprocessedFeedback();
      
      const results = await Promise.allSettled(
        unprocessed.map(async (item) => {
          const analysis = await analyzeFeedback(item.content);
          await storage.updateFeedbackAnalysis(
            item.id,
            analysis.sentiment,
            analysis.sentimentScore,
            analysis.topics,
            analysis.intent
          );
          await storage.markFeedbackProcessed(item.id);
          
          await storage.createInsight({
            feedbackId: item.id,
            insightType: "sentiment",
            insightData: {
              sentiment: analysis.sentiment,
              score: analysis.sentimentScore,
              topics: analysis.topics,
            },
            confidence: 85,
          });
          
          return item.id;
        })
      );
      
      const processed = results.filter(r => r.status === 'fulfilled').length;
      res.json({ processed, total: unprocessed.length });
    } catch (error) {
      console.error("Error processing feedback:", error);
      res.status(500).json({ error: "Failed to process feedback" });
    }
  });

  // Analytics
  app.get("/api/analytics/dashboard", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  app.get("/api/analytics/sentiment", async (req, res) => {
    try {
      const periodStart = req.query.periodStart ? new Date(req.query.periodStart as string) : undefined;
      const periodEnd = req.query.periodEnd ? new Date(req.query.periodEnd as string) : undefined;
      const distribution = await storage.getSentimentDistribution(periodStart, periodEnd);
      res.json(distribution);
    } catch (error) {
      console.error("Error fetching sentiment distribution:", error);
      res.status(500).json({ error: "Failed to fetch sentiment distribution" });
    }
  });

  app.get("/api/analytics/regions", async (req, res) => {
    try {
      const periodStart = req.query.periodStart ? new Date(req.query.periodStart as string) : undefined;
      const periodEnd = req.query.periodEnd ? new Date(req.query.periodEnd as string) : undefined;
      const regions = await storage.getRegionalStats(periodStart, periodEnd);
      res.json(regions);
    } catch (error) {
      console.error("Error fetching regional stats:", error);
      res.status(500).json({ error: "Failed to fetch regional stats" });
    }
  });

  app.get("/api/analytics/topics", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const periodStart = req.query.periodStart ? new Date(req.query.periodStart as string) : undefined;
      const periodEnd = req.query.periodEnd ? new Date(req.query.periodEnd as string) : undefined;
      const topics = await storage.getTopTopics(limit, periodStart, periodEnd);
      res.json(topics);
    } catch (error) {
      console.error("Error fetching top topics:", error);
      res.status(500).json({ error: "Failed to fetch top topics" });
    }
  });

  // Insights
  app.get("/api/insights", async (req, res) => {
    try {
      const insights = await storage.getAllInsights();
      res.json(insights);
    } catch (error) {
      console.error("Error fetching insights:", error);
      res.status(500).json({ error: "Failed to fetch insights" });
    }
  });

  app.get("/api/insights/feedback/:feedbackId", async (req, res) => {
    try {
      const feedbackId = parseInt(req.params.feedbackId);
      const insights = await storage.getInsightsByFeedback(feedbackId);
      res.json(insights);
    } catch (error) {
      console.error("Error fetching insights:", error);
      res.status(500).json({ error: "Failed to fetch insights" });
    }
  });

  // M&E: Monitoring & Evaluation Indicators
  /**
   * GET /api/indicators - Compute and return all M&E metrics
   * Query params for filtering:
   *   - gender: Filter by demographic gender
   *   - ageGroup: Filter by demographic age group
   *   - region: Filter by geographic region
   *   - channel: Filter by feedback channel (web_form, sms, whatsapp, social_media)
   *   - topic: Filter by feedback topic
   *   - periodStart: ISO date string for period start
   *   - periodEnd: ISO date string for period end
   * 
   * Returns computed indicators:
   *   - ENG-01: Feedback volume (count)
   *   - ENG-02: Actionable feedback rate (%)
   *   - EFF-01: Avg time to first response (minutes)
   *   - RES-01: Resolution rate within SLA (%)
   *   - RES-02: Resolution quality score (0-100)
   */
  app.get("/api/indicators", async (req, res) => {
    try {
      const filters: IndicatorFilters = {
        gender: req.query.gender as string | undefined,
        ageGroup: req.query.ageGroup as string | undefined,
        region: req.query.region as string | undefined,
        channel: req.query.channel as string | undefined,
        topic: req.query.topic as string | undefined,
        periodStart: req.query.periodStart ? new Date(req.query.periodStart as string) : undefined,
        periodEnd: req.query.periodEnd ? new Date(req.query.periodEnd as string) : undefined,
      };

      const indicators = await storage.calculateIndicators(filters);
      res.json(indicators);
    } catch (error) {
      console.error("Error calculating indicators:", error);
      res.status(500).json({ error: "Failed to calculate indicators" });
    }
  });

  /**
   * GET /api/indicators/history - Get historical indicator facts
   * Same query params as /api/indicators for filtering
   */
  app.get("/api/indicators/history", async (req, res) => {
    try {
      const filters: IndicatorFilters = {
        gender: req.query.gender as string | undefined,
        ageGroup: req.query.ageGroup as string | undefined,
        region: req.query.region as string | undefined,
        channel: req.query.channel as string | undefined,
        topic: req.query.topic as string | undefined,
        periodStart: req.query.periodStart ? new Date(req.query.periodStart as string) : undefined,
        periodEnd: req.query.periodEnd ? new Date(req.query.periodEnd as string) : undefined,
      };

      const facts = await storage.getIndicatorFacts(filters);
      res.json(facts);
    } catch (error) {
      console.error("Error fetching indicator history:", error);
      res.status(500).json({ error: "Failed to fetch indicator history" });
    }
  });

  /**
   * GET /api/metrics/:code - Get paginated indicator facts for a specific metric
   * Path params:
   *   - code: Indicator code (ENG-01, ENG-02, EFF-01, RES-01, RES-02)
   * Query params:
   *   - page: Page number (default: 1)
   *   - limit: Results per page (default: 20)
   *   - gender, ageGroup, region, channel, topic, periodStart, periodEnd: Filters
   */
  app.get("/api/metrics/:code", async (req, res) => {
    try {
      const indicatorCode = req.params.code;
      const page = req.query.page ? parseInt(req.query.page as string) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      
      const filters: IndicatorFilters = {
        gender: req.query.gender as string | undefined,
        ageGroup: req.query.ageGroup as string | undefined,
        region: req.query.region as string | undefined,
        channel: req.query.channel as string | undefined,
        topic: req.query.topic as string | undefined,
        periodStart: req.query.periodStart ? new Date(req.query.periodStart as string) : undefined,
        periodEnd: req.query.periodEnd ? new Date(req.query.periodEnd as string) : undefined,
      };

      const result = await storage.getIndicatorFactsPaginated(indicatorCode, page, limit, filters);
      res.json(result);
    } catch (error) {
      console.error("Error fetching metric details:", error);
      res.status(500).json({ error: "Failed to fetch metric details" });
    }
  });

  /**
   * PATCH /api/feedback/:id/response - Mark feedback as responded
   * Body: { firstResponseAt?: Date } (defaults to now)
   */
  app.patch("/api/feedback/:id/response", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const firstResponseAt = req.body.firstResponseAt ? new Date(req.body.firstResponseAt) : new Date();
      
      await storage.updateFeedbackResponse(id, firstResponseAt);
      res.json({ success: true, message: "Feedback response time recorded" });
    } catch (error) {
      console.error("Error updating feedback response:", error);
      res.status(500).json({ error: "Failed to update feedback response" });
    }
  });

  /**
   * PATCH /api/feedback/:id/resolution - Mark feedback as resolved
   * Body: { resolvedAt?: Date, satisfactionScore?: number (0-100) }
   */
  app.patch("/api/feedback/:id/resolution", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const resolvedAt = req.body.resolvedAt ? new Date(req.body.resolvedAt) : new Date();
      const satisfactionScore = req.body.satisfactionScore ? parseInt(req.body.satisfactionScore) : undefined;
      
      await storage.updateFeedbackResolution(id, resolvedAt, satisfactionScore);
      res.json({ success: true, message: "Feedback resolution recorded" });
    } catch (error) {
      console.error("Error updating feedback resolution:", error);
      res.status(500).json({ error: "Failed to update feedback resolution" });
    }
  });

  /**
   * PATCH /api/feedback/:id/status - Update feedback status
   * Body: { status: 'open' | 'responded' | 'resolved' | 'closed' }
   */
  app.patch("/api/feedback/:id/status", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;
      
      if (!status || !['open', 'responded', 'resolved', 'closed'].includes(status)) {
        return res.status(400).json({ error: "Invalid status. Must be one of: open, responded, resolved, closed" });
      }
      
      await storage.updateFeedbackStatus(id, status);
      res.json({ success: true, message: "Feedback status updated" });
    } catch (error) {
      console.error("Error updating feedback status:", error);
      res.status(500).json({ error: "Failed to update feedback status" });
    }
  });

  // M&E - Evaluation Documents
  /**
   * GET /api/evaluation-documents - Get all evaluation documents
   * Query params: status ('active' | 'archived'), documentType
   */
  app.get("/api/evaluation-documents", async (req, res) => {
    try {
      const status = req.query.status as string | undefined;
      const documentType = req.query.documentType as string | undefined;
      const documents = await storage.getEvaluationDocuments(status, documentType);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching evaluation documents:", error);
      res.status(500).json({ error: "Failed to fetch evaluation documents" });
    }
  });

  /**
   * POST /api/evaluation-documents - Create new evaluation document
   * Body: { title, documentType, description, fileUrl, fileName, fileSize, uploadedBy, tags }
   */
  app.post("/api/evaluation-documents", async (req, res) => {
    try {
      const validatedData = insertEvaluationDocumentSchema.parse(req.body);
      const document = await storage.createEvaluationDocument(validatedData);
      res.status(201).json(document);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Error creating evaluation document:", error);
        res.status(500).json({ error: "Failed to create evaluation document" });
      }
    }
  });

  /**
   * DELETE /api/evaluation-documents/:id - Delete an evaluation document
   */
  app.delete("/api/evaluation-documents/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteEvaluationDocument(id);
      res.json({ success: true, message: "Document deleted successfully" });
    } catch (error) {
      console.error("Error deleting evaluation document:", error);
      res.status(500).json({ error: "Failed to delete evaluation document" });
    }
  });

  // NodePulse - Proposals
  app.get("/api/proposals", async (req, res) => {
    try {
      const status = req.query.status as string | undefined;
      const proposals = await storage.getAllProposals(status);
      res.json(proposals);
    } catch (error) {
      console.error("Error fetching proposals:", error);
      res.status(500).json({ error: "Failed to fetch proposals" });
    }
  });

  app.get("/api/proposals/with-stats", async (req, res) => {
    try {
      const proposals = await storage.getProposalsWithStats();
      res.json(proposals);
    } catch (error) {
      console.error("Error fetching proposals with stats:", error);
      res.status(500).json({ error: "Failed to fetch proposals with stats" });
    }
  });

  app.get("/api/proposals/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const proposal = await storage.getProposal(id);
      
      if (!proposal) {
        return res.status(404).json({ error: "Proposal not found" });
      }
      
      res.json(proposal);
    } catch (error) {
      console.error("Error fetching proposal:", error);
      res.status(500).json({ error: "Failed to fetch proposal" });
    }
  });

  app.post("/api/proposals", async (req, res) => {
    try {
      const validatedData = insertProposalSchema.parse(req.body);
      const proposal = await storage.createProposal(validatedData);
      res.status(201).json(proposal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Error creating proposal:", error);
        res.status(500).json({ error: "Failed to create proposal" });
      }
    }
  });

  app.patch("/api/proposals/:id/status", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;
      
      if (!status) {
        return res.status(400).json({ error: "Status is required" });
      }

      await storage.updateProposalStatus(id, status);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating proposal status:", error);
      res.status(500).json({ error: "Failed to update proposal status" });
    }
  });

  // NodePulse - Arguments
  app.get("/api/proposals/:id/arguments", async (req, res) => {
    try {
      const proposalId = parseInt(req.params.id);
      const args = await storage.getArgumentsByProposal(proposalId);
      res.json(args);
    } catch (error) {
      console.error("Error fetching arguments:", error);
      res.status(500).json({ error: "Failed to fetch arguments" });
    }
  });

  app.get("/api/proposals/:id/argument-map", async (req, res) => {
    try {
      const proposalId = parseInt(req.params.id);
      const argumentMap = await storage.getArgumentMap(proposalId);
      res.json(argumentMap);
    } catch (error) {
      console.error("Error fetching argument map:", error);
      res.status(500).json({ error: "Failed to fetch argument map" });
    }
  });

  app.post("/api/arguments", async (req, res) => {
    try {
      const validatedData = insertArgumentSchema.parse(req.body);
      const argument = await storage.createArgument(validatedData);
      res.status(201).json(argument);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Error creating argument:", error);
        res.status(500).json({ error: "Failed to create argument" });
      }
    }
  });

  app.post("/api/arguments/:id/vote", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { increment } = req.body;
      
      if (typeof increment !== 'number' || (increment !== 1 && increment !== -1)) {
        return res.status(400).json({ error: "Increment must be 1 or -1" });
      }

      await storage.voteOnArgument(id, increment);
      res.json({ success: true });
    } catch (error) {
      console.error("Error voting on argument:", error);
      res.status(500).json({ error: "Failed to vote on argument" });
    }
  });

  // NodePulse - Argument Links
  app.post("/api/arg-links", async (req, res) => {
    try {
      const validatedData = insertArgLinkSchema.parse(req.body);
      const link = await storage.createArgLink(validatedData);
      res.status(201).json(link);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else if (error instanceof Error && error.message.includes("not found")) {
        res.status(400).json({ error: error.message });
      } else if (error instanceof Error && error.message.includes("same proposal")) {
        res.status(400).json({ error: error.message });
      } else {
        console.error("Error creating argument link:", error);
        res.status(500).json({ error: "Failed to create argument link" });
      }
    }
  });

  // NodePulse - Votes & Consensus
  app.get("/api/proposals/:id/consensus", async (req, res) => {
    try {
      const proposalId = parseInt(req.params.id);
      const consensus = await storage.getConsensusMeter(proposalId);
      res.json(consensus);
    } catch (error) {
      console.error("Error fetching consensus:", error);
      res.status(500).json({ error: "Failed to fetch consensus" });
    }
  });

  app.post("/api/votes", async (req, res) => {
    try {
      const validatedData = insertVoteSchema.parse(req.body);
      
      // Check if already voted
      const hasVoted = await storage.hasVoted(
        validatedData.proposalId,
        validatedData.voterIdentifier
      );
      
      if (hasVoted) {
        return res.status(400).json({ error: "Already voted on this proposal" });
      }

      const vote = await storage.createVote(validatedData);
      res.status(201).json(vote);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Error creating vote:", error);
        res.status(500).json({ error: "Failed to create vote" });
      }
    }
  });

  // NodePulse - Deliberation Rooms
  app.get("/api/deliberation-rooms", async (req, res) => {
    try {
      const status = req.query.status as string | undefined;
      const rooms = await storage.getAllDeliberationRooms(status);
      res.json(rooms);
    } catch (error) {
      console.error("Error fetching deliberation rooms:", error);
      res.status(500).json({ error: "Failed to fetch deliberation rooms" });
    }
  });

  app.get("/api/deliberation-rooms/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const room = await storage.getDeliberationRoom(id);
      
      if (!room) {
        return res.status(404).json({ error: "Deliberation room not found" });
      }
      
      res.json(room);
    } catch (error) {
      console.error("Error fetching deliberation room:", error);
      res.status(500).json({ error: "Failed to fetch deliberation room" });
    }
  });

  app.post("/api/deliberation-rooms", async (req, res) => {
    try {
      const validatedData = insertDeliberationRoomSchema.parse(req.body);
      const room = await storage.createDeliberationRoom(validatedData);
      res.status(201).json(room);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Error creating deliberation room:", error);
        res.status(500).json({ error: "Failed to create deliberation room" });
      }
    }
  });

  app.patch("/api/deliberation-rooms/:id/status", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const { status } = req.body;
      
      if (!status) {
        return res.status(400).json({ error: "Status is required" });
      }

      await storage.updateRoomStatus(id, status);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating room status:", error);
      res.status(500).json({ error: "Failed to update room status" });
    }
  });

  // NodePulse - Room Messages & AI Summarization
  app.get("/api/deliberation-rooms/:id/messages", async (req, res) => {
    try {
      const roomId = parseInt(req.params.id);
      const messages = await storage.getMessagesByRoom(roomId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching room messages:", error);
      res.status(500).json({ error: "Failed to fetch room messages" });
    }
  });

  app.post("/api/deliberation-rooms/:id/messages", async (req, res) => {
    try {
      const roomId = parseInt(req.params.id);
      const validatedData = insertRoomMessageSchema.parse({ ...req.body, roomId });
      const message = await storage.createRoomMessage(validatedData);
      res.status(201).json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        console.error("Error creating room message:", error);
        res.status(500).json({ error: "Failed to create room message" });
      }
    }
  });

  app.post("/api/deliberation-rooms/:id/summarize", async (req, res) => {
    try {
      const roomId = parseInt(req.params.id);
      const messages = await storage.getMessagesByRoom(roomId);
      
      const summary = await summarizeDiscussion(messages);
      const summaryText = `${summary.overview}\n\nKey Points:\n${summary.keyPoints.join('\n')}\n\nEmerging Themes: ${summary.emergingThemes.join(', ')}`;
      
      await storage.updateRoomSummary(roomId, summaryText);
      
      res.json(summary);
    } catch (error) {
      console.error("Error summarizing discussion:", error);
      res.status(500).json({ error: "Failed to summarize discussion" });
    }
  });

  app.get("/api/proposals/:id/arguments/grouped", async (req, res) => {
    try {
      const proposalId = parseInt(req.params.id);
      const args = await storage.getArgumentsByProposal(proposalId);
      
      const grouped = await groupSimilarArguments(args);
      
      // Convert Map to serializable object
      const result: Record<string, typeof args> = {};
      Array.from(grouped.entries()).forEach(([theme, themeArgs]) => {
        result[theme] = themeArgs;
      });
      
      res.json(result);
    } catch (error) {
      console.error("Error grouping arguments:", error);
      res.status(500).json({ error: "Failed to group arguments" });
    }
  });

  // Donor Dashboard Routes
  app.get("/api/donor/summary", async (req, res) => {
    try {
      const { region, sector } = req.query;
      
      // Mock data - in production, query actual database
      const activePrograms = Math.floor(Math.random() * 10) + 5;
      const peopleReached = Math.floor(Math.random() * 50000) + 10000;
      const satisfactionScore = Math.floor(Math.random() * 30) + 60;
      const issueVolume = Math.floor(Math.random() * 100) + 20;
      const resolvedPercentage = Math.floor(Math.random() * 50) + 30;
      const riskLevel = Math.random() > 0.5 ? "high" : Math.random() > 0.5 ? "medium" : "low";
      
      res.json({
        activePrograms,
        peopleReached,
        satisfactionScore,
        issueVolume,
        resolvedPercentage,
        riskLevel,
      });
    } catch (error) {
      console.error("Error fetching donor summary:", error);
      res.status(500).json({ error: "Failed to fetch donor summary" });
    }
  });

  app.get("/api/donor/issues", async (req, res) => {
    try {
      // Mock issues data - in production, query actual database
      const mockIssues = [
        { id: 1, programId: 1, program: "Health Initiative", type: "health", description: "Supply shortage", region: "Lagos", severity: "high", resolved: false, reports: 45, sentiment: "negative", resolvedPercentage: 20 },
        { id: 2, programId: 2, program: "Water Program", type: "water", description: "Well maintenance", region: "Kano", severity: "critical", resolved: false, reports: 78, sentiment: "negative", resolvedPercentage: 10 },
      ];
      res.json(mockIssues);
    } catch (error) {
      console.error("Error fetching donor issues:", error);
      res.status(500).json({ error: "Failed to fetch donor issues" });
    }
  });

  app.get("/api/donor/outcomes", async (req, res) => {
    try {
      // Mock outcomes data
      const mockOutcomes = [
        { programId: 1, program: "Health Initiative", name: "Patients served", target: 5000, actual: 4800, status: "on-track", variance: -200, percentageOfTarget: 96 },
        { programId: 2, program: "Water Program", name: "Wells constructed", target: 20, actual: 15, status: "at-risk", variance: -5, percentageOfTarget: 75 },
      ];
      res.json(mockOutcomes);
    } catch (error) {
      console.error("Error fetching donor outcomes:", error);
      res.status(500).json({ error: "Failed to fetch donor outcomes" });
    }
  });

  app.get("/api/donor/sentiment-trend", async (req, res) => {
    try {
      const trend = [
        { month: "Jan", positive: 20, neutral: 30, negative: 50 },
        { month: "Feb", positive: 25, neutral: 35, negative: 40 },
        { month: "Mar", positive: 35, neutral: 30, negative: 35 },
        { month: "Apr", positive: 40, neutral: 25, negative: 35 },
      ];
      res.json(trend);
    } catch (error) {
      console.error("Error fetching sentiment trend:", error);
      res.status(500).json({ error: "Failed to fetch sentiment trend" });
    }
  });

  app.get("/api/donor/alerts", async (req, res) => {
    try {
      const alerts = [
        { type: "sentiment", level: "high", message: "Water Program has 15 unresolved critical issues", programId: 2, programName: "Water Access Initiative" },
        { type: "indicator", level: "high", message: "Education Program has 2 off-track indicators", programId: 3, programName: "Education Support" },
      ];
      res.json(alerts);
    } catch (error) {
      console.error("Error fetching donor alerts:", error);
      res.status(500).json({ error: "Failed to fetch donor alerts" });
    }
  });

  app.post("/api/donor/report-pdf", async (req, res) => {
    try {
      // Mock PDF - in production, use pdf generation library
      const pdfContent = "Mock PDF Report Generated";
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", 'attachment; filename="donor-report.pdf"');
      res.send(Buffer.from(pdfContent));
    } catch (error) {
      console.error("Error generating PDF:", error);
      res.status(500).json({ error: "Failed to generate PDF" });
    }
  });

  app.post("/api/donor/export-csv", async (req, res) => {
    try {
      const { dataType } = req.body;
      let csv = "";
      
      if (dataType === "issues") {
        csv = "Issue,Program,Type,Region,Severity,Reports,Resolved\nSupply shortage,Health Initiative,health,Lagos,high,45,No\n";
      } else if (dataType === "indicators") {
        csv = "Program,Indicator,Target,Actual,Status\nHealth Initiative,Patients served,5000,4800,On Track\n";
      }
      
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", 'attachment; filename="export.csv"');
      res.send(csv);
    } catch (error) {
      console.error("Error exporting CSV:", error);
      res.status(500).json({ error: "Failed to export CSV" });
    }
  });

  app.post("/api/donor/ai-summary", async (req, res) => {
    try {
      // Mock AI summary - in production, call OpenAI API
      res.json({
        overview: "Donor programs are showing positive progress with 4 active initiatives. Overall satisfaction at 65%, with improvements in health and education sectors.",
        keyImprovements: ["Health outcomes exceeded targets by 5%", "Education enrollment increased 20% YoY"],
        keyRisks: ["Water program behind schedule (75% of target)", "Unresolved issues in Kano region"],
        topIssues: ["Well maintenance (78 reports)", "Supply shortage (45 reports)"],
        recommendedActions: ["Allocate additional resources to water projects", "Strengthen supply chain"],
        generatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Error generating AI summary:", error);
      res.status(500).json({ error: "Failed to generate AI summary" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
