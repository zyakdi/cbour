import { MAX_PHOTO_BYTES } from "@/lib/photo-limits";

const MAX_SIDE = 1800;

export type ResizedPhoto = { blob: Blob; width: number; height: number };

/**
 * Shrinks a phone photo before upload. Redrawing it also drops its metadata,
 * including the GPS position.
 */
export async function resizePhoto(file: File): Promise<ResizedPhoto> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  for (const quality of [0.82, 0.6]) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (blob && blob.size <= MAX_PHOTO_BYTES) return { blob, width, height };
  }
  throw new Error("photo too large");
}
