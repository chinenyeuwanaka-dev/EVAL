export const swaggerSpec = {
  openapi: "3.0.0",
  info: {
    title: "EVAL Civic Engagement Platform API",
    description: "API for community feedback collection, deliberation, and impact measurement",
    version: "1.0.0",
    contact: {
      name: "EVAL Team",
    },
  },
  servers: [
    {
      url: "/api",
      description: "API Server",
    },
  ],
  components: {
    securitySchemes: {
      ApiKeyAuth: {
        type: "apiKey",
        in: "header",
        name: "x-api-key",
        description: "API Key for authentication",
      },
    },
    schemas: {
      Feedback: {
        type: "object",
        properties: {
          id: { type: "integer" },
          content: { type: "string" },
          sentiment: { type: "string", enum: ["positive", "neutral", "negative"] },
          sentimentScore: { type: "number" },
          topics: { type: "array", items: { type: "string" } },
          intent: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      Proposal: {
        type: "object",
        properties: {
          id: { type: "integer" },
          title: { type: "string" },
          description: { type: "string" },
          status: { type: "string", enum: ["active", "closed", "implemented"] },
          sector: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      MEIndicators: {
        type: "object",
        properties: {
          feedbackVolume: { type: "object" },
          actionableRate: { type: "object" },
          avgResponseTime: { type: "object" },
          slaComplianceRate: { type: "object" },
          qualityScore: { type: "object" },
        },
      },
    },
  },
  paths: {
    "/feedback": {
      get: {
        summary: "Get all feedback",
        tags: ["Feedback"],
        parameters: [
          {
            name: "limit",
            in: "query",
            schema: { type: "integer", default: 100 },
          },
        ],
        responses: {
          "200": {
            description: "List of feedback",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Feedback" },
                },
              },
            },
          },
        },
      },
      post: {
        summary: "Create new feedback",
        tags: ["Feedback"],
        security: [{ ApiKeyAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Feedback" },
            },
          },
        },
        responses: {
          "201": {
            description: "Feedback created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Feedback" },
              },
            },
          },
        },
      },
    },
    "/proposals": {
      get: {
        summary: "Get all proposals",
        tags: ["Proposals"],
        responses: {
          "200": {
            description: "List of proposals",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Proposal" },
                },
              },
            },
          },
        },
      },
      post: {
        summary: "Create new proposal",
        tags: ["Proposals"],
        security: [{ ApiKeyAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Proposal" },
            },
          },
        },
        responses: {
          "201": {
            description: "Proposal created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Proposal" },
              },
            },
          },
        },
      },
    },
    "/indicators": {
      get: {
        summary: "Get M&E indicators",
        tags: ["Metrics"],
        parameters: [
          { name: "region", in: "query", schema: { type: "string" } },
          { name: "gender", in: "query", schema: { type: "string" } },
          { name: "channel", in: "query", schema: { type: "string" } },
        ],
        responses: {
          "200": {
            description: "M&E indicators",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/MEIndicators" },
              },
            },
          },
        },
      },
    },
  },
};
