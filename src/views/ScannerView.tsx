import React, { useState, useCallback } from 'react';
import { Tab } from '../../App';
import { ImageUploader } from '../../components/ImageUploader';
import { analyzeReceipt } from '../services/geminiService';
import { Receipt, Category } from '../../types';
import { useAppContext } from '../../context/AppContext';
import EditAndSaveForm from '../../components/scanner/EditAndSaveForm';
import { CameraIcon, XCircleIcon } from '../../components/icons';
import CameraCapture from '../../components/camera/CameraCapture';
import hash from 'object-hash';
import { db, storage, auth } from '../../firebase';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface ScannerViewProps {
  setActiveTab: (tab: Tab) => void;
}

const ScannerView: React.FC<ScannerViewProps> = ({ setActiveTab }) => {
  const { addReceipt, receipts } = useAppContext();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [showReviewScreen, setShowReviewScreen] = useState<boolean>(false);
  const [pendingReceipt, setPendingReceipt] = useState<Omit<Receipt, 'id' | 'type' | 'imageDataUrl'> | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const resetState = () => {
    setImageFile(null);
    setImageDataUrl(null);
    setShowReviewScreen(false);
    setError(null);
    setPendingReceipt(null);
    setIsLoading(false);
  }

  const handleImageUpload = useCallback((file: File, dataUrl: string) => {
    resetState();
    const imageHash = hash(dataUrl);
    if (receipts.some(r => r.id === imageHash)) {
      setError("This receipt has already been uploaded.");
      return;
    }
    setImageFile(file);
    setImageDataUrl(dataUrl);
    setShowReviewScreen(true); // Show review screen instead of analyzing immediately
  }, [receipts]);

  const handleRetake = () => {
    setImageFile(null);
    setImageDataUrl(null);
    setShowReviewScreen(false);
    setError(null);
  };

  const handleAnalyze = useCallback(async () => {
    if (!imageFile) {
      setError('Please upload an image first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setPendingReceipt(null);
    setShowReviewScreen(false);

    try {
      const result = await analyzeReceipt(imageFile);
      setPendingReceipt(result);
    } catch (err) {
      if (err instanceof Error && err.message === "UNCLEAR_RECEIPT") {
        setError("The uploaded receipt image is unclear. Please try again with a clearer image.");
      } else {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(`Analysis failed: ${errorMessage}`);
      }
    } finally {
      setIsLoading(false);
    }
  }, [imageFile]);

  const handleSave = async (updatedReceipt: Omit<Receipt, 'id' | 'imageDataUrl'>) => {
    if (!updatedReceipt || !imageDataUrl || !auth.currentUser) {
      setError('Missing required data to save receipt.');
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      // Step 1: Upload image to Firebase Storage
      const storageRef = ref(storage, `receipts/${auth.currentUser.uid}/${Date.now()}`);
      await uploadString(storageRef, imageDataUrl, 'data_url');
      const downloadURL = await getDownloadURL(storageRef);

      // Step 2: Create receipt object for Firestore
      const newReceipt = {
        userId: auth.currentUser.uid,
        storeName: updatedReceipt.storeName,
        total: updatedReceipt.total,
        date: updatedReceipt.date,
        category: updatedReceipt.category,
        items: updatedReceipt.items,
        receiptType: updatedReceipt.receiptType || 'General',
        itemCount: updatedReceipt.itemCount || 0,
        imageUrl: downloadURL,
        dateAdded: serverTimestamp(),
        status: 'processed'
      };

      // Step 3: Save to Firestore
      await addDoc(collection(db, 'receipts'), newReceipt);

      // Step 4: Finish - reset and navigate
      resetState();
      setActiveTab('gallery');
    } catch (err) {
      console.error('Error saving receipt:', err);
      setError('Failed to save receipt to cloud. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Review Screen */}
      {showReviewScreen && imageDataUrl ? (
        <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">Review Your Receipt</h2>

          {/* Helper Text */}
          <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg border border-blue-200 dark:border-blue-700">
            <p className="text-sm text-blue-700 dark:text-blue-300">
              ℹ️ Make sure text is clear and readable before analyzing.
            </p>
          </div>

          {/* Image Preview with Scroll */}
          <div className="mb-6 max-h-96 overflow-y-auto border-2 border-gray-300 dark:border-gray-600 rounded-lg">
            <img
              src={imageDataUrl}
              alt="Receipt Preview"
              className="w-full h-auto"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleRetake}
              className="flex-1 flex items-center justify-center gap-2 font-semibold py-3 px-4 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors"
            >
              <XCircleIcon className="w-5 h-5" />
              Retake
            </button>
            <button
              onClick={handleAnalyze}
              disabled={isLoading}
              className="flex-1 flex items-center justify-center gap-2 font-bold py-3 px-4 rounded-lg bg-gradient-to-r from-purple-500 to-cyan-500 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:from-purple-600 hover:to-cyan-600 transition-all duration-300"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing...
                </>
              ) : (
                <>
                  ✅ Analyze Receipt
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Upload Section */}
          <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">1. Add a Receipt</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Upload a clear image of your receipt or use your camera.
            </p>
            <ImageUploader onImageUpload={handleImageUpload} imageDataUrl={imageDataUrl} />
            <button
              onClick={() => setIsCameraOpen(true)}
              className="w-full mt-4 flex items-center justify-center gap-2 font-semibold py-2 px-4 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              <CameraIcon className="w-5 h-5" />
              Use Camera
            </button>
          </div>
        </>
      )}

      {error && (
        <div className="flex flex-col items-center justify-center text-center text-red-500 dark:text-red-400 bg-red-100 dark:bg-red-900/30 p-4 rounded-lg">
          <XCircleIcon className="w-8 h-8 mb-2" />
          <p className="font-semibold">An Error Occurred</p>
          <p className="text-sm">{error}</p>
        </div>
      )}
      {pendingReceipt && !isLoading && (
        <EditAndSaveForm receipt={pendingReceipt} onSave={handleSave} onDiscard={resetState} isSaving={isSaving} />
      )}
      {isCameraOpen && <CameraCapture onClose={() => setIsCameraOpen(false)} onCapture={handleImageUpload} />}
    </div>
  );
};

export default ScannerView;