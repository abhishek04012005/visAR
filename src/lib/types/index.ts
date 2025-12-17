// Types for AR Object Detection Application

export interface DetectionResult {
  class: string;
  score: number;
  bbox: [number, number, number, number];
}

export interface VirtualAnchor {
  id: string;
  objectName: string;
  position: {
    x: number;
    y: number;
    z: number;
  };
  confidence: number;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  timestamp: number;
}

export interface ARObject {
  id: string;
  name: string;
  modelUrl: string;
  scale: number;
  rotation: {
    x: number;
    y: number;
    z: number;
  };
  anchor: VirtualAnchor;
  metadata?: ObjectMetadata;
}

export interface ObjectMetadata {
  title: string;
  description: string;
  category: string;
  funFacts?: string[];
  pronunciation?: string;
  etymology?: string;
  scientificName?: string;
}

export interface SketchfabModel {
  uid: string;
  name: string;
  publishedAt: string;
  thumbnailUrl: string;
  viewerUrl: string;
  downloadUrl?: string;
  license: string;
  author: {
    uid: string;
    username: string;
    profileUrl: string;
  };
}

export interface UserSession {
  userId: string;
  sessionId: string;
  startTime: number;
  detectedObjects: DetectionResult[];
  arObjects: ARObject[];
}

export interface VoiceCommand {
  text: string;
  confidence: number;
  command: 'rotate' | 'scale' | 'info' | 'screenshot' | 'remove' | 'reset';
  parameters?: Record<string, any>;
}

export interface NarrationData {
  text: string;
  audioUrl?: string;
  duration: number;
  language: string;
}
