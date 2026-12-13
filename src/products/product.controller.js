import mongoose from "mongoose";
import Review from "../reviews/review.model.js";
import { errorResponse, successResponse } from "../utils/responseHandler.js";
import Product from "./product.model.js";

// createNewProduct controller
export const createNewProduct = async (req, res) => {
  try {
    const {
      name,
      category,
      description,
      oldPrice,
      price,
      image,
      color,
      author,
    } = req.body;

    if (!name || !price || !image || !author) {
      return errorResponse(
        res,
        400,
        "Name, price, image, and author are required",
      );
    }

    const newProduct = new Product({
      name: String(name).trim(),
      category,
      description: description ? String(description).trim() : "",
      oldPrice: oldPrice !== undefined ? Number(oldPrice) : undefined,
      price: Number(price),
      image,
      color,
      author,
    });

    const savedProduct = await newProduct.save();

    const reviews = await Review.find({ productId: savedProduct._id });
    if (reviews.length > 0) {
      const totalRating = reviews.reduce(
        (acc, review) => acc + review.rating,
        0,
      );
      savedProduct.rating = totalRating / reviews.length;
      await savedProduct.save();
    }

    return successResponse(
      res,
      201,
      "Product created successfully",
      savedProduct,
    );
  } catch (error) {
    return errorResponse(res, 500, "Error to create New Product", error);
  }
};

// getAllProducts controller
export const getAllProducts = async (req, res) => {
  try {
    const {
      category,
      color,
      minPrice,
      maxPrice,
      page = 1,
      limit = 10,
    } = req.query;
    const filter = {};
    if (category && category !== "all") {
      filter.category = category;
    }
    if (color && color !== "all") {
      filter.color = color;
    }
    if (minPrice && maxPrice) {
      const min = parseFloat(minPrice);
      const max = parseFloat(maxPrice);

      if (!isNaN(min) && !isNaN(max)) {
        filter.price = { $gte: min, $lte: max };
      }
    }
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const totalProducts = await Product.countDocuments(filter);
    const totalPages = Math.ceil(totalProducts / parseInt(limit));

    const products = await Product.find(filter)
      .skip(skip)
      .limit(limit)
      .populate("author", "email username")
      .sort({ createdAt: -1 });
    return successResponse(res, 200, "Products fetched successfully", {
      products,
      totalPages,
      totalProducts,
    });
  } catch (error) {
    return errorResponse(res, 500, "Failed to fetch all products!", error);
  }
};

// getSingleProduct controller
export const getSingleProduct = async (req, res) => {
  const { id } = req.params;

  try {
    const product = await Product.findById(id).populate(
      "author",
      "username email",
    );

    if (!product) {
      return errorResponse(res, 404, "Product not found!");
    }

    const reviews = await Review.find({ productId: id }).populate(
      "userId",
      "username email",
    );

    return successResponse(
      res,
      200,
      "Single Product and reviews get successful",
      { product, reviews },
    );
  } catch (error) {
    errorResponse(res, 500, "Failed to get single product", error);
  }
};

// updateProductById controller
export const updateProductById = async (req, res) => {
  const productId = req.params.id;

  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      productId,
      { ...req.body },
      { returnDocument: "after", runValidators: true },
    );

    if (!updatedProduct) {
      return errorResponse(res, 404, "Product not found!");
    }

    return successResponse(
      res,
      200,
      "Product updated successfully",
      updatedProduct,
    );
  } catch (error) {
    return errorResponse(res, 500, "Failed to update product", error);
  }
};

// deleteProductById controller
export const deleteProductById = async (req, res) => {
  try {
    const productId = req.params.id;

    console.log("Deleting Product ID:", productId);

    if (!mongoose.isValidObjectId(productId)) {
      return errorResponse(res, 400, "Invalid product ID");
    }

    // Delete Product
    const deletedProduct = await Product.findByIdAndDelete(productId);

    if (!deletedProduct) {
      return errorResponse(res, 404, "Product not found!");
    }

    console.log("Product deleted:", deletedProduct._id);

    // Delete related Reviews
    const deletedReviews = await Review.deleteMany({
      productId: productId,
    });

    console.log("Deleted Reviews:", deletedReviews);

    return successResponse(res, 200, "Product deleted successfully");
  } catch (error) {
    console.error("DELETE PRODUCT ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Error deleting product",
      error: error.message,
    });
  }
};
