import { Receipt } from "../types";

export const analyzeReceipt = async (imageFile: File): Promise<Omit<Receipt, 'id' | 'type' | 'imageDataUrl'>> => {
  const formData = new FormData();
  formData.append('image', imageFile);

  const response = await fetch('http://localhost:3001/api/analyze', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to analyze receipt');
  }

  return response.json();
};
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
      required: ["imageClarity", "storeName", "date", "total", "category", "items", "calculatedTotal", "totalMismatch"]
    };

    try {
        const imagePart = await fileToGenerativePart(imageFile);
        const prompt = `Analyze this receipt. First, assess the clarity of the image. If the image is unclear or unreadable, set 'imageClarity' to 'unclear'. Otherwise, set it to 'clear' and then proceed to extract store name, date, total, and individual items with prices. Categorize the receipt into one of the following: ${Object.values(Category).join(", ")}. Calculate the sum of item prices and compare it to the total, noting any discrepancy. Respond in JSON using the provided schema. Use 'N/A' or reasonable defaults for missing values.`;
        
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