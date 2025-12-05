import { GoogleGenAI, Type, SchemaType } from "@google/genai";
import { TreeState, HandGestureData } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const GESTURE_PROMPT = `
  Analyze the image from a webcam stream.
  1. Detect if there is a human hand visible.
  2. If a hand is visible:
     - Is the hand OPEN (fingers spread) or CLOSED (fist)?
     - If OPEN, the state is 'CHAOS'.
     - If CLOSED, the state is 'FORMED'.
     - Determine the center position of the hand in the frame.
       Normalize X and Y to a range of -1.0 (left/bottom) to 1.0 (right/top).
  3. If no hand is detected, default to 'FORMED' and 0,0 coordinates.
  
  Return ONLY a JSON object.
`;

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    state: { type: Type.STRING, enum: ["CHAOS", "FORMED"] },
    handX: { type: Type.NUMBER, description: "Normalized X position -1 to 1" },
    handY: { type: Type.NUMBER, description: "Normalized Y position -1 to 1" },
  },
  required: ["state", "handX", "handY"],
};

export const analyzeGesture = async (base64Image: string): Promise<HandGestureData> => {
  // Determine model based on capability. 2.5 Flash is efficient for this.
  const modelId = "gemini-2.5-flash";

  const response = await ai.models.generateContent({
    model: modelId,
    contents: {
      parts: [
        { inlineData: { mimeType: "image/jpeg", data: base64Image } },
        { text: GESTURE_PROMPT },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: responseSchema,
      temperature: 0.1, // Low temp for deterministic output
    },
  });

  const text = response.text;
  if (!text) throw new Error("No response text");

  const data = JSON.parse(text);
  
  return {
    state: data.state === "CHAOS" ? TreeState.CHAOS : TreeState.FORMED,
    handX: data.handX || 0,
    handY: data.handY || 0,
  };
};
