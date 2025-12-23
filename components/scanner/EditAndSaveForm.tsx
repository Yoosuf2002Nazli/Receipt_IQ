import React, { useState, useMemo } from 'react';
import { Receipt, Category, ReceiptType } from '../../types';
import { TrashIcon } from '../icons';

interface EditAndSaveFormProps {
  receipt: Omit<Receipt, 'id' | 'type' | 'imageDataUrl'>;
  onSave: (updatedReceipt: Omit<Receipt, 'id' | 'imageDataUrl'>) => void;
  onDiscard: () => void;
  isSaving?: boolean;
}

const EditAndSaveForm: React.FC<EditAndSaveFormProps> = ({ receipt, onSave, onDiscard, isSaving = false }) => {
  const [editableReceipt, setEditableReceipt] = useState(receipt);

  const calculatedTotal = useMemo(() => {
    return editableReceipt.items.reduce((acc, item) => acc + (parseFloat(item.price) || 0), 0).toFixed(2);
  }, [editableReceipt.items]);

  const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setEditableReceipt(prev => ({ ...prev, [name]: value }));
  };

  const handleItemChange = (index: number, field: 'name' | 'price', value: string) => {
    const newItems = [...editableReceipt.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setEditableReceipt(prev => ({ ...prev, items: newItems }));
  };

  const handleAddItem = () => {
    setEditableReceipt(prev => ({
      ...prev,
      items: [...prev.items, { name: '', price: '' }]
    }));
  };

  const handleRemoveItem = (index: number) => {
    const newItems = editableReceipt.items.filter((_, i) => i !== index);
    setEditableReceipt(prev => ({ ...prev, items: newItems }));
  };

  const handleSaveClick = (type: 'income' | 'expense') => {
    onSave({ ...editableReceipt, total: calculatedTotal, type });
  }

  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 animate-fade-in">
      <h2 className="text-xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">3. Edit & Save</h2>

      {/* Receipt Type Badge */}
      <div className="mb-4 flex items-center justify-center">
        {editableReceipt.receiptType === ReceiptType.Grocery && (
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full border border-green-300 dark:border-green-700">
            <span className="text-xl">🛒</span>
            <span className="font-semibold">Grocery Receipt</span>
            <span className="text-sm opacity-75">({editableReceipt.itemCount} items)</span>
          </div>
        )}
        {editableReceipt.receiptType === ReceiptType.Transport && (
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full border border-blue-300 dark:border-blue-700">
            <span className="text-xl">🚌</span>
            <span className="font-semibold">Transport Ticket</span>
            <span className="text-sm opacity-75">({editableReceipt.itemCount} items)</span>
          </div>
        )}
        {editableReceipt.receiptType === ReceiptType.General && (
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full border border-purple-300 dark:border-purple-700">
            <span className="text-xl">📄</span>
            <span className="font-semibold">General Receipt</span>
            <span className="text-sm opacity-75">({editableReceipt.itemCount} items)</span>
          </div>
        )}
      </div>

      <div className="space-y-4 mb-6">
        <div>
          <label htmlFor="storeName" className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Store Name</label>
          <input
            type="text" id="storeName" name="storeName"
            value={editableReceipt.storeName} onChange={handleFieldChange}
            className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Date</label>
            <input
              type="date" id="date" name="date"
              value={editableReceipt.date} onChange={handleFieldChange}
              className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
            />
          </div>
          <div>
            <label htmlFor="total" className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total</label>
            <input
              type="text" id="total" name="total"
              value={calculatedTotal} readOnly
              className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
            />
          </div>
        </div>
        <div>
          <label htmlFor="category" className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Category</label>
          <select
            id="category" name="category" value={editableReceipt.category}
            onChange={handleFieldChange}
            className="w-full p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
          >
            {Object.values(Category).map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>
        <div>
          <h3 className="text-md font-semibold text-gray-700 dark:text-gray-300 mb-2">Items</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
            {editableReceipt.items.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="text" placeholder="Item name" value={item.name}
                  onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                  className="flex-grow p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-cyan-500"
                />
                <input
                  type="text" placeholder="Price" value={item.price}
                  onChange={(e) => handleItemChange(index, 'price', e.target.value)}
                  className="w-28 p-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-1 focus:ring-cyan-500"
                />
                <button onClick={() => handleRemoveItem(index)} className="p-2 text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors">
                  <TrashIcon className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
          <button
            onClick={handleAddItem}
            className="mt-2 text-sm text-cyan-600 dark:text-cyan-400 hover:text-cyan-500 dark:hover:text-cyan-300 font-semibold"
          >
            + Add Item
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={() => handleSaveClick('expense')}
          disabled={isSaving}
          className="flex-1 font-bold py-2 px-4 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSaving ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Saving...
            </>
          ) : (
            'Save as Expense'
          )}
        </button>
        <button
          onClick={() => handleSaveClick('income')}
          disabled={isSaving}
          className="flex-1 font-bold py-2 px-4 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSaving ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Saving...
            </>
          ) : (
            'Save as Income'
          )}
        </button>
        <button
          onClick={onDiscard}
          disabled={isSaving}
          className="flex-1 font-bold py-2 px-4 rounded-lg bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Discard
        </button>
      </div>
    </div>
  );
};

export default EditAndSaveForm;