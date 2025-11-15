import React, { createContext, useContext, ReactNode } from 'react';
import { Receipt } from '../types';
import useLocalStorage from '../hooks/useLocalStorage';

interface AppContextType {
  receipts: Receipt[];
  addReceipt: (receipt: Receipt) => void;
  deleteReceipt: (id: string) => void;
  budget: number;
  setBudget: (budget: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [receipts, setReceipts] = useLocalStorage<Receipt[]>('receipts', []);
  const [budget, setBudget] = useLocalStorage<number>('monthlyBudget', 1000);

  const addReceipt = (newReceipt: Receipt) => {
    setReceipts(prevReceipts => [newReceipt, ...prevReceipts]);
  };
  
  const deleteReceipt = (id: string) => {
    setReceipts(receipts.filter(r => r.id !== id));
  }

  return (
    <AppContext.Provider value={{ receipts, addReceipt, deleteReceipt, budget, setBudget }}>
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