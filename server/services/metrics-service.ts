import { storage } from "../storage";
import type { IndicatorFilters, InsertIndicatorFact } from "@shared/schema";

export class MetricsService {
  async calculateIndicators(filters: IndicatorFilters) {
    return storage.calculateIndicators(filters);
  }

  async saveIndicatorFact(fact: InsertIndicatorFact) {
    return storage.saveIndicatorFact(fact);
  }

  async getIndicatorFacts(filters: IndicatorFilters) {
    return storage.getIndicatorFacts(filters);
  }

  async getIndicatorFactsPaginated(
    indicatorCode: string,
    page: number,
    limit: number,
    filters?: IndicatorFilters
  ) {
    return storage.getIndicatorFactsPaginated(indicatorCode, page, limit, filters);
  }

  async getDashboardStats() {
    return storage.getDashboardStats();
  }

  async getSentimentDistribution(periodStart?: Date, periodEnd?: Date) {
    return storage.getSentimentDistribution(periodStart, periodEnd);
  }

  async getRegionalStats(periodStart?: Date, periodEnd?: Date) {
    return storage.getRegionalStats(periodStart, periodEnd);
  }

  async getTopTopics(limit?: number, periodStart?: Date, periodEnd?: Date) {
    return storage.getTopTopics(limit, periodStart, periodEnd);
  }
}

export const metricsService = new MetricsService();
