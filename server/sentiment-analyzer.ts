import OpenAI from "openai";

let openai: OpenAI | null = null;

if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

export type SentimentAnalysisResult = {
  sentiment: "positive" | "neutral" | "negative";
  sentimentScore: number; // -100 to 100
  topics: string[];
  summary?: string;
};

export async function analyzeFeedback(content: string): Promise<SentimentAnalysisResult> {
  // If OpenAI is not configured, use fallback analysis
  if (!openai) {
    console.log("OpenAI not configured, using fallback sentiment analysis");
    return simpleAnalysis(content);
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a civic feedback sentiment analyzer. Analyze the feedback and respond with JSON containing:
          - sentiment: "positive", "neutral", or "negative"
          - sentimentScore: a number from -100 (very negative) to 100 (very positive)
          - topics: an array of 1-5 key topics or themes (e.g., ["parks", "transportation", "safety"])
          - summary: a brief 1-sentence summary (optional)
          
          Focus on extracting civic engagement themes like infrastructure, public services, community programs, safety, environment, etc.`,
        },
        {
          role: "user",
          content: `Analyze this community feedback: "${content}"`,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const response = completion.choices[0].message.content;
    if (!response) {
      throw new Error("No response from OpenAI");
    }

    const parsed = JSON.parse(response);
    
    return {
      sentiment: parsed.sentiment || "neutral",
      sentimentScore: parsed.sentimentScore || 0,
      topics: Array.isArray(parsed.topics) ? parsed.topics : [],
      summary: parsed.summary,
    };
  } catch (error) {
    console.error("Error analyzing feedback with OpenAI:", error);
    
    // Fallback to simple keyword-based analysis
    return simpleAnalysis(content);
  }
}

// Fallback analysis if OpenAI fails
function simpleAnalysis(content: string): SentimentAnalysisResult {
  const lowerContent = content.toLowerCase();
  
  const positiveWords = ["great", "excellent", "good", "wonderful", "amazing", "love", "best", "happy", "better", "improve"];
  const negativeWords = ["bad", "terrible", "poor", "worst", "hate", "awful", "disappointing", "broken", "problem", "issue"];
  
  let score = 0;
  positiveWords.forEach(word => {
    if (lowerContent.includes(word)) score += 10;
  });
  negativeWords.forEach(word => {
    if (lowerContent.includes(word)) score -= 10;
  });
  
  score = Math.max(-100, Math.min(100, score));
  
  let sentiment: "positive" | "neutral" | "negative";
  if (score > 20) sentiment = "positive";
  else if (score < -20) sentiment = "negative";
  else sentiment = "neutral";
  
  // Extract basic topics from common civic keywords
  const topicKeywords = {
    "parks": ["park", "playground", "recreation"],
    "transportation": ["road", "traffic", "bus", "transit", "parking"],
    "safety": ["safe", "crime", "police", "security"],
    "environment": ["environment", "clean", "trash", "recycling", "green"],
    "education": ["school", "education", "learning"],
    "health": ["health", "medical", "hospital"],
  };
  
  const topics: string[] = [];
  Object.entries(topicKeywords).forEach(([topic, keywords]) => {
    if (keywords.some(keyword => lowerContent.includes(keyword))) {
      topics.push(topic);
    }
  });
  
  return {
    sentiment,
    sentimentScore: score,
    topics: topics.length > 0 ? topics : ["general feedback"],
  };
}
