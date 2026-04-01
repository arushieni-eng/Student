import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

console.log('Cloudinary config:', cloudinary.config());

/**
 * Upload a base64 image string or a URL to Cloudinary.
 * @param {string} imageData  - base64 data URI (data:image/...;base64,...) or a remote URL
 * @param {string} folder     - Cloudinary folder name (e.g. "students" | "teachers")
 * @returns {Promise<string>} - Secure URL of the uploaded image
 */
export const uploadImage = async (imageData, folder = "school") => {
  const result = await cloudinary.uploader.upload(imageData, {
    folder,
    resource_type: "image",
    transformation: [{ width: 400, height: 400, crop: "fill", gravity: "face" }],
  });
  return result.secure_url;
};

/**
 * Delete an image from Cloudinary by its public_id.
 * Extracts public_id automatically from a full Cloudinary URL.
 * @param {string} imageUrl - full Cloudinary secure_url
 */
export const deleteImage = async (imageUrl) => {
  if (!imageUrl || !imageUrl.includes("cloudinary.com")) return;

  // Extract public_id: everything after /upload/[optional-version]/ up to the extension
  const matches = imageUrl.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-z]+$/i);
  if (!matches) return;

  const publicId = matches[1]; // e.g. "school/students/abc123"
  await cloudinary.uploader.destroy(publicId);
};

export default cloudinary;
