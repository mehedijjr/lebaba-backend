import express from "express";
import { errorResponse, successResponse } from "../utils/responseHandler.js";
import User from "../users/user.model.js";
import Order from "../orders/order.model.js";
import Review from "../reviews/review.model.js";
import Product from "../products/product.model.js";

const router = express.Router();

// user stats
router.get("/user-stats/:email", async (req, res) => {
  const { email } = req.params;
  if (!email) {
    return errorResponse(res, 400, "Email is required!");
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return errorResponse(res, 404, "User not found!");
    }

    // total payments
    const totalPaymentResult = await Order.aggregate([
      { $match: { email: email } },
      { $group: { _id: null, totalAmount: { $sum: "$amount" } } },
    ]);

    const totalPaymentAmount =
      totalPaymentResult.length > 0 ? totalPaymentResult[0].totalAmount : 0;

    //   total reviews
    const totalReviews = await Review.countDocuments({ userId: user._id });

    const purchasedProductsId = await Order.distinct("products.productId", {
      email: email,
    });

    const totalPurchasedProducts = purchasedProductsId.length;

    return successResponse(res, 200, "User stats fetched successfully", {
      totalPayments: Number(totalPaymentAmount.toFixed(2)),
      totalReviews,
      totalPurchasedProducts,
    });
  } catch (error) {
    errorResponse(res, 500, "Could't get user stats", error.message);
  }
});

// admin stats
router.get("/admin-stats", async (_req, res) => {
  try {
    // Count total orders
    const totalOrders = await Order.countDocuments();

    // Count total products
    const totalProducts = await Product.countDocuments();

    // Count total reviews
    const totalReviews = await Review.countDocuments();

    // Count total users
    const totalUsers = await User.countDocuments();

    // Calculate total earnings by summing the 'amount' of all orders
    const totalEarningsResult = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalEarnings: { $sum: "$amount" },
        },
      },
    ]);

    const totalEarnings =
      totalEarningsResult.length > 0 ? totalEarningsResult[0].totalEarnings : 0;

    // Calculate monthly earnings by summing the 'amount' of all orders grouped by month
    const monthlyEarningsResult = await Order.aggregate([
      {
        $group: {
          _id: {
            month: { $month: "$createdAt" },
            year: { $year: "$createdAt" },
          },
          monthlyEarnings: { $sum: "$amount" },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 }, // Sort by year and month
      },
    ]);

    // Format the monthly earnings data for easier consumption on the frontend
    const monthlyEarnings = monthlyEarningsResult.map((entry) => ({
      month: entry._id.month,
      year: entry._id.year,
      earnings: entry.monthlyEarnings,
    }));

    // Send the aggregated data
    res.status(200).json({
      totalOrders,
      totalProducts,
      totalReviews,
      totalUsers,
      totalEarnings, // Include total earnings
      monthlyEarnings, // Include monthly earnings
    });
  } catch (error) {
    console.error("Error fetching admin stats:", error);
    res.status(500).json({ message: "Failed to fetch admin stats" });
  }
});

export default router;
