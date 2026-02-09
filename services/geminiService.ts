
import { GoogleGenAI } from "@google/genai";

export const generateGrowthInsights = async (data: any) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    As a world-class senior growth analyst for a grocery delivery business, analyze the following performance data and provide 3-4 bullet points of high-impact strategic insights.
    Focus on trends in GMV, CAC efficiency, retention cohorts, user segmentation (Power/Loyal/Casual), and reactivation efficiency.
    Look specifically for "habit formation" signals in the returning user segments.
    Keep it professional, data-driven, and actionable.

    DATA SUMMARY:
    ${JSON.stringify(data, null, 2)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 0.95,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Unable to generate insights at this time. Please check your connection or API configuration.";
  }
};
