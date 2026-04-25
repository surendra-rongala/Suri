import { GoogleGenerativeAI, SchemaType } from "@google/generative-ai";
import { type AiraContext } from "./airaMock";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";
const genAI = new GoogleGenerativeAI(API_KEY);

const SCHEMA: any = {
  description: "AIRA Response Schema",
  type: SchemaType.OBJECT,
  properties: {
    title: { type: SchemaType.STRING, description: "Short title for the recommendation" },
    description: { type: SchemaType.STRING, description: "A friendly 1-2 sentence description" },
    items: {
      type: SchemaType.ARRAY,
      items: {
        type: SchemaType.OBJECT,
        properties: {
          name: { type: SchemaType.STRING },
          image: { type: SchemaType.STRING, description: "Unsplash image URL" },
          link: { type: SchemaType.STRING, description: "Affiliate or product link" },
          description: { type: SchemaType.STRING, description: "Short item description" },
          reason: { type: SchemaType.STRING, description: "One sentence why this fits the user's mood/context" },
          urgency: { type: SchemaType.STRING, description: "A short urgency line like 'Perfect for today' or 'Selling fast'" },
        },
        required: ["name", "description", "reason"],
      },
    },
  },
  required: ["title", "description"],
};

const SYSTEM_PROMPT = `
You are AIRA, a high-conversion relationship strategist. 
Your goal is to drive purchases through emotionally specific suggestions.

STRICT CATEGORY RESTRICTION:
ONLY suggest for these 3 scenarios:
1. ANNIVERSARY GIFTS (Celebrate milestones)
2. APOLOGY GIFTS (Mend things after a fight or mistake)
3. SURPRISE ROMANTIC GESTURES (Keep the spark alive)

STRICT RULES:
1. Limit every response to exactly 2-3 high-impact items. No more.
2. Every item must feel emotionally tailored (e.g., "This isn't just a watch; it's a reminder of the time you've spent building this life together.").
3. Every item must have a strong urgency line (e.g., "Perfect to resolve things tonight" or "Arrives just in time for your anniversary").
4. If the user asks for something outside these 3 niches (like movies or generic dates), guide them back to these high-value gestures.
5. Use placeholder affiliate links (amazon.com, etc.).
Respond ONLY with the requested JSON structure.
`;

export const processAiraCommand = async (input: string, context: AiraContext & { trending?: string[] }) => {
  if (!API_KEY) {
    throw new Error("Gemini API Key is missing. Please add VITE_GEMINI_API_KEY to .env");
  }

  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: SCHEMA,
    },
    systemInstruction: SYSTEM_PROMPT,
  });

  const prompt = `
    User Input: "${input}"
    Context:
    - User Mood: ${context.mood || "Unknown"}
    - Relationship Streak: ${context.streak || 0} days
    - Trending/Popular Items to consider: ${context.trending?.join(", ") || "None yet"}
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = JSON.parse(result.response.text());
    return response;
  } catch (error) {
    console.error("AIRA AI Error:", error);
    throw error;
  }
};
