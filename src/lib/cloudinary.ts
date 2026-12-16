/**
 * Cloudinary image delivery & upload helpers.
 * - When NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME is configured and the source is a Cloudinary
 *   publicId or URL, serves optimised WebP (f_webp,q_auto) URLs.
 * - Otherwise returns local /images/... assets seamlessly so the app works out-of-the-box.
 */

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "";
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "";

export function getOptimisedImageUrl(
  src: string,
  options?: { width?: number; height?: number; quality?: number }
): string {
  if (!src) return "/images/candles/real-vanilla.jpg";

  // Already a full remote URL
  if (src.startsWith("http://") || src.startsWith("https://")) {
    if (src.includes("res.cloudinary.com") && !src.includes("f_webp")) {
      return src.replace("/upload/", "/upload/f_webp,q_auto/");
    }
    return src;
  }

  // Local public asset path
  if (src.startsWith("/")) {
    return src;
  }

  // Cloudinary public ID when cloud name is configured
  if (CLOUD_NAME) {
    const transforms = ["f_webp", `q_${options?.quality ?? "auto"}`];
    if (options?.width) transforms.push(`w_${options.width}`);
    if (options?.height) transforms.push(`h_${options.height}`);
    transforms.push("c_fill");
    return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${transforms.join(",")}/${src}`;
  }

  return `/images/${src}`;
}

export async function uploadToCloudinary(file: File): Promise<string> {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    // Graceful local DataURL fallback when Cloudinary keys aren't provided yet
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Failed to read file locally."));
      reader.readAsDataURL(file);
    });
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);
  formData.append("folder", "the-threaded-bloom-petals");

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!res.ok) {
    throw new Error("Cloudinary upload failed.");
  }

  const data = await res.json();
  return getOptimisedImageUrl(data.secure_url);
}
