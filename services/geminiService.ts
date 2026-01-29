

import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateJobDescription = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are an assistant for a UK homeowner. Write a clear, concise job description for a tradesperson based on this input: "${prompt}". Use British English spelling and terminology. Keep it under 50 words.`,
    });
    return response.text || "Could not generate description.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error generating description.";
  }
};

export const identifyRequiredTrades = async (issue: string): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a construction expert. A homeowner has this issue/project: "${issue}". Identify which types of tradespeople are likely needed.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });
    
    const text = response.text || "[]";
    const trades = JSON.parse(text);
    return Array.isArray(trades) ? trades : ['General Builder'];
  } catch (error) {
    console.error("Gemini Error:", error);
    return ['General Builder', 'Other'];
  }
};

export const generateDiagnosticQuestions = async (issue: string): Promise<{ question: string; options?: string[] }[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are an expert UK tradesperson assistant. A homeowner has the issue: "${issue}". Generate 3 practical diagnostic questions with 3-4 options each.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["question", "options"]
          }
        }
      }
    });
    
    const text = response.text || "[]";
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Error:", error);
    return [
      { question: "Could you provide more details about the location?", options: ["Indoors", "Outdoors", "Other"] },
      { question: "Is there easy access to the area?", options: ["Yes - Ground Floor", "No - Upstairs", "No - Loft"] }
    ];
  }
};

export const generateRenovationEstimate = async (currentImgBase64: string, targetImgBase64: string, width: string, length: string): Promise<string> => {
  try {
    const parts: any[] = [];
    if (currentImgBase64) {
      parts.push({
        inlineData: { mimeType: 'image/jpeg', data: currentImgBase64.split(',')[1] }
      });
    }
    if (targetImgBase64) {
       parts.push({
        inlineData: { mimeType: 'image/jpeg', data: targetImgBase64.split(',')[1] }
      });
    }
    parts.push({ 
      text: `Act as a UK Quantity Surveyor. Analyze the images and dimensions (${width}m x ${length}m) to provide a materials-only cost estimate in GBP.` 
    });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts },
    });
    return response.text || "Unable to generate estimate.";
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    return "Error generating estimate.";
  }
};

export const generateContractTerms = async (jobTitle: string, quoteAmount: number, description: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Draft simple contract terms for "${jobTitle}" at £${quoteAmount}. Scope: ${description}. Under 100 words.`,
    });
    return response.text || "Could not generate contract.";
  } catch (error) {
    return "Error generating contract.";
  }
};

// Added extractProductInfo function to extract product metadata from URLs using Gemini
export const extractProductInfo = async (url: string): Promise<{
  name?: string;
  brand?: string;
  price?: string;
  imageUrl?: string;
  category?: string;
}> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Extract product details from this URL: ${url}. Provide the name, brand, current or estimated price in GBP, an image link if likely, and select a category from: paints, flooring, tiling, kitchen, bathroom.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            brand: { type: Type.STRING },
            price: { type: Type.STRING },
            imageUrl: { type: Type.STRING },
            category: { 
              type: Type.STRING,
              description: "Must be one of: paints, flooring, tiling, kitchen, bathroom"
            }
          }
        }
      }
    });
    
    const text = response.text || "{}";
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    return {};
  }
};
