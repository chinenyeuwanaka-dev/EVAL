import { schemas } from "./jsonld-schema";
import type { JSONLDEntity } from "./jsonld-schema";

export function getSenatorDashboardSchemas(): JSONLDEntity[] {
  return [
    schemas.platform(),
    schemas.breadcrumb([
      { name: "Home", url: "https://eval.replit.app" },
      { name: "Dashboard", url: "https://eval.replit.app/dashboard" },
      { name: "Senator Dashboard", url: "https://eval.replit.app/senator-dashboard" },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "Report",
      name: "Senator Analytics Dashboard",
      description: "Executive analytics dashboard with trends, sentiment analysis, regional heatmap, and critical issues tracking",
      datePublished: new Date().toISOString(),
      author: {
        "@type": "Organization",
        name: "EVAL Platform",
      },
      about: {
        "@type": "Thing",
        name: "Community Issue Analytics",
        description: "Real-time analytics and monitoring of community issues",
      },
      keywords: ["analytics", "heatmap", "sentiment analysis", "trends", "critical issues"],
    },
  ];
}
