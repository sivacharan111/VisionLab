
import { GoogleGenAI } from "@google/genai";
import { MediaType } from "../types";

const MODEL_NAME = 'gemini-3-pro-preview';

export const analyzeMedia = async (
  base64Data: string,
  mediaType: MediaType,
  prompt: string,
  onProgress: (msg: string) => void
): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
    
    const mimeType = mediaType === MediaType.IMAGE ? 'image/jpeg' : 'video/mp4';
    
    onProgress(mediaType === MediaType.IMAGE ? "Analyzing image details..." : "Processing video frames and audio...");

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        thinkingConfig: { thinkingBudget: 4000 }
      }
    });

    if (!response.text) {
      throw new Error("No textual response received from AI.");
    }

    return response.text;
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "An unexpected error occurred during analysis.");
  }
};
