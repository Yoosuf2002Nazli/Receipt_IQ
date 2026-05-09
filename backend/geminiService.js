const { GoogleGenAI, Type } = require("@google/genai");

const analyzeReceipt = async (imageBuffer, mimeType) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const model = ai.getGenerativeModel({ model: 'gemini-2.5-flash' });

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
        enum: ["Groceries", "Utilities", "Transport", "Entertainment", "Dining Out", "Shopping", "Health", "Other"],
        description: "Categorize the receipt based on its items."
      },
      items: {
        type: Type.ARRAY,
        description: "A list of all items purchased, including their name and price.",
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "The name of the item." },
            price: { type: Type.STRING, description: "The price of the item." }
          },
          required: ["name", "price"]
        }
      }
    },
    required: ["imageClarity", "storeName", "date", "total", "category", "items"]
  };

  const prompt = "Analyze this receipt image and extract the following information in JSON format:";

  const imagePart = {
    inlineData: {
      data: imageBuffer.toString('base64'),
      mimeType: mimeType
    }
  };

  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }, imagePart] }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: receiptSchema
    }
  });

  const response = await result.response;
  const text = response.text();
  return JSON.parse(text);
};

module.exports = { analyzeReceipt };