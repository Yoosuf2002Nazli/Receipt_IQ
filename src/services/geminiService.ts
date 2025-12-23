import { GoogleGenAI, Type } from "@google/genai";
import { Category, Receipt, ReceiptType } from "../../types";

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
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey || apiKey === 'PLACEHOLDER') {
    throw new Error("VITE_GEMINI_API_KEY is not set in .env file. Please add your Gemini API key.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const modelName = 'gemini-2.5-flash';

  const receiptSchema = {
    type: Type.OBJECT,
    properties: {
      imageClarity: {
        type: Type.STRING,
        enum: ["clear", "unclear"],
        description: "Assess the clarity of the receipt image. Is the text readable and the image well-lit? Choose 'clear' if yes, 'unclear' if no."
      },
      storeName: { type: Type.STRING, description: "The name of the store or vendor." },
      date: { type: Type.STRING, description: "The date of the purchase in YYYY-MM-DD format." },
      total: { type: Type.STRING, description: "The final total amount paid, including taxes." },
      category: {
        type: Type.STRING,
        enum: Object.values(Category),
        description: "Categorize the receipt based on its items."
      },
      receiptType: {
        type: Type.STRING,
        enum: Object.values(ReceiptType),
        description: "Classify the receipt type: 'Grocery' for long shopping lists (>5 items), 'Transport' for short travel/fare tickets (<3 items mentioning travel), or 'General' for other receipts."
      },
      itemCount: {
        type: Type.NUMBER,
        description: "The total number of items found in the receipt."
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
    required: ["imageClarity", "storeName", "date", "total", "category", "receiptType", "itemCount", "items", "calculatedTotal", "totalMismatch"]
  };

  try {
    const imagePart = await fileToGenerativePart(imageFile);
    const prompt = `Analyze this receipt carefully. 

First, assess the clarity of the image. If the image is unclear or unreadable, set 'imageClarity' to 'unclear'. Otherwise, set it to 'clear' and proceed with the analysis.

Extract: store name, date (YYYY-MM-DD format), total amount, and individual items with prices.

Categorize the receipt into one of: ${Object.values(Category).join(", ")}.

IMPORTANT - Receipt Type Classification:
- Count the number of items on the receipt and set 'itemCount' to this number.
- If the receipt has MORE THAN 5 items, classify as 'Grocery' (typical shopping list).
- If the receipt has LESS THAN 3 items AND mentions travel, transport, fare, ticket, bus, train, taxi, or similar terms, classify as 'Transport'.
- Otherwise, classify as 'General'.

Calculate the sum of item prices and compare it to the total, noting any discrepancy.

Respond in JSON using the provided schema. Use 'N/A' or reasonable defaults for missing values.`;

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

    if (parsedJson.imageClarity === 'unclear') {
      throw new Error("UNCLEAR_RECEIPT");
    }
    return parsedJson;

  } catch (error) {
    console.error("Gemini API call failed:", error);
    if (error instanceof Error) {
      throw error; // Re-throw the specific error, including "UNCLEAR_RECEIPT"
    }
    throw new Error("An unknown error occurred during Gemini API call.");
  }
};