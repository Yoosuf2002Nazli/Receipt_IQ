export enum Category {
  Groceries = "Groceries",
  Utilities = "Utilities",
  Transport = "Transport",
  Entertainment = "Entertainment",
  Dining = "Dining Out",
  Shopping = "Shopping",
  Health = "Health",
  Other = "Other",
}

export interface Receipt {
  id: string;
  storeName: string;
  date: string;
  total: string;
  items: {
    name: string;
    price: string;
  }[];
  type: 'income' | 'expense';
  category: Category;
  imageDataUrl: string; // To store the image for gallery view
  calculatedTotal: string;
  totalMismatch: boolean;
  mismatchReason?: string;
}