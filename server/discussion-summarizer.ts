import OpenAI from "openai";
import type { Argument, RoomMessage } from "@shared/schema";

const openai = process.env.OPENAI_API_KEY 
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export interface DiscussionSummary {
  overview: string;
  keyPoints: string[];
  emergingThemes: string[];
  consensusAreas: string[];
  divergentViews: string[];
}

export async function summarizeDiscussion(
  messages: RoomMessage[]
): Promise<DiscussionSummary> {
  if (!openai) {
    console.log("OpenAI not configured, using fallback discussion summarization");
    return fallbackSummarization(messages);
  }

  try {
    const discussionText = messages
      .map(m => `[${m.authorName}]: ${m.content}`)
      .join("\n\n");

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are an expert facilitator analyzing a civic discussion. 
Analyze the conversation and provide:
1. A brief overview (2-3 sentences)
2. Key points discussed (3-5 bullet points)
3. Emerging themes (2-4 themes)
4. Areas of consensus (points where participants agree)
5. Divergent views (points of disagreement)

Respond in JSON format with keys: overview, keyPoints (array), emergingThemes (array), consensusAreas (array), divergentViews (array).`,
        },
        {
          role: "user",
          content: discussionText,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      overview: result.overview || "Discussion summary not available.",
      keyPoints: result.keyPoints || [],
      emergingThemes: result.emergingThemes || [],
      consensusAreas: result.consensusAreas || [],
      divergentViews: result.divergentViews || [],
    };
  } catch (error) {
    console.error("Error in AI discussion summarization:", error);
    return fallbackSummarization(messages);
  }
}

export async function groupSimilarArguments(
  args: Argument[]
): Promise<Map<string, Argument[]>> {
  if (!openai || args.length === 0) {
    return new Map([["General", args]]);
  }

  try {
    const argsText = args.map((arg, idx) => `${idx}: ${arg.content}`).join("\n\n");

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `Analyze these arguments and group them by theme. 
Identify 2-5 major themes and assign each argument to a theme.
Respond in JSON format: { "themes": { "Theme Name": [0, 2, 3], "Another Theme": [1, 4] } }`,
        },
        {
          role: "user",
          content: argsText,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    const themes = result.themes || {};
    
    const groupedArgs = new Map<string, Argument[]>();
    
    for (const [themeName, indices] of Object.entries(themes)) {
      const themeArgs = (indices as number[])
        .map(idx => args[idx])
        .filter(arg => arg !== undefined);
      
      if (themeArgs.length > 0) {
        groupedArgs.set(themeName, themeArgs);
      }
    }
    
    return groupedArgs.size > 0 ? groupedArgs : new Map([["General", args]]);
  } catch (error) {
    console.error("Error in AI argument grouping:", error);
    return new Map([["General", args]]);
  }
}

function fallbackSummarization(messages: RoomMessage[]): DiscussionSummary {
  const totalMessages = messages.length;
  const participants = new Set(messages.map(m => m.authorName)).size;
  
  return {
    overview: `Discussion with ${totalMessages} messages from ${participants} participants.`,
    keyPoints: messages.slice(0, 3).map(m => m.content.substring(0, 100) + "..."),
    emergingThemes: ["General discussion"],
    consensusAreas: [],
    divergentViews: [],
  };
}
