// JSON-LD Schema Generator for Civic Engagement Platform

export interface JSONLDEntity {
  "@context": string;
  "@type": string;
  [key: string]: any;
}

export const schemas = {
  // Main Platform Schema
  platform: (): JSONLDEntity => ({
    "@context": "https://schema.org",
    "@type": "CivicStructure",
    name: "EVAL Platform",
    description: "A comprehensive civic engagement platform integrating feedback collection, deliberative democracy, and impact measurement",
    url: "https://eval.replit.app",
    serviceType: "CommunityEngagement",
    areaServed: {
      "@type": "Place",
      name: "Africa",
      geo: {
        "@type": "GeoShape",
        box: "-34.8333 -17.8252 37.3368 55.0037"
      }
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "Customer Service",
      availableLanguage: ["en", "fr", "es"]
    },
    sameAs: [
      "https://eval.replit.app"
    ]
  }),

  // Feedback/Issue Schema
  feedback: (feedback: {
    id: number;
    content: string;
    sentiment?: string;
    region?: string;
    createdAt?: string;
    topics?: string[];
    intent?: string;
  }): JSONLDEntity => ({
    "@context": "https://schema.org",
    "@type": "GovernmentService",
    name: "Community Feedback",
    description: feedback.content.substring(0, 160),
    serviceType: "Feedback Collection",
    datePublished: feedback.createdAt || new Date().toISOString(),
    author: {
      "@type": "Person",
      name: "Community Member"
    },
    keywords: feedback.topics?.join(", ") || "",
    areaServed: {
      "@type": "Place",
      name: feedback.region || "Community"
    },
    potentialAction: {
      "@type": "CommunicateAction",
      target: {
        "@type": "EntryPoint",
        "urlTemplate": "https://eval.replit.app/feedback"
      }
    },
    aggregateRating: feedback.sentiment ? {
      "@type": "AggregateRating",
      ratingValue: feedback.sentiment === "positive" ? "4.5" : feedback.sentiment === "negative" ? "2" : "3",
      ratingCount: "1"
    } : undefined
  }),

  // Proposal Schema
  proposal: (proposal: {
    id: number;
    title: string;
    description: string;
    status?: string;
    sector?: string;
    createdAt?: string;
  }): JSONLDEntity => ({
    "@context": "https://schema.org",
    "@type": "GovernmentService",
    name: proposal.title,
    description: proposal.description,
    serviceType: "Community Proposal",
    datePublished: proposal.createdAt || new Date().toISOString(),
    status: proposal.status || "proposed",
    keywords: proposal.sector || "general",
    url: `https://eval.replit.app/proposals/${proposal.id}`,
    potentialAction: {
      "@type": "VoteAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `https://eval.replit.app/proposals/${proposal.id}`
      }
    }
  }),

  // M&E Metrics Schema
  metricsIndicator: (indicator: {
    code: string;
    name: string;
    value: number | string;
    unit: string;
    description?: string;
    periodStart?: string;
    periodEnd?: string;
  }): JSONLDEntity => ({
    "@context": "https://schema.org",
    "@type": "DataSet",
    name: indicator.name,
    description: indicator.description || `${indicator.name} indicator`,
    identifier: indicator.code,
    url: `https://eval.replit.app/metrics/${indicator.code}`,
    distribution: {
      "@type": "DataDownload",
      encodingFormat: "JSON",
      contentUrl: `https://eval.replit.app/api/indicators`
    },
    temporalCoverage: indicator.periodStart && indicator.periodEnd 
      ? `${indicator.periodStart}/${indicator.periodEnd}`
      : undefined,
    measurement: {
      "@type": "QuantitativeValue",
      value: indicator.value,
      unitText: indicator.unit
    }
  }),

  // Organization/Location Schema
  organization: (org: {
    name: string;
    region: string;
    country: string;
  }): JSONLDEntity => ({
    "@context": "https://schema.org",
    "@type": "CivicStructure",
    name: org.name,
    address: {
      "@type": "PostalAddress",
      addressRegion: org.region,
      addressCountry: org.country
    },
    areaServed: {
      "@type": "Place",
      name: org.region
    }
  }),

  // Search Action Schema (for platform discoverability)
  searchAction: (): JSONLDEntity => ({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "EVAL Platform",
    url: "https://eval.replit.app",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: "https://eval.replit.app/feedback?search={search_term_string}"
      },
      query: "required name=search_term_string"
    }
  }),

  // Breadcrumb Navigation Schema
  breadcrumb: (items: Array<{ name: string; url: string }>): JSONLDEntity => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url
    }))
  })
};

export function generateJSONLD(schema: JSONLDEntity): string {
  // Remove undefined values
  const cleanSchema = JSON.parse(JSON.stringify(schema));
  return JSON.stringify(cleanSchema);
}
