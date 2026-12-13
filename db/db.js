import mongoose from "mongoose";

export const connectDb = async (url) => {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!url) {
    throw new Error("MongoDB URL is missing!");
  }

  try {
    await mongoose.connect(url);
    console.log("Database connected successfully");
  } catch (error) {
    console.error("Database connection failed:", error);
    throw error;
  }
};
