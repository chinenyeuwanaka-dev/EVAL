import type { JSONLDEntity } from "./jsonld-schema";
import { schemas, generateJSONLD } from "./jsonld-schema";

/**
 * Helper to inject platform-wide JSON-LD schemas
 */
export function getPlatformSchemas(): JSONLDEntity[] {
  return [
    schemas.platform(),
    schemas.searchAction(),
  ];
}

/**
 * Helper to create feedback page schemas
 */
export function getFeedbackPageSchemas(feedbackItems: any[] = []): JSONLDEntity[] {
  const baseSchemas = [
    schemas.platform(),
    schemas.breadcrumb([
      { name: "Home", url: "https://eval.replit.app" },
      { name: "Feedback", url: "https://eval.replit.app/feedback" },
    ]),
  ];

  // Add schemas for individual feedback items (limit to 5 for performance)
  const feedbackSchemas = feedbackItems.slice(0, 5).map(item =>
    schemas.feedback({
      id: item.id,
      content: item.content,
      sentiment: item.sentiment,
      region: item.region,
      createdAt: item.createdAt,
      topics: item.topics,
      intent: item.intent,
    })
  );

  return [...baseSchemas, ...feedbackSchemas];
}

/**
 * Helper to create proposals page schemas
 */
export function getProposalPageSchemas(proposalItems: any[] = []): JSONLDEntity[] {
  const baseSchemas = [
    schemas.platform(),
    schemas.breadcrumb([
      { name: "Home", url: "https://eval.replit.app" },
      { name: "Proposals", url: "https://eval.replit.app/proposals" },
    ]),
  ];

  // Add schemas for individual proposals (limit to 5 for performance)
  const proposalSchemas = proposalItems.slice(0, 5).map(item =>
    schemas.proposal({
      id: item.id,
      title: item.title,
      description: item.description,
      status: item.status,
      sector: item.sector,
      createdAt: item.createdAt,
    })
  );

  return [...baseSchemas, ...proposalSchemas];
}

/**
 * Helper to create M&E metrics page schemas
 */
export function getMetricsPageSchemas(indicators: any[] = []): JSONLDEntity[] {
  const baseSchemas = [
    schemas.platform(),
    schemas.breadcrumb([
      { name: "Home", url: "https://eval.replit.app" },
      { name: "Metrics", url: "https://eval.replit.app/me-metrics" },
    ]),
  ];

  // Add schemas for M&E indicators
  const indicatorSchemas = indicators.map(indicator =>
    schemas.metricsIndicator({
      code: indicator.code,
      name: indicator.name,
      value: indicator.value,
      unit: indicator.unit || "count",
      description: indicator.description,
    })
  );

  return [...baseSchemas, ...indicatorSchemas];
}

/**
 * Export all schemas as JSON strings for debugging/inspection
 */
export function exportSchemasAsJSON(schemas: JSONLDEntity[]): string[] {
  return schemas.map(schema => generateJSONLD(schema));
}
