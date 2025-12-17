// Utility functions for object detection and AR operations

import { DetectionResult, VirtualAnchor } from './types';

/**
 * Filter detections by confidence threshold
 */
export const filterDetections = (
  detections: DetectionResult[],
  minConfidence: number = 0.5
): DetectionResult[] => {
  return detections.filter(det => det.score >= minConfidence);
};

/**
 * Convert bounding box to virtual anchor
 */
export const boundingBoxToAnchor = (
  detection: DetectionResult,
  canvasWidth: number,
  canvasHeight: number
): VirtualAnchor => {
  const [x, y, width, height] = detection.bbox;

  // Normalize coordinates to -1 to 1 range (typical for 3D scenes)
  const normalizedX = (x + width / 2) / canvasWidth - 0.5;
  const normalizedY = 0.5 - (y + height / 2) / canvasHeight;

  return {
    id: `anchor-${Date.now()}-${Math.random()}`,
    objectName: detection.class,
    position: {
      x: normalizedX * 4, // Scale to reasonable 3D space
      y: normalizedY * 4,
      z: -3,
    },
    confidence: detection.score,
    boundingBox: {
      x,
      y,
      width,
      height,
    },
    timestamp: Date.now(),
  };
};

/**
 * Calculate object scale based on bounding box size
 */
export const calculateScale = (
  bbox: [number, number, number, number],
  baseScale: number = 1
): number => {
  const [, , width, height] = bbox;
  const area = width * height;
  const maxArea = 640 * 480; // Typical camera size
  return baseScale * Math.sqrt(area / maxArea);
};

/**
 * Debounce function for performance optimization
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout;
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Generate unique ID
 */
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Convert canvas position to 3D world position
 */
export const canvasTo3D = (
  canvasX: number,
  canvasY: number,
  canvasWidth: number,
  canvasHeight: number,
  depth: number = -5
): { x: number; y: number; z: number } => {
  const x = (canvasX / canvasWidth - 0.5) * 2;
  const y = -(canvasY / canvasHeight - 0.5) * 2;
  return { x, y, z: depth };
};

/**
 * Check if point is within bounding box
 */
export const isPointInBbox = (
  px: number,
  py: number,
  bbox: [number, number, number, number]
): boolean => {
  const [x, y, width, height] = bbox;
  return px >= x && px <= x + width && py >= y && py <= y + height;
};

/**
 * Calculate IoU (Intersection over Union) for bounding boxes
 */
export const calculateIoU = (
  box1: [number, number, number, number],
  box2: [number, number, number, number]
): number => {
  const [x1, y1, w1, h1] = box1;
  const [x2, y2, w2, h2] = box2;

  const xA = Math.max(x1, x2);
  const yA = Math.max(y1, y2);
  const xB = Math.min(x1 + w1, x2 + w2);
  const yB = Math.min(y1 + h1, y2 + h2);

  const intersection = Math.max(0, xB - xA) * Math.max(0, yB - yA);
  const union = w1 * h1 + w2 * h2 - intersection;

  return intersection / (union || 1);
};

/**
 * Group nearby detections (NMS - Non-maximum suppression)
 */
export const suppressNearbyDetections = (
  detections: DetectionResult[],
  iouThreshold: number = 0.5
): DetectionResult[] => {
  const sorted = [...detections].sort((a, b) => b.score - a.score);
  const keep: DetectionResult[] = [];

  for (const detection of sorted) {
    const hasOverlap = keep.some(
      kept => calculateIoU(detection.bbox, kept.bbox) > iouThreshold
    );
    if (!hasOverlap) {
      keep.push(detection);
    }
  }

  return keep;
};
