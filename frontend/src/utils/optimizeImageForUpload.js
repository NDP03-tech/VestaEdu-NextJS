const MAX_IMAGE_DIMENSION = 1600;
const MIN_SIZE_TO_OPTIMIZE = 400 * 1024;
const WEBP_QUALITY = 0.82;

/**
 * Shrink large raster images before sending them to the API.
 * GIF/SVG are left untouched (GIF animation and SVG vector data must be preserved).
 */
export async function optimizeImageForUpload(file) {
  if (
    typeof window === "undefined" ||
    !file ||
    !file.type?.startsWith("image/") ||
    file.type === "image/gif" ||
    file.type === "image/svg+xml" ||
    file.size <= MIN_SIZE_TO_OPTIMIZE
  ) {
    return file;
  }

  let bitmap;
  try {
    if (typeof createImageBitmap !== "function") return file;
    bitmap = await createImageBitmap(file);

    const longestSide = Math.max(bitmap.width, bitmap.height);
    const scale = Math.min(1, MAX_IMAGE_DIMENSION / longestSide);
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) return file;

    context.drawImage(bitmap, 0, 0, width, height);
    const optimizedBlob = await new Promise((resolve) => {
      canvas.toBlob(resolve, "image/webp", WEBP_QUALITY);
    });

    if (!optimizedBlob || optimizedBlob.size >= file.size) return file;

    const originalName = file.name || "image";
    const baseName = originalName.replace(/\.[^.]+$/, "");
    return new File([optimizedBlob], `${baseName}.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });
  } catch (error) {
    // Optimization is best-effort: never block a valid upload if the browser
    // cannot decode or encode the selected image.
    console.warn("[Image upload] Could not optimize image; uploading original.", error);
    return file;
  } finally {
    bitmap?.close?.();
  }
}
