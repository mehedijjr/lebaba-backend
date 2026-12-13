import express from "express";
import {
  getTotalReviewsCount,
  getUsersReview,
  postAReview,
} from "./review.controller.js";
import { verifyToken } from "../middlewares/verifyToken.js";

const router = express.Router();

// post a review
router.post("/post-reviews", verifyToken, postAReview);

// review count
router.get("/total-reviews", getTotalReviewsCount);

// get reviews single user
router.get("/:userId", getUsersReview);

export default router;
