import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { decode } from 'base64-arraybuffer';
import { File } from 'expo-file-system';
import { Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(url && publishableKey);

export const supabase = isSupabaseConfigured
  ? createClient(url!, publishableKey!, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: Platform.OS === 'web',
      },
    })
  : null;

export async function uploadImage(uri: string, bucket: string, folder: string) {
  if (!supabase) return uri;
  if (/^https?:\/\//.test(uri)) return uri;

  const file = new File(uri);
  const base64 = await file.base64();
  const arrayBuffer = decode(base64);
  if (arrayBuffer.byteLength === 0) {
    throw new Error('The image file is empty or could not be read.');
  }

  const rawExtension = uri.split('.').pop()?.split('?')[0]?.toLowerCase() || 'jpg';
  const extension = ['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'].includes(rawExtension)
    ? rawExtension
    : 'jpg';
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
  const contentType =
    extension === 'png'
      ? 'image/png'
      : extension === 'webp'
        ? 'image/webp'
        : extension === 'heic'
          ? 'image/heic'
          : extension === 'heif'
            ? 'image/heif'
            : 'image/jpeg';

  const { error } = await supabase.storage.from(bucket).upload(path, arrayBuffer, {
    contentType,
    upsert: false,
  });
  if (error) throw error;

  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}
