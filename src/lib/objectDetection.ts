// Object Detection Module using TensorFlow.js COCO-SSD

import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { DetectionResult } from '@/lib/types';
import { suppressNearbyDetections } from '@/lib/utils';

export class ObjectDetector {
  private model: cocoSsd.ObjectDetection | null = null;
  private isModelLoading: boolean = false;
  private detectionCallback: ((detections: DetectionResult[]) => void) | null = null;

  constructor() {
    // Initialize only on client side
    if (typeof window !== 'undefined') {
      this.initializeAsync();
    }
  }

  private async initializeAsync(): Promise<void> {
    if (typeof window === 'undefined') return;
    // Model will be loaded on demand in initialize()
  }

  /**
   * Initialize the COCO-SSD model
   */
  async initialize(): Promise<void> {
    if (typeof window === 'undefined') {
      console.warn('Cannot initialize object detector on server side');
      return;
    }

    if (this.model || this.isModelLoading) return;

    this.isModelLoading = true;
    try {
      // Ensure TensorFlow.js backend is ready
      await tf.ready();

      // Load the COCO-SSD model
      this.model = await cocoSsd.load();
      console.log('COCO-SSD model loaded successfully');
    } catch (error) {
      console.error('Failed to load COCO-SSD model:', error);
      throw error;
    } finally {
      this.isModelLoading = false;
    }
  }

  /**
   * Detect objects in a video frame
   */
  async detectObjects(
    imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement
  ): Promise<DetectionResult[]> {
    // Auto-initialize if not already done
    if (!this.model && !this.isModelLoading) {
      await this.initialize();
    }

    if (!this.model) {
      console.warn('Model still not ready for detection');
      return [];
    }

    try {
      const predictions = await this.model.detect(imageElement);

      // Convert predictions to our format
      const detections: DetectionResult[] = predictions.map((pred: any) => ({
        class: pred.class,
        score: pred.score,
        bbox: [
          pred.bbox[0],
          pred.bbox[1],
          pred.bbox[2],
          pred.bbox[3],
        ] as [number, number, number, number],
      }));

      // Apply non-maximum suppression to remove overlapping detections
      const filtered = suppressNearbyDetections(detections, 0.4);

      // Trigger callback if set
      if (this.detectionCallback) {
        this.detectionCallback(filtered);
      }

      return filtered;
    } catch (error) {
      console.error('Error during object detection:', error);
      return [];
    }
  }

  /**
   * Set callback for detection results
   */
  onDetection(callback: (detections: DetectionResult[]) => void): void {
    this.detectionCallback = callback;
  }

  /**
   * Start continuous detection from video stream
   */
  startContinuousDetection(
    videoElement: HTMLVideoElement,
    callback: (detections: DetectionResult[]) => void,
    intervalMs: number = 100
  ): () => void {
    this.detectionCallback = callback;

    // Ensure model is initialized before starting detection loop
    let isReady = false;
    const readyCheck = async () => {
      if (!isReady && !this.model && !this.isModelLoading) {
        await this.initialize();
      }
      isReady = this.model !== null;
    };

    // Initialize before starting loop
    readyCheck();

    const intervalId = setInterval(async () => {
      try {
        // Skip if model is still loading
        if (this.isModelLoading) {
          return;
        }
        
        // Auto-initialize if needed
        if (!this.model) {
          await this.initialize();
        }
        
        // Only detect if model is ready
        if (this.model) {
          await this.detectObjects(videoElement);
        }
      } catch (error) {
        console.error('Error in continuous detection:', error);
      }
    }, intervalMs);

    // Return cleanup function
    return () => clearInterval(intervalId);
  }

  /**
   * Cleanup and dispose model
   */
  dispose(): void {
    if (this.model) {
      this.model.dispose();
      this.model = null;
    }
  }

  /**
   * Check if model is ready
   */
  isReady(): boolean {
    return this.model !== null;
  }

  /**
   * Get list of supported classes
   */
  getSupportedClasses(): string[] {
    // COCO-SSD supports 90 classes
    return [
      'person', 'bicycle', 'car', 'motorcycle', 'airplane',
      'bus', 'train', 'truck', 'boat', 'traffic light',
      'fire hydrant', 'stop sign', 'parking meter', 'bench', 'cat',
      'dog', 'horse', 'sheep', 'cow', 'elephant',
      'bear', 'zebra', 'giraffe', 'backpack', 'umbrella',
      'handbag', 'tie', 'suitcase', 'frisbee', 'skis',
      'snowboard', 'sports ball', 'kite', 'baseball bat', 'baseball glove',
      'skateboard', 'surfboard', 'tennis racket', 'bottle', 'wine glass',
      'cup', 'fork', 'knife', 'spoon', 'bowl',
      'banana', 'apple', 'sandwich', 'orange', 'broccoli',
      'carrot', 'hot dog', 'pizza', 'donut', 'cake',
      'chair', 'couch', 'potted plant', 'bed', 'dining table',
      'toilet', 'tv', 'laptop', 'mouse', 'remote',
      'keyboard', 'microwave', 'oven', 'toaster', 'sink',
      'refrigerator', 'book', 'clock', 'vase', 'scissors',
      'teddy bear', 'hair drier', 'toothbrush',
    ];
  }
}

// Export singleton instance
export const objectDetector = new ObjectDetector();
