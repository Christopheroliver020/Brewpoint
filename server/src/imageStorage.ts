import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

export const uploadDir = path.resolve(process.env.UPLOAD_DIR ?? "uploads");
const imageTypes = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif" } as const;
type ImageExtension = keyof typeof imageTypes;

export async function saveImageData(dataUrl: unknown): Promise<string> {
  if (typeof dataUrl !== "string") throw new Error("Choose a valid image file.");
  const match = /^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
  if (!match) throw new Error("Choose a PNG, JPG, WEBP, or GIF image.");
  const extension: ImageExtension = match[1] === "jpeg" ? "jpg" : match[1] as ImageExtension;
  const bytes = Buffer.from(match[2], "base64");
  if (!bytes.length || bytes.length > 5 * 1024 * 1024) throw new Error("Image files must be smaller than 5 MB.");
  await mkdir(uploadDir, { recursive: true });
  const filename = `${randomUUID()}.${extension}`;
  await writeFile(path.join(uploadDir, filename), bytes, { flag: "wx" });
  return `/uploads/${filename}`;
}

export async function removeUploadedImage(imageUrl: string | null | undefined): Promise<void> {
  if (!imageUrl) return;
  const match = /^\/uploads\/([\da-f-]+\.(?:png|jpg|webp|gif))$/i.exec(imageUrl);
  if (!match) return;
  try { await unlink(path.join(uploadDir, match[1])); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
}

export function isUploadedImageUrl(value: string): boolean {
  return /^\/uploads\/[\da-f-]+\.(?:png|jpg|webp|gif)$/i.test(value);
}
