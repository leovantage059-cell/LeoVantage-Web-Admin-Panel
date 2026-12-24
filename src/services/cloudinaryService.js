import { auth } from '../firebase';

const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif'
]);

function slugifySegment(value, fallback = 'asset') {
  const clean = String(value || fallback)
    .toLowerCase()
    .replace(/[^a-z0-9/_-]+/g, '-')
    .replace(/\/+/g, '/')
    .replace(/^\/+|\/+$/g, '');
  return clean || fallback;
}

/**
 * Injects Cloudinary automatic format + quality optimization (f_auto,q_auto)
 * into uploaded secure URLs so images load fast in WebP/AVIF on the public website.
 */
export function optimizeCloudinaryUrl(url) {
  if (!url || typeof url !== 'string') return url;
  if (!url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url;
  }
  if (url.includes('/image/upload/f_auto')) {
    return url;
  }
  return url.replace('/image/upload/', '/image/upload/f_auto,q_auto/');
}

function validateImageFile(file) {
  if (!file) {
    throw new Error('No image file selected.');
  }
  if (file.type && !ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Unsupported image format. Please use JPG, PNG, WebP, GIF, or AVIF.');
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Image exceeds 15 MB limit. Please compress the image before uploading.');
  }
}

/**
 * Uploads an image directly to Cloudinary using a server-signed signature
 * from /api/cloudinary-sign (so CLOUDINARY_API_SECRET never touches client code).
 * Falls back to an unsigned upload preset only if signed env vars are empty and
 * VITE_CLOUDINARY_CLOUD_NAME + VITE_CLOUDINARY_UPLOAD_PRESET are configured.
 */
export async function uploadImageToCloudinary(file, subFolder = 'general') {
  validateImageFile(file);

  const cleanSubFolder = slugifySegment(subFolder, 'general');
  const currentUser = auth?.currentUser;
  if (!currentUser) {
    throw new Error('Please sign in as an Admin before uploading images.');
  }

  const idToken = await currentUser.getIdToken();

  let signResp;
  let signData = {};
  try {
    signResp = await fetch('/api/cloudinary-sign', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`
      },
      body: JSON.stringify({ folder: cleanSubFolder })
    });
    signData = await signResp.json().catch(() => ({}));
  } catch {
    signResp = null;
  }

  // Path A: Secure Signed Upload (recommended — uses CLOUDINARY_API_KEY & CLOUDINARY_API_SECRET on server)
  if (signResp && signResp.ok && signData.signature && signData.cloudName && signData.apiKey) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', signData.apiKey);
    formData.append('timestamp', String(signData.timestamp));
    formData.append('signature', signData.signature);
    if (signData.folder) {
      formData.append('folder', signData.folder);
    }

    const uploadResp = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(signData.cloudName)}/image/upload`,
      { method: 'POST', body: formData }
    );
    const uploadJson = await uploadResp.json().catch(() => ({}));

    if (!uploadResp.ok || !uploadJson.secure_url) {
      throw new Error(
        uploadJson?.error?.message || 'Cloudinary upload failed. Check your Cloudinary API Key/Secret.'
      );
    }

    return {
      url: optimizeCloudinaryUrl(uploadJson.secure_url),
      rawUrl: uploadJson.secure_url,
      publicId: uploadJson.public_id,
      width: uploadJson.width,
      height: uploadJson.height,
      bytes: uploadJson.bytes,
      format: uploadJson.format
    };
  }

  // Path B: Optional Unsigned Preset Fallback (only if explicitly configured)
  const unsignedCloud = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '').trim();
  const unsignedPreset = (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '').trim();
  if (unsignedCloud && unsignedPreset) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', unsignedPreset);
    formData.append('folder', `leovantage/${cleanSubFolder}`);

    const uploadResp = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(unsignedCloud)}/image/upload`,
      { method: 'POST', body: formData }
    );
    const uploadJson = await uploadResp.json().catch(() => ({}));

    if (!uploadResp.ok || !uploadJson.secure_url) {
      throw new Error(
        uploadJson?.error?.message || 'Cloudinary unsigned upload failed. Verify your upload preset.'
      );
    }

    return {
      url: optimizeCloudinaryUrl(uploadJson.secure_url),
      rawUrl: uploadJson.secure_url,
      publicId: uploadJson.public_id,
      width: uploadJson.width,
      height: uploadJson.height,
      bytes: uploadJson.bytes,
      format: uploadJson.format
    };
  }

  throw new Error(
    signData?.error ||
      'Cloudinary is not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to your Admin Panel .env file.'
  );
}

/**
 * Uploads multiple selected gallery files sequentially to Cloudinary.
 */
export async function uploadMultipleImagesToCloudinary(files, subFolder = 'projects/gallery', onProgress) {
  const list = Array.from(files || []);
  const results = [];
  for (let i = 0; i < list.length; i++) {
    const file = list[i];
    if (typeof onProgress === 'function') {
      onProgress(i + 1, list.length, file.name);
    }
    const uploaded = await uploadImageToCloudinary(file, subFolder);
    const defaultCaption = file.name
      .replace(/\.[^/.]+$/, '')
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    results.push({
      ...uploaded,
      defaultCaption,
      orientation: uploaded.height > uploaded.width ? 'mobile' : 'desktop'
    });
  }
  return results;
}
