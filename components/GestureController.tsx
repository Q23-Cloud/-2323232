import React, { useRef, useEffect, useState } from 'react';
import { analyzeGesture } from '../services/geminiService';
import { TreeState } from '../types';

interface GestureControllerProps {
  onUpdate: (state: TreeState, handX: number, handY: number) => void;
}

export const GestureController: React.FC<GestureControllerProps> = ({ onUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<'INIT' | 'READY' | 'SCANNING' | 'COOLDOWN' | 'ERROR'>('INIT');

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { width: 320, height: 240, frameRate: 15 } 
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setStatus('READY');
      } catch (err) {
        console.error("Camera access denied:", err);
        setStatus('ERROR');
      }
    };
    startCamera();
  }, []);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    let isActive = true;

    const tick = async () => {
      if (!isActive) return;
      if (!videoRef.current || !canvasRef.current || videoRef.current.readyState !== 4) {
        timeoutId = setTimeout(tick, 500);
        return;
      }

      setStatus('SCANNING');

      try {
        // Draw frame to canvas
        const ctx = canvasRef.current.getContext('2d');
        if (ctx) {
          canvasRef.current.width = videoRef.current.videoWidth;
          canvasRef.current.height = videoRef.current.videoHeight;
          ctx.drawImage(videoRef.current, 0, 0);
          
          // Get Base64
          const base64 = canvasRef.current.toDataURL('image/jpeg', 0.6).split(',')[1];
          
          // Call Gemini
          const result = await analyzeGesture(base64);
          
          // Update parent
          onUpdate(result.state, result.handX, result.handY);
          
          setStatus('COOLDOWN');
          // Success: Wait 4 seconds (Safe zone for 15 RPM limit)
          timeoutId = setTimeout(tick, 4000);
        }
      } catch (e: any) {
        console.error("Gesture Analysis Loop Error:", e);
        setStatus('ERROR');
        
        // Check for rate limit error
        const isRateLimit = e.toString().includes('429') || e.toString().includes('quota');
        const delay = isRateLimit ? 10000 : 5000; // Backoff significantly on rate limit
        
        timeoutId = setTimeout(tick, delay);
      }
    };

    // Start the loop with a slight initial delay
    timeoutId = setTimeout(tick, 2000);

    return () => {
      isActive = false;
      clearTimeout(timeoutId);
    };
  }, [onUpdate]);

  return (
    <div className={`absolute bottom-4 right-4 w-32 h-24 border-2 rounded-lg overflow-hidden shadow-lg z-50 transition-colors duration-300 ${status === 'ERROR' ? 'border-red-500 bg-red-900/20' : 'border-[#FFD700] bg-black'}`}>
      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        muted 
        className="w-full h-full object-cover opacity-50"
      />
      <canvas ref={canvasRef} className="hidden" />
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className={`text-[10px] font-mono px-1 rounded ${status === 'ERROR' ? 'text-red-300 bg-red-900/80' : 'text-white bg-black/50'}`}>
              {status === 'SCANNING' ? 'VISION: SCANNING' : 
               status === 'COOLDOWN' ? 'VISION: WAITING' :
               status === 'ERROR' ? 'VISION: OFFLINE' :
               'VISION: READY'}
          </span>
      </div>
    </div>
  );
};
