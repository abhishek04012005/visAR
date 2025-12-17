'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { useRouter } from 'next/navigation';
import CameraFeed from '@/components/CameraFeed';
import ARScene from '@/components/ARScene';
import VoiceControl from '@/components/VoiceControl';
import { DetectionResult, ARObject, VoiceCommand, ObjectMetadata } from '@/lib/types';
import { boundingBoxToAnchor, calculateScale, generateId, filterDetections } from '@/lib/utils';
import { searchSketchfabModels } from '@/lib/sketchfab';
import { voiceInteraction } from '@/lib/voiceInteraction';

interface ObjectInfo {
  title: string;
  description: string;
  funFacts: string[];
  pronunciation: string;
}

// Object information database
const objectDatabase: Record<string, ObjectInfo> = {
  apple: {
    title: 'Apple',
    description: 'A sweet fruit grown on apple trees, rich in fiber and vitamin C.',
    funFacts: ['Apples float because they are 25% air', 'There are over 7,500 varieties of apples worldwide'],
    pronunciation: 'AP-ul',
  },
  banana: {
    title: 'Banana',
    description: 'A yellow tropical fruit high in potassium and easy to digest.',
    funFacts: ['Bananas are berries, but strawberries are not', 'A banana is technically a berry'],
    pronunciation: 'buh-NAN-uh',
  },
  dog: {
    title: 'Dog',
    description: 'A loyal domesticated animal and popular pet known for its companionship.',
    funFacts: ['Dogs have a sense of smell 10,000 to 100,000 times more sensitive than humans', 'Dogs can understand about 250 words'],
    pronunciation: 'dawg',
  },
  cat: {
    title: 'Cat',
    description: 'An independent domesticated feline animal, popular as a pet.',
    funFacts: ['Cats spend 70% of their lives sleeping', 'Cats have a third eyelid called the nictitating membrane'],
    pronunciation: 'kat',
  },
  person: {
    title: 'Person',
    description: 'A human being, an individual member of the human species.',
    funFacts: ['The human body contains 37.2 trillion cells', 'It takes 17 muscles to smile'],
    pronunciation: 'PUR-sun',
  },
};

