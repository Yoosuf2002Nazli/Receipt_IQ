import React from 'react';
import { Receipt } from '../../types';
import { TrashIcon } from '../icons';
import { useAppContext } from '../../context/AppContext';

interface ReceiptCardProps {
    receipt: Receipt;
    onClick: () => void;
    style?: React.CSSProperties;
}

const ReceiptCard: React.FC<ReceiptCardProps> = ({ receipt, onClick, style }) => {
    const isExpense = receipt.type === 'expense';
    const { deleteReceipt } = useAppContext();

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent the card's onClick from firing
        if (window.confirm('Are you sure you want to delete this receipt?')) {
            deleteReceipt(receipt.id);
        }
    };

    return (
        <div 
            onClick={onClick} 
            className="relative bg-white dark:bg-gray-800 rounded-lg shadow-md hover:shadow-xl border border-gray-200 dark:border-gray-700 cursor-pointer transition-all duration-300 transform hover:-translate-y-1 animate-fade-in"
            style={style}
        >
            <button 
                onClick={handleDelete}
                className="absolute top-2 right-2 z-10 p-1.5 bg-red-500/80 text-white rounded-full hover:bg-red-600/90 backdrop-blur-sm transition-colors"
                aria-label="Delete receipt"
            >
                <TrashIcon className="w-4 h-4"/>
            </button>
            <div className="w-full h-32 bg-gray-100 dark:bg-gray-700 rounded-t-lg overflow-hidden">
                <img src={receipt.imageDataUrl} alt={receipt.storeName} className="w-full h-full object-cover" />
            </div>
            <div className="p-4">
                <p className="text-sm text-gray-500 dark:text-gray-400">{receipt.date}</p>
                <h3 className="font-bold text-lg truncate mt-1">{receipt.storeName}</h3>
                <div className="flex justify-between items-end mt-2">
                    <p className="text-xs font-semibold px-2 py-1 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300">{receipt.category}</p>
                    <p className={`font-mono font-bold text-xl ${isExpense ? 'text-red-500' : 'text-green-500'}`}>{receipt.total}</p>
                </div>
            </div>
        </div>
    );
};

export default ReceiptCard;