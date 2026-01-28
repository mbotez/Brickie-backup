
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

export const extractProductInfo = async (url: string): Promise<{ 
  name: string; 
  price: string; 
  brand?: string; 
  imageUrl?: string; 
  category?: string 
}> => {
  try {
    // UPDATED: More explicit instructions to find the actual SALE price.
    // We use the search tool to "crawl" the live content of the link.
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Extract product details from this specific URL: "${url}". 
      
      CRITICAL INSTRUCTIONS:
      1. PRICE: Look for the current LIVE price. If there is a "Sale" price or a "Now" price, you MUST use that. Do NOT use the "Was" price, the "RRP", or the "Recommended Retail Price".
      2. ACCURACY: The user is seeing a specific price on their screen. Ensure you are extracting the most up-to-date value from the page content.
      3. METADATA: Also extract the product title, brand, and a direct image URL if visible. 
      4. CATEGORY: Suggest one of: paints, flooring, tiling, kitchen, bathroom.
      
      Return strictly as JSON.`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            price: { type: Type.STRING },
            brand: { type: Type.STRING },
            imageUrl: { type: Type.STRING },
            category: { type: Type.STRING },
          },
          required: ["name", "price"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Extraction Error:", error);
    const domain = new URL(url).hostname.replace('www.', '').split('.')[0];
    return {
      name: "Item from " + domain,
      price: "£ --",
    };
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
