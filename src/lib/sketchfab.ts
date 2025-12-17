// Sketchfab API integration for fetching 3D models

import { SketchfabModel } from '@/lib/types';
import axios from 'axios';

const SKETCHFAB_API_BASE = 'https://api.sketchfab.com/v3';

// In-memory cache for model searches (client-side)
const modelCache = new Map<string, { data: SketchfabModel[]; timestamp: number }>();
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours
const API_RATE_LIMIT_DELAY = 1000; // 1 second between requests
let lastApiCallTime = 0;

// Hardcoded fallback models to avoid API rate limiting
const FALLBACK_MODELS: Record<string, SketchfabModel> = {
  'person': {
    uid: 'person-model',
    name: 'Person 3D Model',
    publishedAt: new Date().toISOString(),
    thumbnailUrl: 'https://via.placeholder.com/200',
    viewerUrl: 'https://sketchfab.com/models',
    downloadUrl: '',
    license: 'CC Attribution',
    author: {
      uid: 'system',
      username: 'System',
      profileUrl: 'https://sketchfab.com',
    },
  },
  'dog': {
    uid: 'dog-model',
    name: 'Dog 3D Model',
    publishedAt: new Date().toISOString(),
    thumbnailUrl: 'https://via.placeholder.com/200',
    viewerUrl: 'https://sketchfab.com/models',
    downloadUrl: '',
    license: 'CC Attribution',
    author: {
      uid: 'system',
      username: 'System',
      profileUrl: 'https://sketchfab.com',
    },
  },
  'cat': {
    uid: 'cat-model',
    name: 'Cat 3D Model',
    publishedAt: new Date().toISOString(),
    thumbnailUrl: 'https://via.placeholder.com/200',
    viewerUrl: 'https://sketchfab.com/models',
    downloadUrl: '',
    license: 'CC Attribution',
    author: {
      uid: 'system',
      username: 'System',
      profileUrl: 'https://sketchfab.com',
    },
  },
  'apple': {
    uid: 'apple-model',
    name: 'Apple 3D Model',
    publishedAt: new Date().toISOString(),
    thumbnailUrl: 'https://via.placeholder.com/200',
    viewerUrl: 'https://sketchfab.com/models',
    downloadUrl: '',
    license: 'CC Attribution',
    author: {
      uid: 'system',
      username: 'System',
      profileUrl: 'https://sketchfab.com',
    },
  },
  'banana': {
    uid: 'banana-model',
    name: 'Banana 3D Model',
    publishedAt: new Date().toISOString(),
    thumbnailUrl: 'https://via.placeholder.com/200',
    viewerUrl: 'https://sketchfab.com/models',
    downloadUrl: '',
    license: 'CC Attribution',
    author: {
      uid: 'system',
      username: 'System',
      profileUrl: 'https://sketchfab.com',
    },
  },
};

interface SketchfabSearchParams {
  q: string;
  count?: number;
  downloadable?: boolean;
  license?: string;
}

interface SketchfabResponse {
  results: any[];
  next?: string;
}

/**
 * Apply rate limiting to API calls
 */
async function applyRateLimit(): Promise<void> {
  const timeSinceLastCall = Date.now() - lastApiCallTime;
  if (timeSinceLastCall < API_RATE_LIMIT_DELAY) {
    await new Promise(resolve => 
      setTimeout(resolve, API_RATE_LIMIT_DELAY - timeSinceLastCall)
    );
  }
  lastApiCallTime = Date.now();
}

/**
 * Get cached model or use fallback
 */
function getCachedOrFallback(query: string): SketchfabModel | null {
  const lowerQuery = query.toLowerCase();
  
  // Check cache first
  const cached = modelCache.get(lowerQuery);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data[0] || null;
  }

  // Return fallback model if available
  return FALLBACK_MODELS[lowerQuery] || null;
}

/**
 * Search for 3D models on Sketchfab
 */
