import express from "express";
import {
  createNewProduct,
  deleteProductById,
  getAllProducts,
  getSingleProduct,
  updateProductById,
} from "./product.controller.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import { verifyAdmin } from "../middlewares/verifyAdmin.js";

const router = express.Router();

// create a product
router.post("/create-product", verifyToken, verifyAdmin, createNewProduct);

// get all product
router.get("/", getAllProducts);

// get single product by _id
router.get("/:id", getSingleProduct);

// update product by id (admin only)
router.patch(
  "/update-product/:id",
  verifyToken,
  verifyAdmin,
  updateProductById,
);

// dalet product by id (admin only)
router.delete("/:id", verifyToken, verifyAdmin, deleteProductById);

export default router;
