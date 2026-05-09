import React, { useRef, useEffect, useState, useCallback } from 'react';
import { CameraIcon, XMarkIcon } from '../icons';

interface CameraCaptureProps {
    onClose: () => void;
    onCapture: (file: File, dataUrl: string) => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onClose, onCapture }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let activeStream: MediaStream;
        const startCamera = async () => {
            try {
                activeStream = await navigator.mediaDevices.getUserMedia({ 
                    video: { facingMode: 'environment' } 
                });
                setStream(activeStream);
                if (videoRef.current) {
                    videoRef.current.srcObject = activeStream;
                }
            } catch (err) {
                console.error("Error accessing camera:", err);
                setError("Could not access the camera. Please check permissions.");
            }
        };

        startCamera();

        return () => {
            if (activeStream) {
                activeStream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const handleCapture = useCallback(() => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const context = canvas.getContext('2d');
            if (context) {
                context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
                const dataUrl = canvas.toDataURL('image/jpeg');
                canvas.toBlob(blob => {
                    if (blob) {
                        const file = new File([blob], `receipt-${Date.now()}.jpg`, { type: 'image/jpeg' });
                        onCapture(file, dataUrl);
                        onClose();
                    }
                }, 'image/jpeg');
            }
        }
    }, [onCapture, onClose]);

    return (
        <div className="fixed inset-0 bg-black z-50 flex flex-col animate-slide-in-up">
            <div className="relative flex-grow">
                {error ? (
                     <div className="w-full h-full flex flex-col items-center justify-center text-white p-4">
                        <p className="text-red-500 font-semibold mb-4">{error}</p>
                        <button 
                            onClick={onClose}
                            className="bg-gray-700 text-white px-6 py-2 rounded-lg"
                        >
                            Close
                        </button>
                    </div>
                ) : (
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover"></video>
                )}
                 <canvas ref={canvasRef} className="hidden"></canvas>
            </div>
            <div className="bg-black bg-opacity-50 h-24 flex items-center justify-around">
                 <button onClick={onClose} className="p-2 text-white">
                    <XMarkIcon className="w-8 h-8"/>
                </button>
                <button
                    onClick={handleCapture}
                    className="w-20 h-20 rounded-full border-4 border-white bg-white/30 flex items-center justify-center"
                    disabled={!!error}
                >
                    <CameraIcon className="w-10 h-10 text-white"/>
                </button>
                <div className="w-8 h-8"></div>
            </div>
        </div>
    );
};

export default CameraCapture;