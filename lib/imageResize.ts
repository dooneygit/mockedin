// Uploads come straight from a camera roll and can be several MB. We only ever
// render them at a few hundred CSS pixels, so re-encode on upload: it keeps
// localStorage under its ~5MB cap (see lib/mockupStorage.ts) and avoids holding
// a 4000px original to paint a 164px avatar.

export type ImageBounds = { maxWidth: number; maxHeight: number };

export const BANNER_BOUNDS: ImageBounds = { maxWidth: 1600, maxHeight: 900 };
export const AVATAR_BOUNDS: ImageBounds = { maxWidth: 400, maxHeight: 400 };
export const LOGO_BOUNDS: ImageBounds = { maxWidth: 320, maxHeight: 320 };

const QUALITY = 0.8;

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Unreadable file"));
    reader.onerror = () => reject(reader.error ?? new Error("Unreadable file"));
    reader.readAsDataURL(file);
  });
}

/**
 * Scale `file` to fit within `bounds` (never upscaling) and return a WebP data
 * URL. SVGs are passed through untouched — they're already small and vector.
 * If decoding or encoding fails, falls back to the original bytes so an upload
 * never silently does nothing.
 */
export async function resizeToDataUrl(
  file: File,
  bounds: ImageBounds,
): Promise<string> {
  if (file.type === "image/svg+xml") return readAsDataUrl(file);

  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(
      1,
      bounds.maxWidth / bitmap.width,
      bounds.maxHeight / bitmap.height,
    );
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No 2d context");
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const dataUrl = canvas.toDataURL("image/webp", QUALITY);
    // Browsers that can't encode WebP return a PNG data URL instead, which can
    // be larger than the original for photos; keep whichever is smaller.
    const original = await readAsDataUrl(file);
    return dataUrl.length < original.length ? dataUrl : original;
  } catch {
    return readAsDataUrl(file);
  }
}
