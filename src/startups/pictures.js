import { supabase } from '../lib/supabase';
import { requireStartupAdmin } from './data';

export const accepted = 'image/jpeg,image/png,image/webp';

const KIND_LIMITS = {
  site: { minWidth: 400, large: 1920, small: 768 },
  cover: { minWidth: 100, large: 1600, small: 640 },
  gallery: { minWidth: 100, large: 1600, small: 640 },
  logo: { minWidth: 64, large: 512, small: 180 },
  founder: { minWidth: 64, large: 512, small: 180 },
};

export async function uploadPicture(file, kindOrSite = 'cover') {
  const kind = kindOrSite === true ? 'site' : kindOrSite === false ? 'cover' : kindOrSite;
  const spec = KIND_LIMITS[kind] || KIND_LIMITS.cover;

  await requireStartupAdmin();

  if (!file || !accepted.split(',').includes(file.type)) {
    throw new Error('Choose a JPG, PNG, or WebP image.');
  }
  if (file.size > 3 * 1024 ** 2) {
    throw new Error('Picture must be 3 MB or smaller.');
  }

  const bitmap = await createImageBitmap(file);
  try {
    if (bitmap.width < spec.minWidth) {
      throw new Error(`Picture must be at least ${spec.minWidth}px wide.`);
    }

    const directory = crypto.randomUUID
      ? crypto.randomUUID()
      : `img-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    const bucket = supabase.storage.from('startup-pictures');

    async function variant(limit) {
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, limit / bitmap.width, 2400 / bitmap.height);
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext('2d');
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85));
      if (!blob || blob.type !== 'image/webp') {
        throw new Error('This browser could not encode WebP images.');
      }

      const path = `${directory}/${limit}.webp`;
      const { error } = await bucket.upload(path, blob, {
        contentType: blob.type,
        cacheControl: '31536000',
      });
      if (error) throw error;

      return {
        url: bucket.getPublicUrl(path).data.publicUrl,
        width: canvas.width,
        height: canvas.height,
      };
    }

    const large = await variant(spec.large);
    const small = await variant(spec.small);
    return {
      small: small.url,
      smallWidth: small.width,
      large: large.url,
      width: large.width,
      height: large.height,
    };
  } finally {
    bitmap.close();
  }
}
