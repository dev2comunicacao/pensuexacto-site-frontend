export function publicImageUrl(imagePath: string | null | undefined, routePath: string): string | null {
  if (!imagePath) return null;

  const filename = imagePath.split("/").at(-1);
  if (!filename) return null;

  let decodedFilename = filename;
  try {
    decodedFilename = decodeURIComponent(filename);
  } catch {
    // Keep the filename as-is if it is not URI-encoded.
  }

  return `${routePath.replace(/\/$/, "")}/${encodeURIComponent(decodedFilename)}`;
}
