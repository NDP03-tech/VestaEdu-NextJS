/**
 * Ask Cloudinary to deliver a browser-friendly responsive image variant.
 * Non-Cloudinary URLs and local assets are returned unchanged.
 */
export function getOptimizedImageUrl(source, width = 800) {
  if (typeof source !== "string" || !source) return source;

  try {
    const url = new URL(source);
    if (
      !/(^|\.)res\.cloudinary\.com$/i.test(url.hostname) ||
      !url.pathname.includes("/image/upload/")
    ) {
      return source;
    }

    const safeWidth = Math.max(64, Math.min(2000, Math.round(Number(width) || 800)));
    const marker = "/image/upload/";
    const index = url.pathname.indexOf(marker);
    const before = url.pathname.slice(0, index + marker.length);
    const after = url.pathname.slice(index + marker.length);

    // Avoid stacking transformations when the source is already transformed.
    if (/^(f_auto|q_auto|w_\d+|c_limit)(,|\/)/.test(after)) {
      return source;
    }

    url.pathname = `${before}f_auto,q_auto,w_${safeWidth},c_limit/${after}`;
    return url.toString();
  } catch {
    return source;
  }
}
