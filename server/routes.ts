import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { analyzeFeedback } from "./sentiment-analyzer";
import { insertFeedbackSchema, insertFeedbackSourceSchema } from "@shared/schema";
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

  const httpServer = createServer(app);
  return httpServer;
}
