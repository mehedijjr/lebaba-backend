import express from "express";
import {
  confirmPayment,
  deleteOrderById,
  getAllOrders,
  getOrderById,
  getOrdersByEmail,
  makePaymentRequest,
  updateOrderStatus,
} from "./order.controller.js";

const router = express.Router();

router.post("/create-checkout-session", makePaymentRequest);

router.post("/confirm-payment", confirmPayment);

router.get("/orders/:id", getOrderById);

router.get("/:email", getOrdersByEmail);

router.get("/", getAllOrders);

router.patch("/update-order-status/:id", updateOrderStatus);

router.delete("/delete-order/:id", deleteOrderById);

export default router;
