import { getAdminStorage } from '@/dal/server';

/**
 * Server-only Storage utilities
 *
 * SECURITY NOTE:
 * - This module should ONLY be imported in server-side code
 * - Never import this in client components
 *
 * @module dal/storage
 */

/**
 * Cache for storage URLs to avoid redundant signed URL generation
 * Keyed by storage path
 */
const urlCache = new Map<string, { url: string; expires: number }>();

/**
 * Get a download URL for a file in Firebase Storage
 * Memoized per request to avoid redundant signed URL calls
 *
 * @param storagePath - Path to file in Firebase Storage
 * @param expirationMinutes - How long the signed URL should be valid (default: 60 minutes)
 * @returns Download URL
 *
 * @example
 * const url = await getStorageDownloadUrl('recipes/pizza.jpg');
 */
export async function getStorageDownloadUrl(
  storagePath: string,
  expirationMinutes = 60
): Promise<string> {
  // Check cache first
  const cached = urlCache.get(storagePath);
  if (cached && cached.expires > Date.now()) {
    return cached.url;
  }

  try {
    const bucket = getAdminStorage().bucket();
    const file = bucket.file(storagePath);

    // Check if file exists
    const [exists] = await file.exists();
    if (!exists) {
      throw new Error(`File not found: ${storagePath}`);
    }

    // Generate signed URL
    const expirationDate = new Date();
    expirationDate.setMinutes(expirationDate.getMinutes() + expirationMinutes);

    const [url] = await file.getSignedUrl({
      action: 'read',
      expires: expirationDate,
    });

    // Cache the URL
    urlCache.set(storagePath, {
      url,
      expires: expirationDate.getTime(),
    });

    return url;
  } catch (error) {
    console.error(`Failed to get download URL for ${storagePath}:`, error);
    // Return a fallback/placeholder image URL
    return '/images/placeholder-recipe.jpg';
  }
}

/**
 * Get download URLs for multiple storage paths in parallel
 *
 * @param storagePaths - Array of storage paths
 * @param expirationMinutes - How long the signed URLs should be valid
 * @returns Array of download URLs (in same order as input paths)
 *
 * @example
 * const urls = await getBatchStorageDownloadUrls(['recipes/pizza.jpg', 'recipes/pasta.jpg']);
 */
export async function getBatchStorageDownloadUrls(
  storagePaths: string[],
  expirationMinutes = 60
): Promise<string[]> {
  return Promise.all(
    storagePaths.map((path) => getStorageDownloadUrl(path, expirationMinutes))
  );
}

/**
 * Clear the URL cache
 * Useful for testing or when you need to force regeneration of URLs
 */
export function clearUrlCache(): void {
  urlCache.clear();
}
