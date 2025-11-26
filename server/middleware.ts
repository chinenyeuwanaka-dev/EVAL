import { type Request, Response, NextFunction } from "express";
import rateLimit from "express-rate-limit";

// API Key Authentication Middleware
export const apiKeyAuth = (req: Request, res: Response, next: NextFunction) => {
  // Public GET endpoints don't require authentication
  if (req.method === "GET") {
    // All GET requests to analytics and metrics are public
    if (req.path.startsWith("/api/analytics/") ||
        req.path.startsWith("/api/indicators") ||
        req.path.startsWith("/api/metrics/") ||
        req.path === "/api/feedback-sources" ||
        req.path === "/api/feedback" ||
        req.path === "/api/health") {
      return next();
    }
  }

  // For all other requests, require API key
  const apiKey = req.headers["x-api-key"] as string;
  const validApiKeys = process.env.VALID_API_KEYS?.split(",") || ["demo-key-123"];

  if (!apiKey || !validApiKeys.includes(apiKey)) {
    return res.status(401).json({ error: "Unauthorized: Invalid or missing API key" });
  }

  next();
};

// Rate Limiting Middleware
export const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

// CORS Configuration
export const corsOptions = {
  origin: process.env.CORS_ORIGIN || "*",
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "x-api-key", "Authorization"],
};

// Request Validation Middleware
export const validateContentType = (req: Request, res: Response, next: NextFunction) => {
  if (["POST", "PATCH", "PUT"].includes(req.method)) {
    if (!req.is("json")) {
      return res.status(400).json({ error: "Content-Type must be application/json" });
    }
  }
  next();
};

// Error Handler Middleware
export const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error("Error:", err);
  
  if (err.name === "ZodError") {
    return res.status(400).json({
      error: "Validation error",
      details: err.errors,
    });
  }

  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  res.status(status).json({ message, error: message });
};
