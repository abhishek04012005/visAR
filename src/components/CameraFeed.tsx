'use client';

import React, { useEffect, useRef, useState } from 'react';
import { DetectionResult } from '@/lib/types';
import { objectDetector } from '@/lib/objectDetection';

interface CameraFeedProps {
  onDetectionsUpdate?: (detections: DetectionResult[]) => void;
  isActive?: boolean;
  facingMode?: 'user' | 'environment';
}

export default function CameraFeed({
  onDetectionsUpdate,
  isActive = true,
  facingMode = 'environment',
}: CameraFeedProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);
  const detectionIntervalRef = useRef<(() => void) | null>(null);

  // Ensure we're on the client side
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!isClient) return;

    const initCamera = async () => {
      try {
        console.log('Starting camera initialization...');
        
        // Check if mediaDevices is available
        if (!navigator?.mediaDevices?.getUserMedia) {
          console.error('mediaDevices API not available');
          setError('Camera API not available in this environment. Please use a modern browser with camera support.');
          return;
        }

        console.log('mediaDevices API is available');

        // Check if HTTPS is required
        if (window.location.protocol === 'http:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
          console.error('HTTP protocol detected on non-localhost');
          setError('Camera requires HTTPS. Please access via https:// or localhost');
          return;
        }

        console.log('Protocol check passed');

        // Check camera permissions status
        if (navigator.permissions?.query) {
          try {
            const permission = await navigator.permissions.query({ name: 'camera' as PermissionName });
            console.log('Camera permission status:', permission.state);
            if (permission.state === 'denied') {
              setError('Camera permission denied. Please enable camera access in your browser settings.');
              return;
            }
          } catch (err) {
            console.warn('Permission query not supported:', err);
          }
        }

        // Initialize object detector
        if (!objectDetector.isReady()) {
          console.log('Initializing object detector...');
          await objectDetector.initialize();
          console.log('Object detector initialized');
        }

        // Request camera access with fallback
        let stream: MediaStream | null = null;
        try {
          console.log('Requesting camera with facing mode:', facingMode);
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode,
              width: { ideal: 640 },
              height: { ideal: 480 },
            },
            audio: false,
          });
          console.log('Camera stream obtained with facing mode:', facingMode);
        } catch (err) {
          // Try without specific facing mode constraint
          console.warn(`Camera with facingMode: ${facingMode} failed, trying without constraint`, err);
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { ideal: 640 },
              height: { ideal: 480 },
            },
            audio: false,
          });
          console.log('Camera stream obtained without facing mode constraint');
        }

        if (!stream) {
          console.error('Failed to get media stream');
          setError('Failed to get camera stream');
          return;
        }

        console.log('Media stream received, setting up video element');

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          
          videoRef.current.onloadedmetadata = () => {
            console.log('Video metadata loaded, camera ready');
            setIsReady(true);
            setError(null);
          };
          
          videoRef.current.onerror = (e) => {
            console.error('Video element error:', e);
            setError('Failed to load video stream');
          };

          // Also handle play event
          videoRef.current.onplay = () => {
            console.log('Video playback started');
          };
        } else {
          console.error('Video ref is not available');
          setError('Video element not available');
        }
      } catch (err) {
        let errorMsg = 'Failed to access camera';
        
        if (err instanceof DOMException) {
          console.error('DOMException error name:', err.name);
          if (err.name === 'NotAllowedError') {
            errorMsg = 'Camera permission denied. Allow camera access and try again.';
          } else if (err.name === 'NotFoundError') {
            errorMsg = 'No camera device found on this device.';
          } else if (err.name === 'NotReadableError') {
            errorMsg = 'Camera is already in use by another application.';
          } else if (err.name === 'SecurityError') {
            errorMsg = 'Camera access blocked for security reasons. Ensure page is served over HTTPS.';
          } else if (err.name === 'OverconstrainedError') {
            errorMsg = 'Camera constraints not supported. Trying with default settings...';
          }
        } else if (err instanceof Error) {
          console.error('Error message:', err.message);
          errorMsg = err.message;
        }
        
        setError(errorMsg);
        console.error('Camera error:', err);
      }
    };

    if (isActive) {
      initCamera();
    }

    return () => {
      console.log('Cleaning up camera resources');
      if (videoRef.current?.srcObject) {
        (videoRef.current.srcObject as MediaStream)
          .getTracks()
          .forEach(track => {
            console.log('Stopping track:', track.kind);
            track.stop();
          });
      }
      if (detectionIntervalRef.current) {
        detectionIntervalRef.current();
      }
    };
  }, [isActive, facingMode, isClient]);

  useEffect(() => {
    if (!isReady || !videoRef.current) return;

    // Start continuous detection
    const cleanup = objectDetector.startContinuousDetection(
      videoRef.current,
      detections => {
        onDetectionsUpdate?.(detections);
      },
      100 // Detection every 100ms
    );

    detectionIntervalRef.current = cleanup;

    return () => {
      cleanup();
    };
  }, [isReady, onDetectionsUpdate]);

  return (
    <div className="relative w-full h-full bg-black">
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-75 z-50">
          <div className="text-white text-center px-6 max-w-sm">
            <p className="text-lg font-semibold mb-2">⚠️ Camera Error</p>
            <p className="text-sm text-gray-300 mb-4">{error}</p>
            <button
              onClick={() => {
                setError(null);
                window.location.reload();
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
            >
              Try Again
            </button>
          </div>
        </div>
      )}

      {!isReady && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black">
          <div className="text-white text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mb-4 mx-auto"></div>
            <p>Initializing camera...</p>
          </div>
        </div>
      )}

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover"
      />

      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Status indicator */}
      <div className="absolute top-4 left-4 flex items-center space-x-2">
        <div
          className={`w-3 h-3 rounded-full ${
            isReady ? 'bg-green-500' : 'bg-yellow-500'
          } animate-pulse`}
        />
        <span className="text-white text-sm font-medium">
          {isReady ? 'Live' : 'Initializing'}
        </span>
      </div>
    </div>
  );
}
