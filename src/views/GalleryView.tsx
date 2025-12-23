import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase';
import { collection, query, where, onSnapshot, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { TrashIcon, PhotoIcon } from '../../components/icons';

interface FirestoreReceipt {
    id: string;
    imageUrl: string;
    dateAdded: any;
    status: string;
    userId: string;
    storeName?: string;
    total?: string;
    category?: string;
    receiptType?: string;
    itemCount?: number;
}

const GalleryView: React.FC = () => {
    const { user } = useAuth();
    const [receipts, setReceipts] = useState<FirestoreReceipt[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedReceipt, setSelectedReceipt] = useState<FirestoreReceipt | null>(null);

    // Real-time listener for all receipts (processed)
    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        }

        const q = query(
            collection(db, 'receipts'),
            where('userId', '==', user.uid),
            where('status', '==', 'processed'),
            orderBy('dateAdded', 'desc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedReceipts: FirestoreReceipt[] = [];
            snapshot.forEach((doc) => {
                fetchedReceipts.push({
                    id: doc.id,
                    ...doc.data()
                } as FirestoreReceipt);
            });
            setReceipts(fetchedReceipts);
            setLoading(false);
        }, (error) => {
            console.error('Error fetching receipts:', error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    const handleDelete = async (receiptId: string) => {
        if (!window.confirm('Are you sure you want to delete this receipt?')) {
            return;
        }

        try {
            await deleteDoc(doc(db, 'receipts', receiptId));
            // The onSnapshot listener will automatically update the UI
        } catch (error) {
            console.error('Error deleting receipt:', error);
            alert('Failed to delete receipt. Please try again.');
        }
    };

    const formatDate = (timestamp: any) => {
        if (!timestamp) return 'Just now';

        let date: Date;
        if (timestamp.toDate) {
            date = timestamp.toDate();
        } else if (timestamp.seconds) {
            date = new Date(timestamp.seconds * 1000);
        } else {
            date = new Date(timestamp);
        }

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const getReceiptTypeBadge = (type?: string) => {
        switch (type) {
            case 'Grocery':
                return { emoji: '🛒', color: 'bg-green-500' };
            case 'Transport':
                return { emoji: '🚌', color: 'bg-blue-500' };
            default:
                return { emoji: '📄', color: 'bg-purple-500' };
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="text-center py-12">
                <p className="text-gray-500 dark:text-gray-400">Please sign in to view your receipts</p>
            </div>
        );
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Receipt Gallery</h1>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                    {receipts.length} receipt{receipts.length !== 1 ? 's' : ''}
                </div>
            </div>

            {receipts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {receipts.map((receipt, index) => {
                        const badge = getReceiptTypeBadge(receipt.receiptType);
                        return (
                            <div
                                key={receipt.id}
                                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:scale-105 animate-fade-in"
                                style={{ animationDelay: `${index * 50}ms` }}
                            >
                                {/* Image */}
                                <div
                                    className="aspect-square bg-gray-100 dark:bg-gray-700 relative cursor-pointer"
                                    onClick={() => setSelectedReceipt(receipt)}
                                >
                                    <img
                                        src={receipt.imageUrl}
                                        alt={receipt.storeName || 'Receipt'}
                                        className="w-full h-full object-cover"
                                        loading="lazy"
                                    />
                                    {/* Receipt Type Badge */}
                                    <div className="absolute top-2 left-2">
                                        <span className={`px-2 py-1 ${badge.color} text-white text-xs font-semibold rounded-full shadow flex items-center gap-1`}>
                                            <span>{badge.emoji}</span>
                                            <span>{receipt.receiptType || 'General'}</span>
                                        </span>
                                    </div>
                                    {/* Delete Button */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete(receipt.id);
                                        }}
                                        className="absolute top-2 right-2 p-2 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg transition-colors"
                                        title="Delete receipt"
                                    >
                                        <TrashIcon className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Details */}
                                <div className="p-4">
                                    <h3 className="font-semibold text-lg text-gray-800 dark:text-white truncate">
                                        {receipt.storeName || 'Unknown Store'}
                                    </h3>
                                    <div className="flex justify-between items-center mt-2">
                                        <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                            ${receipt.total || '0.00'}
                                        </span>
                                        <span className="text-sm text-gray-500 dark:text-gray-400">
                                            {receipt.itemCount || 0} items
                                        </span>
                                    </div>
                                    <div className="mt-2 flex justify-between items-center">
                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                            {formatDate(receipt.dateAdded)}
                                        </span>
                                        {receipt.category && (
                                            <span className="text-xs px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded-full">
                                                {receipt.category}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-64 text-center text-gray-500 dark:text-gray-400 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                    <PhotoIcon className="w-16 h-16 mb-4 text-gray-400 dark:text-gray-500" />
                    <p className="text-lg font-semibold">No receipts yet.</p>
                    <p className="mt-1 text-sm">Scan a receipt to get started!</p>
                </div>
            )}

            {/* Receipt Detail Modal */}
            {selectedReceipt && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
                    onClick={() => setSelectedReceipt(null)}
                >
                    <div
                        className="bg-white dark:bg-gray-800 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-4">
                                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                                    {selectedReceipt.storeName || 'Receipt Details'}
                                </h2>
                                <button
                                    onClick={() => setSelectedReceipt(null)}
                                    className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <img
                                src={selectedReceipt.imageUrl}
                                alt={selectedReceipt.storeName || 'Receipt'}
                                className="w-full rounded-lg mb-4"
                            />

                            <div className="space-y-2">
                                <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">Total:</span>
                                    <span className="font-bold text-xl text-purple-600 dark:text-purple-400">
                                        ${selectedReceipt.total || '0.00'}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">Category:</span>
                                    <span className="font-semibold">{selectedReceipt.category || 'N/A'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">Type:</span>
                                    <span className="font-semibold">{selectedReceipt.receiptType || 'General'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">Items:</span>
                                    <span className="font-semibold">{selectedReceipt.itemCount || 0}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">Date:</span>
                                    <span className="font-semibold">{formatDate(selectedReceipt.dateAdded)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default GalleryView;