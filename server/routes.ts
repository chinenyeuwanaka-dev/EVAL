import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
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
  insertRoomMessageSchema
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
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
      
      // Create feedback
      const newFeedback = await storage.createFeedback(validatedData);
      
      // Analyze with AI in background (don't block response)
      analyzeFeedback(newFeedback.content)
        .then(async (analysis) => {
          await storage.updateFeedbackAnalysis(
            newFeedback.id,
            analysis.sentiment,
            analysis.sentimentScore,
            analysis.topics
          );
          await storage.markFeedbackProcessed(newFeedback.id);
          
          // Create insight record
          await storage.createInsight({
            feedbackId: newFeedback.id,
            insightType: "sentiment",
            insightData: {
              sentiment: analysis.sentiment,
              score: analysis.sentimentScore,
              topics: analysis.topics,
              summary: analysis.summary,
            },
            confidence: 85,
          });
        })
        .catch((error) => {
          console.error("Error analyzing feedback:", error);
        });
      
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
            analysis.topics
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
      const distribution = await storage.getSentimentDistribution();
      res.json(distribution);
    } catch (error) {
      console.error("Error fetching sentiment distribution:", error);
      res.status(500).json({ error: "Failed to fetch sentiment distribution" });
    }
  });

  app.get("/api/analytics/regions", async (req, res) => {
    try {
      const regions = await storage.getRegionalStats();
      res.json(regions);
    } catch (error) {
      console.error("Error fetching regional stats:", error);
      res.status(500).json({ error: "Failed to fetch regional stats" });
    }
  });

  app.get("/api/analytics/topics", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const topics = await storage.getTopTopics(limit);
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

  const httpServer = createServer(app);
  return httpServer;
}