export default function ARPage() {
  const router = useRouter();
  const [detections, setDetections] = useState<DetectionResult[]>([]);
  const [arObjects, setArObjects] = useState<ARObject[]>([]);
  const [selectedObject, setSelectedObject] = useState<ARObject | null>(null);
  const [isNarrating, setIsNarrating] = useState(false);
  const [isSpeechEnabled, setIsSpeechEnabled] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [lastDetectedClass, setLastDetectedClass] = useState<string | null>(null);
  const [detectionHoldTime, setDetectionHoldTime] = useState<number>(0);

  // Process detections and create AR objects
  const handleDetectionsUpdate = useCallback(
    async (newDetections: DetectionResult[]) => {
      // Filter by confidence
      const filtered = filterDetections(newDetections, 0.5);

      // Get the highest confidence detection
      const topDetection = filtered.length > 0 ? filtered[0] : null;

      // Check if we have a new detection (different from last one)
      if (topDetection && topDetection.class !== lastDetectedClass) {
        // New object detected - hold for 1 second before creating AR object
        setLastDetectedClass(topDetection.class);
        setDetectionHoldTime(0);
        setDetections(filtered);

        // Wait 1 second before creating AR object
        const holdTimer = setTimeout(async () => {
          // Check if detection still exists and hasn't been cleared
          if (lastDetectedClass === topDetection.class && !selectedObject && !isLoading) {
            await createARObject(topDetection);
          }
        }, 1000);

        return () => clearTimeout(holdTimer);
      } else if (topDetection && topDetection.class === lastDetectedClass) {
        // Same object still being detected - update hold time
        setDetectionHoldTime(prev => Math.min(prev + 16, 1000)); // ~60fps update
      } else if (filtered.length === 0) {
        // No detection - ready for new object
        setLastDetectedClass(null);
        setDetectionHoldTime(0);
      }

      setDetections(filtered);
    },
    [lastDetectedClass, selectedObject, isLoading]
  );

  // Create AR object from detection
  const createARObject = async (detection: DetectionResult) => {
    setIsLoading(true);
    try {
      // Create virtual anchor
      const anchor = boundingBoxToAnchor(detection, 640, 480);

      // Get object metadata from database
      const info = objectDatabase[detection.class] || {
        title: detection.class.charAt(0).toUpperCase() + detection.class.slice(1),
        description: `This is a ${detection.class}`,
        funFacts: ['An interesting object you detected!'],
        pronunciation: detection.class,
      };

      // Use placeholder cube (3D model loading requires complex setup)
      // In production, this would fetch from Sketchfab
      const modelUrl = '/models/placeholder.glb';

      // Create AR object
      const arObject: ARObject = {
        id: generateId(),
        name: detection.class,
        modelUrl,
        scale: calculateScale(detection.bbox),
        rotation: { x: 0, y: 0, z: 0 },
        anchor,
        metadata: {
          title: info.title,
          description: info.description,
          category: 'detected-object',
          funFacts: info.funFacts,
          pronunciation: info.pronunciation,
        },
      };

      // Add object to scene and select it
      setArObjects(prev => [...prev, arObject]);
      setSelectedObject(arObject);

      // Narrate information if speech is enabled
      if (isSpeechEnabled && !isNarrating) {
        await narrateObject(arObject);
      }
    } catch (error) {
      console.error('Error creating AR object:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Narrate object information
  const narrateObject = async (arObject: ARObject) => {
    if (!arObject.metadata || isNarrating) return;

    setIsNarrating(true);
    try {
      await voiceInteraction.narrateObject(
        arObject.metadata.title,
        arObject.metadata.description,
        arObject.metadata.funFacts
      );
    } catch (error) {
      console.error('Error narrating object:', error);
    } finally {
      setIsNarrating(false);
    }
  };

  // Handle voice commands
  const handleVoiceCommand = (command: VoiceCommand) => {
    if (!selectedObject) return;

    const updateObject = (updates: Partial<ARObject>) => {
      setArObjects(prev =>
        prev.map(obj =>
          obj.id === selectedObject.id ? { ...obj, ...updates } : obj
        )
      );
      setSelectedObject(prev =>
        prev ? { ...prev, ...updates } : null
      );
    };

    switch (command.command) {
      case 'rotate':
        const angle = (command.parameters?.angle || 45) * (Math.PI / 180);
        updateObject({
          rotation: {
            x: selectedObject.rotation.x,
            y: selectedObject.rotation.y + angle,
            z: selectedObject.rotation.z,
          },
        });
        break;

      case 'scale':
        const newScale = command.parameters?.scale || 1.5;
        updateObject({ scale: selectedObject.scale * newScale });
        break;

      case 'info':
        if (selectedObject.metadata) {
          narrateObject(selectedObject);
        }
        break;

      case 'screenshot':
        // Trigger screenshot
        const canvas = document.querySelector('canvas');
        if (canvas) {
          const link = document.createElement('a');
          link.href = canvas.toDataURL('image/png');
          link.download = `ar-screenshot-${Date.now()}.png`;
          link.click();
        }
        break;

      case 'remove':
        setArObjects(prev =>
          prev.filter(obj => obj.id !== selectedObject.id)
        );
        setSelectedObject(null);
        break;

      case 'reset':
        setArObjects([]);
        setDetections([]);
        setSelectedObject(null);
        break;
    }
  };

  return (
    <div className="w-screen h-screen bg-black flex overflow-hidden">
      {/* Main AR View */}
      <div className="flex-1 relative">
        <CameraFeed onDetectionsUpdate={handleDetectionsUpdate} />

        {/* Header with back button */}
        <div className="absolute top-4 left-4 z-20">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 bg-black bg-opacity-60 hover:bg-opacity-80 text-white px-4 py-2 rounded-lg transition-all"
          >
            <ArrowLeft size={20} />
            Back
          </button>
        </div>

        {/* Speech Toggle */}
        <button
          onClick={() => setIsSpeechEnabled(!isSpeechEnabled)}
          className="absolute bottom-4 right-4 bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-full transition-all z-20"
        >
          {isSpeechEnabled ? <Volume2 size={24} /> : <VolumeX size={24} />}
        </button>
      </div>

      {/* Side Panel */}
      <div className="w-96 bg-gray-900 text-white overflow-y-auto border-l border-gray-700">
        <div className="p-6 space-y-6">
          {/* Title */}
          <div>
            <h1 className="text-2xl font-bold">AR Scanner</h1>
            <p className="text-gray-400 text-sm mt-2">
              Point your camera at objects to scan them in AR
            </p>
          </div>

          {/* Voice Control */}
          <div>
            <h2 className="text-lg font-semibold mb-3">Voice Control</h2>
            <VoiceControl onCommand={handleVoiceCommand} isEnabled={selectedObject !== null} />
          </div>

          {/* Detected Objects */}
          <div>
            <h2 className="text-lg font-semibold mb-3">Detected Objects ({detections.length})</h2>
            {lastDetectedClass && !selectedObject && (
              <div className="bg-yellow-900 bg-opacity-40 border border-yellow-600 p-2 rounded mb-3">
                <p className="text-yellow-300 text-sm font-medium">
                  🔍 Scanning: <span className="capitalize">{lastDetectedClass}</span>
                </p>
              </div>
            )}
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {detections.slice(0, 5).map((det, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded text-sm border transition-all ${
                    lastDetectedClass === det.class && !selectedObject
                      ? 'bg-yellow-900 bg-opacity-60 border-yellow-500'
                      : 'bg-gray-800 border-gray-700'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-medium capitalize">{det.class}</span>
                    <span className="text-green-400">
                      {(det.score * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AR Objects */}
          <div>
            <h2 className="text-lg font-semibold mb-3">AR Objects ({arObjects.length})</h2>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {arObjects.map(obj => (
                <button
                  key={obj.id}
                  onClick={() => setSelectedObject(obj)}
                  className={`w-full text-left p-3 rounded border transition-all ${
                    selectedObject?.id === obj.id
                      ? 'bg-blue-600 border-blue-500'
                      : 'bg-gray-800 border-gray-700 hover:border-gray-600'
                  }`}
                >
                  <div className="font-medium">{obj.metadata?.title || obj.name}</div>
                  <div className="text-xs text-gray-400 mt-1">
                    Confidence: {(obj.anchor.confidence * 100).toFixed(0)}%
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Selected Object Info */}
          {selectedObject?.metadata && (
            <div className="bg-blue-900 p-4 rounded border border-blue-700">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{selectedObject.metadata.title}</h3>
                  <p className="text-xs text-blue-300 mt-1">
                    Confidence: {(selectedObject.anchor.confidence * 100).toFixed(0)}%
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSelectedObject(null);
                    setArObjects([]);
                    setLastDetectedClass(null);
                    setDetectionHoldTime(0);
                  }}
                  className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-sm rounded transition-all"
                >
                  Clear
                </button>
              </div>
              
              <p className="text-sm text-gray-200 mb-3">
                {selectedObject.metadata.description}
              </p>
              
              {selectedObject.metadata.funFacts && selectedObject.metadata.funFacts.length > 0 && (
                <div className="bg-blue-800 bg-opacity-50 p-3 rounded border border-blue-600">
                  <p className="text-xs font-semibold text-blue-300 mb-2">💡 Fun Fact:</p>
                  <p className="text-sm text-gray-100">
                    {selectedObject.metadata.funFacts[0]}
                  </p>
                </div>
              )}

              {/* Detection Hold Progress */}
              {detectionHoldTime < 1000 && (
                <div className="mt-3">
                  <div className="text-xs text-gray-400 mb-1">Analyzing...</div>
                  <div className="w-full bg-gray-700 rounded-full h-1.5">
                    <div
                      className="bg-blue-500 h-1.5 rounded-full transition-all"
                      style={{ width: `${(detectionHoldTime / 1000) * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Detection Hold Progress (when analyzing) */}
          {!selectedObject && lastDetectedClass && detectionHoldTime < 1000 && (
            <div className="bg-yellow-900 bg-opacity-60 p-4 rounded border border-yellow-600">
              <p className="text-yellow-300 font-semibold mb-2">
                📸 Analyzing: <span className="capitalize">{lastDetectedClass}</span>
              </p>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-yellow-500 h-2 rounded-full transition-all"
                  style={{ width: `${(detectionHoldTime / 1000) * 100}%` }}
                />
              </div>
              <p className="text-xs text-yellow-200 mt-2">
                Hold the object steady...
              </p>
            </div>
          )}

          {/* Status */}
          {isLoading && (
            <div className="text-center text-yellow-400 text-sm">
              Loading 3D models...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
