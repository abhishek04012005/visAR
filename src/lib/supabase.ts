// Supabase integration for user data and analytics

import { createClient } from '@supabase/supabase-js';
import { UserSession, DetectionResult } from '@/lib/types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

export interface StoredSession {
  id: string;
  user_id: string;
  started_at: string;
  ended_at?: string;
  detected_objects: number;
  ar_objects_created: number;
}

export interface StoredObject {
  id: string;
  session_id: string;
  object_name: string;
  confidence: number;
  model_url?: string;
  created_at: string;
}

/**
 * Create a new user session
 */
export async function createSession(userId: string): Promise<StoredSession | null> {
  try {
    const { data, error } = await supabase
      .from('sessions')
      .insert([
        {
          user_id: userId,
          started_at: new Date().toISOString(),
          detected_objects: 0,
          ar_objects_created: 0,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return data as StoredSession;
  } catch (error) {
    console.error('Error creating session:', error);
    return null;
  }
}

/**
 * End a user session
 */
export async function endSession(sessionId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('sessions')
      .update({ ended_at: new Date().toISOString() })
      .eq('id', sessionId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error ending session:', error);
    return false;
  }
}

/**
 * Store detected object in database
 */
export async function storeDetectedObject(
  sessionId: string,
  objectName: string,
  confidence: number,
  modelUrl?: string
): Promise<StoredObject | null> {
  try {
    const { data, error } = await supabase
      .from('detected_objects')
      .insert([
        {
          session_id: sessionId,
          object_name: objectName,
          confidence,
          model_url: modelUrl,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return data as StoredObject;
  } catch (error) {
    console.error('Error storing detected object:', error);
    return null;
  }
}

/**
 * Get user's session history
 */
export async function getUserSessions(userId: string): Promise<StoredSession[]> {
  try {
    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('user_id', userId)
      .order('started_at', { ascending: false });

    if (error) throw error;
    return (data || []) as StoredSession[];
  } catch (error) {
    console.error('Error fetching user sessions:', error);
    return [];
  }
}

/**
 * Get objects detected in a session
 */
export async function getSessionObjects(sessionId: string): Promise<StoredObject[]> {
  try {
    const { data, error } = await supabase
      .from('detected_objects')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as StoredObject[];
  } catch (error) {
    console.error('Error fetching session objects:', error);
    return [];
  }
}

/**
 * Get user statistics
 */
export async function getUserStats(
  userId: string
): Promise<{
  totalSessions: number;
  totalObjectsDetected: number;
  favoriteObjects: { name: string; count: number }[];
} | null> {
  try {
    const sessions = await getUserSessions(userId);
    const allObjects: StoredObject[] = [];

    for (const session of sessions) {
      const objects = await getSessionObjects(session.id);
      allObjects.push(...objects);
    }

    // Calculate favorite objects
    const objectCounts: Record<string, number> = {};
    allObjects.forEach(obj => {
      objectCounts[obj.object_name] = (objectCounts[obj.object_name] || 0) + 1;
    });

    const favoriteObjects = Object.entries(objectCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalSessions: sessions.length,
      totalObjectsDetected: allObjects.length,
      favoriteObjects,
    };
  } catch (error) {
    console.error('Error calculating user statistics:', error);
    return null;
  }
}

/**
 * Save annotation/note for a detected object
 */
export async function saveObjectNote(
  objectId: string,
  note: string
): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('detected_objects')
      .update({ notes: note })
      .eq('id', objectId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error saving object note:', error);
    return false;
  }
}

export default supabase;
