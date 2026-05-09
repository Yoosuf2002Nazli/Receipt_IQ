import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Receipt } from '../types';
import ReceiptCard from '../components/gallery/ReceiptCard';
import ReceiptDetailModal from '../components/gallery/ReceiptDetailModal';
import { CameraIcon, PlusIcon, PhotoIcon } from '../components/icons';
import { Tab } from '../App';
import CameraCapture from '../components/camera/CameraCapture';


interface GalleryViewProps {
    setActiveTab: (tab: Tab) => void;
}

const GalleryView: React.FC<GalleryViewProps> = ({ setActiveTab }) => {
    const { receipts } = useAppContext();
    const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
    const [isCameraOpen, setIsCameraOpen] = useState(false);

    const handleCameraCapture = (file: File, dataUrl: string) => {
        // For a real app, you would pass this to the scanner view.
        // For this demo, we'll just switch tabs.
        console.log("Captured image data, switching to scanner tab to process.");
        setActiveTab('scanner');
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold">Receipt Gallery</h1>
                <div className="flex gap-2">
                    <button
                        onClick={() => setActiveTab('scanner')}
                        className="flex items-center gap-2 font-semibold py-2 px-4 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    >
                        <PlusIcon className="w-5 h-5"/>
                        <span className="hidden sm:inline">Upload</span>
                    </button>
                     <button
                        onClick={() => setIsCameraOpen(true)}
                        className="flex items-center gap-2 font-semibold py-2 px-4 rounded-lg bg-cyan-500 text-white hover:bg-cyan-600 transition-colors"
                    >
                        <CameraIcon className="w-5 h-5"/>
                        <span className="hidden sm:inline">Capture</span>
                    </button>
                </div>
            </div>

            {receipts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {receipts.map((receipt, index) => (
                        <ReceiptCard 
                          key={receipt.id} 
                          receipt={receipt} 
                          onClick={() => setSelectedReceipt(receipt)}
                          style={{ animationDelay: `${index * 50}ms` }}
                        />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-64 text-center text-gray-500 dark:text-gray-400 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                    <PhotoIcon className="w-16 h-16 mb-4 text-gray-400 dark:text-gray-500" />
                    <p className="text-lg font-semibold">Your gallery is empty.</p>
                    <p className="mt-1 text-sm">Upload or capture a receipt to get started.</p>
                </div>
            )}
            
            {selectedReceipt && (
                <ReceiptDetailModal
                    receipt={selectedReceipt}
                    onClose={() => setSelectedReceipt(null)}
                />
            )}
            {isCameraOpen && <CameraCapture onClose={() => setIsCameraOpen(false)} onCapture={handleCameraCapture} />}
        </div>
    );
};

export default GalleryView;