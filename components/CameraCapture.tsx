import React, { useRef, useEffect, useState } from 'react';
import { Camera, X, Aperture } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (base64Image: string) => void;
  onClose: () => void;
}

const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please allow permissions.");
      onClose();
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleSnap = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Match canvas size to video stream
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        // Get base64 string (remove data prefix for easier API handling later if needed, 
        // but typically we keep it for preview, stripping it in service)
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8); 
        onCapture(dataUrl);
        onClose();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-black border border-cinema-gold rounded-sm overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10 bg-gradient-to-b from-black/80 to-transparent">
            <span className="text-cinema-gold font-mono text-xs uppercase tracking-widest flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                REC
            </span>
            <button onClick={onClose} className="text-white hover:text-red-500 transition-colors">
                <X className="w-6 h-6" />
            </button>
        </div>

        {/* Viewfinder */}
        <div className="relative aspect-[3/4] md:aspect-video bg-gray-900">
            <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="w-full h-full object-cover"
            />
            {/* Grid Overlay */}
            <div className="absolute inset-0 pointer-events-none opacity-30">
                <div className="w-full h-full border border-cinema-gold/20">
                    <div className="absolute left-1/3 top-0 bottom-0 w-[1px] bg-cinema-gold/20"></div>
                    <div className="absolute right-1/3 top-0 bottom-0 w-[1px] bg-cinema-gold/20"></div>
                    <div className="absolute top-1/3 left-0 right-0 h-[1px] bg-cinema-gold/20"></div>
                    <div className="absolute bottom-1/3 left-0 right-0 h-[1px] bg-cinema-gold/20"></div>
                </div>
            </div>
        </div>

        {/* Controls */}
        <div className="p-6 bg-cinema-900 flex justify-center items-center border-t border-cinema-700">
            <button 
                onClick={handleSnap}
                className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center group hover:border-cinema-gold transition-colors"
            >
                <div className="w-12 h-12 bg-white rounded-full group-hover:bg-cinema-gold transition-colors"></div>
            </button>
        </div>
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default CameraCapture;
