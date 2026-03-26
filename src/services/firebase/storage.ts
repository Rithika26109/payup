import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from './config';

/**
 * Upload an image to Firebase Storage and return the download URL.
 * @param path - Storage path (e.g., "groups/abc123/cover.jpg")
 * @param uri - Local file URI
 */
export async function uploadImage(path: string, uri: string): Promise<string> {
  const response = await fetch(uri);
  const blob = await response.blob();

  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, blob);

  return getDownloadURL(storageRef);
}

/**
 * Get download URL for an existing storage path
 */
export async function getImageUrl(path: string): Promise<string> {
  const storageRef = ref(storage, path);
  return getDownloadURL(storageRef);
}
