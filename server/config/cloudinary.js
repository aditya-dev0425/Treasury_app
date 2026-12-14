import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

// Load .env here so process.env.CLOUDINARY_* is ready whenever this file is imported
dotenv.config();

// Connect the Cloudinary SDK to your account using the credentials in .env
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default cloudinary;