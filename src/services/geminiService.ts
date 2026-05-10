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