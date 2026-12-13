import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { v2 as cloudinary } from "cloudinary";
import { connectDb } from "./db/db.js";
import userRoutes from "./src/users/user.route.js";
import productRoutes from "./src/products/product.route.js";
import reviewsRoutes from "./src/reviews/review.route.js";
import orderRouter from "./src/orders/order.route.js";
import statsRouter from "./src/stats/stats.route.js";
import { uploadImage } from "./src/utils/uploadImage.js";

const app = express();

const port = process.env.PORT || 5050;
const DbUrl = process.env.MONGODB_URL;

// Middlewares
app.use(express.json({ limit: "20mb" }));
app.use(cookieParser());

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://lebaba-frontend-alpha.vercel.app",
    ],
    credentials: true,
  }),
);

// Routes
app.use("/api/auth", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/reviews", reviewsRoutes);
app.use("/api/orders", orderRouter);
app.use("/api/stats", statsRouter);

// Home route
app.get("/", (_req, res) => {
  res.send("Server started successfully!");
});

// Image upload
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

    return res.status(200).json({
      success: true,
      url,
    });
  } catch (error) {
    console.error("Upload Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Start server
const startServer = async () => {
  try {
    await connectDb(DbUrl);

    console.log("Cloudinary Environment Check:", {
      cloud_name: !!process.env.CLOUDINARY_CLOUD_NAME,
      api_key: !!process.env.API_KEY,
      api_secret: !!process.env.API_SECRET,
    });

    app.listen(port, () => {
      console.log(`🚀 Server running at: http://localhost:${port}`);
    });
  } catch (error) {
    console.error("❌ Server failed to start:", error);
    process.exit(1);
  }
};

startServer();
