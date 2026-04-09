import { GoogleGenAI } from "@google/genai";
import { MaterialAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function analyzeMaterial(fileName: string, contentSnippet: string): Promise<MaterialAnalysis> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze this study material titled "${fileName}". 
      Content snippet: "${contentSnippet}"
      
      Extract:
      1. Top 5 Important Questions
      2. Key Topics covered
      3. A concise 3-sentence summary.
      
      Return the result in JSON format with keys: importantQuestions (array), topics (array), summary (string).`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const result = JSON.parse(response.text || '{}');
    return {
      importantQuestions: result.importantQuestions || [],
      topics: result.topics || [],
      summary: result.summary || "Analysis not available."
    };
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      importantQuestions: [],
      topics: [],
      summary: "Failed to analyze material."
    };
  }
}
