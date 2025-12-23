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

export enum ReceiptType {
  Grocery = "Grocery",
  Transport = "Transport",
  General = "General"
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
  receiptType: ReceiptType;
  itemCount: number;
  imageDataUrl: string; // To store the image for gallery view
  calculatedTotal: string;
  totalMismatch: boolean;
  mismatchReason?: string;
}