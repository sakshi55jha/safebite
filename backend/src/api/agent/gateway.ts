// Map your GEMINI_API_KEY to the SDK's standard GOOGLE_GENERATIVE_AI_API_KEY environment variable
if (process.env.GEMINI_API_KEY && !process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
  process.env.GOOGLE_GENERATIVE_AI_API_KEY = process.env.GEMINI_API_KEY;
}

import { google } from "@ai-sdk/google";

/** Fast vision model for OCR + image analysis */
export const visionModel = google("gemini-2.5-flash");

/** Strong reasoning model for ingredient analysis (using Flash to remain 100% free) */
export const analysisModel = google("gemini-2.5-flash");

