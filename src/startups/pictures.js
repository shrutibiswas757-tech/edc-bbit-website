import { supabase } from '../lib/supabase';

export const accepted = 'image/jpeg,image/png,image/webp';
export async function uploadPicture(file, site = false) {
  if (!file || !accepted.split(',').includes(file.type)) throw new Error('Choose a JPG, PNG or WebP image.');
  if (file.size > 3 * 1024 ** 2) throw new Error('Picture must be 3 MB or smaller.');
  const bitmap = await createImageBitmap(file);
  try {
    const minimum = site ? 1200 : 800;
    if (bitmap.width < minimum) throw new Error('Picture must be at least ' + minimum + 'px wide.');
    const directory = crypto.randomUUID();
    const bucket = supabase.storage.from('startup-pictures');
    async function variant(limit) {
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, limit / bitmap.width, 2400 / bitmap.height);
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', .82));
      if (!blob || blob.type !== 'image/webp') throw new Error('This browser could not encode WebP.');
      const path = directory + '/' + limit + '.webp';
      const { error } = await bucket.upload(path, blob, { contentType: blob.type, cacheControl: '31536000' });
      if (error) throw error;
      return { url: bucket.getPublicUrl(path).data.publicUrl, width: canvas.width, height: canvas.height };
    }
    const large = await variant(site ? 1920 : 1600);
    const small = await variant(site ? 768 : 640);
    return { small: small.url, smallWidth: small.width, large: large.url, width: large.width, height: large.height };
  } finally { bitmap.close(); }
}
