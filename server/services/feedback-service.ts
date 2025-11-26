import { storage } from "../storage";
import { analyzeFeedback } from "../sentiment-analyzer";
import type { InsertFeedback } from "@shared/schema";

export class FeedbackService {
  async createFeedback(feedbackData: InsertFeedback) {
    const feedback = await storage.createFeedback(feedbackData);

    // Analyze with AI in background
    this.analyzeFeedbackAsync(feedback.id, feedbackData.content).catch(console.error);

    return feedback;
  }

  private async analyzeFeedbackAsync(feedbackId: number, content: string) {
    try {
      const analysis = await analyzeFeedback(content);
      
      await storage.updateFeedbackAnalysis(
        feedbackId,
        analysis.sentiment,
        analysis.sentimentScore,
        analysis.topics,
        analysis.intent
      );
      
      await storage.markFeedbackProcessed(feedbackId);
      
      await storage.createInsight({
        feedbackId,
        insightType: "sentiment",
        insightData: {
          sentiment: analysis.sentiment,
          score: analysis.sentimentScore,
          topics: analysis.topics,
          summary: analysis.summary,
        },
        confidence: 85,
      });
    } catch (error) {
      console.error("Error analyzing feedback:", error);
    }
  }

  async getFeedback(id: number) {
    return storage.getFeedback(id);
  }

  async getAllFeedback(limit?: number) {
    return storage.getAllFeedback(limit);
  }

  async getFeedbackByRegion(region: string) {
    return storage.getFeedbackByRegion(region);
  }

  async updateFeedbackResponse(id: number, firstResponseAt: Date) {
    return storage.updateFeedbackResponse(id, firstResponseAt);
  }

  async updateFeedbackResolution(id: number, resolvedAt: Date, satisfactionScore?: number) {
    return storage.updateFeedbackResolution(id, resolvedAt, satisfactionScore);
  }
}

export const feedbackService = new FeedbackService();
