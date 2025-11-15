import { GoogleGenAI, Type } from "@google/genai";
import { Category, Receipt } from "../types";

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result.split(',')[1]);
      } else {
        resolve('');
      }
    };
    reader.readAsDataURL(file);
  });

  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

// We modify the return type to Omit the fields that are generated locally
export const analyzeReceipt = async (imageFile: File): Promise<Omit<Receipt, 'id' | 'type' | 'imageDataUrl'>> => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable is not set.");
    }
    
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const modelName = 'gemini-2.5-flash';

    const receiptSchema = {
      type: Type.OBJECT,
      properties: {
        storeName: { type: Type.STRING, description: "The name of the store or vendor." },
        date: { type: Type.STRING, description: "The date of the purchase in YYYY-MM-DD format." },
        total: { type: Type.STRING, description: "The final total amount paid, including taxes." },
        category: {
            type: Type.STRING,
            enum: Object.values(Category),
            description: "Categorize the receipt based on its items."
        },
        items: {
          type: Type.ARRAY,
          description: "A list of all items purchased, including their name and price.",
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "The name of the item." },
              price: { type: Type.STRING, description: "The price of the item as a string." }
            },
            required: ["name", "price"]
          }
        },
        calculatedTotal: { type: Type.STRING, description: "The sum of all item prices. Calculate this yourself." },
        totalMismatch: { type: Type.BOOLEAN, description: "True if the 'total' from the receipt doesn't match your 'calculatedTotal'." },
        mismatchReason: { type: Type.STRING, description: "If totalMismatch is true, briefly explain the discrepancy (e.g., 'Tax not included in item prices')." }
      },
      required: ["storeName", "date", "total", "category", "items", "calculatedTotal", "totalMismatch"]
    };

    try {
        const imagePart = await fileToGenerativePart(imageFile);
        const prompt = `Analyze this receipt. Extract store name, date, total, and individual items with prices. Categorize the receipt into one of the following: ${Object.values(Category).join(", ")}. Calculate the sum of item prices and compare it to the total, noting any discrepancy. Respond in JSON using the provided schema. Use 'N/A' or reasonable defaults for missing values.`;
        
        const response = await ai.models.generateContent({
            model: modelName,
            contents: {
                parts: [
                    { text: prompt },
                    imagePart
                ]
            },
            config: {
                responseMimeType: "application/json",
                responseSchema: receiptSchema
            }
        });

        const jsonString = response.text.trim();
        const cleanedJsonString = jsonString.replace(/^```json\s*|```$/g, '');
        const parsedJson = JSON.parse(cleanedJsonString);
        return parsedJson;

    } catch (error) {
        console.error("Gemini API call failed:", error);
        if (error instanceof Error) {
           throw new Error(`Failed to analyze receipt: ${error.message}`);
        }
        throw new Error("An unknown error occurred during Gemini API call.");
    }
};