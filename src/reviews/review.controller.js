import mongoose from "mongoose";
import Product from "../products/product.model.js";
import { errorResponse, successResponse } from "../utils/responseHandler.js";
import Review from "./review.model.js";

export const postAReview = async (req, res) => {
  try {
    const { comment, rating, userId, productId } = req.body;

    const cleanUserId = String(userId || "")
      .replace(/"/g, "")
      .trim();
    const cleanProductId = String(productId || "")
      .replace(/"/g, "")
      .trim();
    const cleanComment = String(comment || "").trim();

    if (
      !cleanComment ||
      !mongoose.Types.ObjectId.isValid(cleanUserId) ||
      !mongoose.Types.ObjectId.isValid(cleanProductId) ||
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return errorResponse(res, 400, "Invalid review data!");
    }

    const existingReview = await Review.findOne({
      productId: cleanProductId,
      userId: cleanUserId,
    });

    if (existingReview) {
      existingReview.comment = cleanComment;
      existingReview.rating = rating;
      await existingReview.save();
    } else {
      const createNewReview = new Review({
        comment: cleanComment,
        rating,
        userId: cleanUserId,
        productId: cleanProductId,
      });
      await createNewReview.save();
    }

    const reviews = await Review.find({ productId: cleanProductId });

    if (reviews.length > 0) {
      const totalRating = reviews.reduce(
        (acc, review) => acc + review.rating,
        0,
      );
      const averageRating = Number((totalRating / reviews.length).toFixed(1));

      const updatedProduct = await Product.findByIdAndUpdate(
        cleanProductId,
        { rating: averageRating },
        { new: true },
      );

      if (!updatedProduct) {
        return errorResponse(res, 404, "Product not found!");
      }
    }

    return successResponse(res, 200, "Review post successfully", reviews);
  } catch (error) {
    return errorResponse(res, 500, "Error to post a Review", error.message);
  }
};

export const getUsersReview = async (req, res) => {
  const { userId } = req.params;

  try {
    if (!userId) {
      return errorResponse(res, 400, "Missing userId");
    }

    const reviews = await Review.find({ userId }).sort({ createdAt: -1 });

    if (reviews.length === 0) {
      return errorResponse(res, 404, "No reviews found for this user");
    }

    return successResponse(res, 200, "Reviews fetch successfully", reviews);
  } catch (error) {
    return errorResponse(res, 500, "Failed to get userReview", error);
  }
};

export const getTotalReviewsCount = async (_req, res) => {
  try {
    const totalReviews = await Review.countDocuments({});

    return successResponse(
      res,
      200,
      "Total Reviews count successfull",
      totalReviews,
    );
  } catch (error) {
    errorResponse(res, 500, "Failed to fetch total reviews count", error);
  }
};
