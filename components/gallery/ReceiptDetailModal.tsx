import React, { useState } from 'react';
import { Receipt } from '../../types';
import { XMarkIcon, TrashIcon, PencilIcon } from '../icons';
import { useAppContext } from '../../context/AppContext';
import EditReceiptForm from './EditReceiptForm';

interface ReceiptDetailModalProps {
    receipt: Receipt;
    onClose: () => void;
}

const ReceiptDetailModal: React.FC<ReceiptDetailModalProps> = ({ receipt, onClose }) => {
    const { deleteReceipt, updateReceipt } = useAppContext();
    const [isEditing, setIsEditing] = useState(false);

    const handleDelete = () => {
        if (window.confirm("Are you sure you want to delete this receipt?")) {
            deleteReceipt(receipt.id);
            onClose();
        }
    }

    const handleUpdate = (updatedReceipt: Receipt) => {
        updateReceipt(updatedReceipt);
        setIsEditing(false);
    }

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 animate-fade-in"
            onClick={onClose}
        >
            <div 
                className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col animate-modal-in"
                onClick={(e) => e.stopPropagation()}
            >
                {isEditing ? (
                    <EditReceiptForm receipt={receipt} onSave={handleUpdate} onCancel={() => setIsEditing(false)} />
                ) : (
                    <>
                        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
                            <h2 className="text-xl font-bold">{receipt.storeName}</h2>
                            <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700">
                                <XMarkIcon className="w-6 h-6" />
                            </button>
                        </div>
                        
                        <div className="flex-grow overflow-y-auto p-6 space-y-6">
                            <div className="w-full h-64 bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600">
                                <img src={receipt.imageDataUrl} alt="Receipt" className="w-full h-full object-contain"/>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <p className="font-semibold text-gray-500 dark:text-gray-400">Date</p>
                                    <p>{receipt.date}</p>
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-500 dark:text-gray-400">Category</p>
                                    <p>{receipt.category}</p>
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-500 dark:text-gray-400">Type</p>
                                    <p className={`capitalize font-medium ${receipt.type === 'expense' ? 'text-red-500' : 'text-green-500'}`}>{receipt.type}</p>
                                </div>
                                <div>
                                    <p className="font-semibold text-gray-500 dark:text-gray-400">Total</p>
                                    <p className="font-bold text-lg">{receipt.total}</p>
                                </div>
                            </div>
                            
                            <div>
                                <h3 className="text-md font-semibold mb-2 text-gray-700 dark:text-gray-300">Items</h3>
                                {receipt.items && receipt.items.length > 0 ? (
                                    <ul className="space-y-2 text-gray-600 dark:text-gray-400 text-sm border-t border-gray-200 dark:border-gray-700 pt-3">
                                        {receipt.items.map((item, i) => (
                                            <li key={i} className="flex justify-between items-center">
                                                <span className="pr-4">{item.name}</span>
                                                <span className="font-mono text-gray-700 dark:text-gray-300 flex-shrink-0">{item.price}</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-gray-500 text-sm">No items found.</p>
                                )}
                            </div>
                        </div>

                        <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex gap-4">
                             <button
                                onClick={() => setIsEditing(true)}
                                className="w-full flex items-center justify-center gap-2 font-semibold py-2 px-4 rounded-lg bg-cyan-100 dark:bg-cyan-900/40 text-cyan-600 dark:text-cyan-400 hover:bg-cyan-200 dark:hover:bg-cyan-900/60 transition-colors"
                            >
                                <PencilIcon className="w-5 h-5"/>
                                Edit Receipt
                            </button>
                            <button
                                onClick={handleDelete}
                                className="w-full flex items-center justify-center gap-2 font-semibold py-2 px-4 rounded-lg bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/60 transition-colors"
                            >
                                <TrashIcon className="w-5 h-5"/>
                                Delete Receipt
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default ReceiptDetailModal;
