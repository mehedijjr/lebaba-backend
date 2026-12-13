import mongoose from "mongoose";

export const connectDb = async (url) => {
  if (!url) {
    throw new Error("🗝 Mongo db url has been missing!");
  }
  try {
    await mongoose.connect(url);
    console.log("✅ Database connection successful");
  } catch (error) {
    console.log("❌ Database connection failed!");
    throw error;
  }
};
