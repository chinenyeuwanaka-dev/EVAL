import { schemas } from "./jsonld-schema";
import type { JSONLDEntity } from "./jsonld-schema";

export function getCouncillorDashboardSchemas(): JSONLDEntity[] {
  return [
    schemas.platform(),
    schemas.breadcrumb([
      { name: "Home", url: "https://eval.replit.app" },
      { name: "Dashboard", url: "https://eval.replit.app/dashboard" },
      { name: "Councillor Board", url: "https://eval.replit.app/councillor-dashboard" },
    ]),
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Councillor Dashboard",
      description: "Issue management board for tracking and resolving community issues",
      applicationCategory: "Productivity",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Kanban board issue tracking",
        "Drag-and-drop issue management",
        "Issue filtering by sentiment and search",
        "Real-time status updates",
        "Community issue resolution tracking",
      ],
    },
  ];
}