export async function searchSketchfabModels(
  query: string,
  options: SketchfabSearchParams = {
      q: ''
  }
): Promise<SketchfabModel[]> {
  const lowerQuery = query.toLowerCase();
  
  // Check cache first
  const cached = modelCache.get(lowerQuery);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    console.log(`Returning cached models for: ${query}`);
    return cached.data;
  }

  // Try fallback model first to avoid rate limiting
  const fallbackModel = getCachedOrFallback(query);
  if (fallbackModel) {
    console.log(`Using fallback model for: ${query}`);
    const fallbackResult = [fallbackModel];
    modelCache.set(lowerQuery, { data: fallbackResult, timestamp: Date.now() });
    return fallbackResult;
  }

  const apiKey = process.env.NEXT_PUBLIC_SKETCHFAB_API_KEY;
  if (!apiKey) {
    console.warn('Sketchfab API key not configured, using fallback models');
    return fallbackModel ? [fallbackModel] : [];
  }

  try {
    // Apply rate limiting
    await applyRateLimit();

    const params = {
      q: query,
      count: options.count || 1,
      downloadable: options.downloadable !== false,
      license: options.license || 'any',
    };

    const response = await axios.get<SketchfabResponse>(
      `${SKETCHFAB_API_BASE}/search`,
      { 
        params,
        headers: {
          'Authorization': `Token ${apiKey}`
        },
        timeout: 5000 // 5 second timeout
      }
    );

    const results = response.data.results.map(model => ({
      uid: model.uid,
      name: model.name,
      publishedAt: model.publishedAt,
      thumbnailUrl: model.thumbnails?.images?.[0]?.url || '',
      viewerUrl: `https://sketchfab.com/models/${model.uid}`,
      downloadUrl: model.downloadUrl || '',
      license: model.license?.label || 'Unknown',
      author: {
        uid: model.user?.uid || '',
        username: model.user?.username || 'Unknown',
        profileUrl: `https://sketchfab.com/users/${model.user?.username}`,
      },
    }));

    // Cache successful results
    if (results.length > 0) {
      modelCache.set(lowerQuery, { data: results, timestamp: Date.now() });
    }

    return results;
  } catch (error: any) {
    console.error(`Error searching Sketchfab models for "${query}":`, error.message);
    
    // Return fallback on rate limit or network error
    if (error.response?.status === 429) {
      console.warn('Sketchfab API rate limit reached, using fallback models');
    }
    
    return fallbackModel ? [fallbackModel] : [];
  }
}

/**
 * Get model details from Sketchfab
 */
export async function getSketchfabModelDetails(
  modelId: string
): Promise<SketchfabModel | null> {
  const apiKey = process.env.NEXT_PUBLIC_SKETCHFAB_API_KEY;
  if (!apiKey) {
    console.warn('Sketchfab API key not configured');
    return null;
  }

  try {
    // Apply rate limiting
    await applyRateLimit();

    const response = await axios.get(
      `${SKETCHFAB_API_BASE}/models/${modelId}`,
      {
        headers: {
          'Authorization': `Token ${apiKey}`
        },
        timeout: 5000
      }
    );

    const model = response.data;
    return {
      uid: model.uid,
      name: model.name,
      publishedAt: model.publishedAt,
      thumbnailUrl: model.thumbnails?.images?.[0]?.url || '',
      viewerUrl: `https://sketchfab.com/models/${model.uid}`,
      downloadUrl: model.downloadUrl || '',
      license: model.license?.label || 'Unknown',
      author: {
        uid: model.user?.uid || '',
        username: model.user?.username || 'Unknown',
        profileUrl: `https://sketchfab.com/users/${model.user?.username}`,
      },
    };
  } catch (error: any) {
    console.error('Error fetching Sketchfab model details:', error.message);
    return null;
  }
}

/**
 * Get download URL for a model (GLB format)
 */
export function getModelDownloadUrl(model: SketchfabModel): string {
  if (model.downloadUrl) {
    return model.downloadUrl;
  }
  // Fallback to viewer URL with download format
  return `${model.viewerUrl}/download`;
}

/**
 * Get embed URL for Sketchfab viewer
 */
export function getEmbedUrl(modelUid: string): string {
  return `https://sketchfab.com/models/${modelUid}/embed`;
}

/**
 * Get cached models for an object (uses cache or fallback)
 */
export async function getCachedModels(objectName: string): Promise<SketchfabModel[]> {
  return searchSketchfabModels(objectName, { q: objectName, count: 1 });
}
