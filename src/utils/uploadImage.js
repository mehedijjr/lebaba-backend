import { v2 as cloudinary } from "cloudinary";

export const uploadImage = async (image) => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
    api_key: process.env.API_KEY?.trim(),
    api_secret: process.env.API_SECRET?.trim(),
  });
  try {
    const result = await cloudinary.uploader.upload(image, {
      folder: "lebaba",
      resource_type: "image",
    });

    return result.secure_url;
  } catch (error) {
    console.log("ERROR MESSAGE:", error.message);
    throw error;
  }
};
