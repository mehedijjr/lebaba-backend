import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import { connectDb } from "./db/db.js";
import userRoutes from "./src/users/user.route.js";
import productRoutes from "./src/products/product.route.js";
import reviewsRoutes from "./src/reviews/review.route.js";
import orderRouter from "./src/orders/order.route.js";
import statsRouter from "./src/stats/stats.route.js";
import { uploadImage } from "./src/utils/uploadImage.js";

const app = express();

app.use(express.json({ limit: "20mb" }));
app.use(cookieParser());

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://lebaba-frontend-5wa3nz8d0-mehedi-jr-project.vercel.app",
    ],
    credentials: true,
  }),
);

// Database connection
app.use(async (req, res, next) => {
  try {
    await connectDb(process.env.MONGODB_URL);
    next();
  } catch (error) {
    console.error("Database Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

// Routes
app.use("/api/auth", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/reviews", reviewsRoutes);
app.use("/api/orders", orderRouter);
app.use("/api/stats", statsRouter);

app.get("/", (req, res) => {
  res.send("Server started successfully!");
});

app.post("/upload-image", async (req, res) => {
  try {
    const { image } = req.body;

    if (!image) {
      return res.status(400).json({
        success: false,
        message: "Image is required",
      });
    }

    const url = await uploadImage(image);

    res.status(200).json({
      success: true,
      url,
    });
  } catch (error) {
    console.error("Upload Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default app;
