import React, { createContext, useContext, ReactNode } from 'react';
import { Receipt } from '../types';
import useLocalStorage from '../hooks/useLocalStorage';

interface AppContextType {
  receipts: Receipt[];
  addReceipt: (receipt: Receipt) => void;
  updateReceipt: (updatedReceipt: Receipt) => void; // New: Function to update an existing receipt
  deleteReceipt: (id: string) => void;
  budget: number;
  setBudget: (budget: number) => void;
  needsBudget: number;
  setNeedsBudget: (budget: number) => void;
  wantsBudget: number;
  setWantsBudget: (budget: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [receipts, setReceipts] = useLocalStorage<Receipt[]>('receipts', []);
  const [budget, setBudget] = useLocalStorage<number>('monthlyBudget', 1000);
  const [needsBudget, setNeedsBudget] = useLocalStorage<number>('needsBudget', 500); // Default budget for Needs
  const [wantsBudget, setWantsBudget] = useLocalStorage<number>('wantsBudget', 200); // Default budget for Wants

  const addReceipt = (newReceipt: Receipt) => {
    setReceipts(prevReceipts => [newReceipt, ...prevReceipts]);
  };

  // New: Function to update an existing receipt
  const updateReceipt = (updatedReceipt: Receipt) => {
    setReceipts(prevReceipts => 
      prevReceipts.map(receipt => 
        receipt.id === updatedReceipt.id ? updatedReceipt : receipt
      )
    );
  };
  
  const deleteReceipt = (id: string) => {
    setReceipts(receipts.filter(r => r.id !== id));
  }

  return (
    <AppContext.Provider value={{ receipts, addReceipt, updateReceipt, deleteReceipt, budget, setBudget, needsBudget, setNeedsBudget, wantsBudget, setWantsBudget }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};