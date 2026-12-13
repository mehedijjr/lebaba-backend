import BASE_URL from "../utils/baseUrl.js";
import { errorResponse, successResponse } from "../utils/responseHandler.js";
import Stripe from "stripe";
import Order from "./order.model.js";
import mongoose from "mongoose";

export const makePaymentRequest = async (req, res) => {
  try {
    const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

    if (!stripeSecretKey) {
      return errorResponse(
        res,
        500,
        "Stripe is not configured. Set STRIPE_SECRET_KEY in the backend environment.",
      );
    }

    const { products } = req.body;

    if (!Array.isArray(products) || products.length === 0) {
      return errorResponse(res, 400, "Cart is empty.");
    }

    const stripe = new Stripe(stripeSecretKey);

    const lineItems = products.map((product) => ({
      price_data: {
        currency: "usd",
        product_data: {
          name: product.name || "Product",
          ...(product.image && product.image.startsWith("http")
            ? { images: [product.image] }
            : {}),
        },
        unit_amount: Math.round(Number(product.price) * 100),
      },
      quantity: Number(product.quantity) || 1,
    }));

    const session = await stripe.checkout.sessions.create({
      line_items: lineItems,
      allowed_payment_method_types: ["card"],
      mode: "payment",
      success_url: `${BASE_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${BASE_URL}/cancel`,
    });

    return res.status(200).json({ id: session.id, url: session.url });
  } catch (error) {
    console.error("Stripe checkout error:", error);
    return errorResponse(res, 500, "Failed to create payment session", error);
  }
};

export const confirmPayment = async (req, res) => {
  const { session_id } = req.body;

  if (!session_id) {
    return errorResponse(res, 400, "session_id is required");
  }

  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeSecretKey) {
    return errorResponse(res, 500, "STRIPE_SECRET_KEY is not configured");
  }

  try {
    const stripe = new Stripe(stripeSecretKey);

    const session = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ["line_items", "payment_intent"],
    });

    const paymentIntent =
      typeof session.payment_intent === "object" &&
      session.payment_intent !== null
        ? session.payment_intent
        : null;

    const paymentIntentId =
      paymentIntent?.id || session.payment_intent || session.id;
    const isPaid =
      paymentIntent?.status === "succeeded" ||
      session.payment_status === "paid";
    const orderStatus = isPaid ? "pending" : "failed";

    const lineItems = (session.line_items?.data || []).map((item) => ({
      productId: item.price?.product,
      quantity: item.quantity,
    }));

    const amount = (session.amount_total || 0) / 100;
    const email =
      session.customer_details?.email || session.customer_email || "";

    let order = await Order.findOne({ orderId: paymentIntentId });

    if (!order) {
      order = new Order({
        orderId: paymentIntentId,
        products: lineItems,
        amount,
        email,
        status: orderStatus,
      });
    } else {
      order.status = orderStatus;
    }

    await order.save();

    return successResponse(res, 200, "Order confirmed successfully", order);
  } catch (error) {
    console.error("Confirm payment error:", error);
    return errorResponse(res, 500, "Failed to confirm payment", error);
  }
};

export const getOrdersByEmail = async (req, res) => {
  try {
    const email = req.params.email?.trim();

    if (!email) {
      return errorResponse(res, 400, "Email is required!");
    }

    const orders = await Order.find({ email }).sort({ createdAt: -1 });

    if (!orders || orders.length === 0) {
      return errorResponse(res, 404, "No orders found for this email");
    }

    return successResponse(res, 200, "Orders fetched successfully", orders);
  } catch (error) {
    console.error("Error fetching orders by email:", error);
    return errorResponse(res, 500, "Failed to get orders", error.message);
  }
};

export const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return errorResponse(res, 400, "Order ID is required!");
    }

    const order = await Order.findById(id);

    if (!order) {
      return errorResponse(res, 404, "Order not found!");
    }

    return successResponse(res, 200, "Order fetch successfully", order);
  } catch (error) {
    return errorResponse(res, 500, "Failed to get order", error.message);
  }
};

export const getAllOrders = async (_req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    if (orders.length === 0 || !orders) {
      return errorResponse(res, 404, "Orders not found!");
    }

    return successResponse(res, 200, "All Orders fetched successfully", orders);
  } catch (error) {
    return errorResponse(res, 500, "Failed to get all Orders", error.message);
  }
};

export const updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};

  if (!status) {
    return errorResponse(res, 400, "Status is required!");
  }

  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    );

    if (!updatedOrder) {
      return errorResponse(res, 404, "Order not found!");
    }

    return successResponse(
      res,
      200,
      "Order status updated successfully",
      updatedOrder,
    );
  } catch (error) {
    return errorResponse(
      res,
      500,
      "Failed to update order status",
      error.message,
    );
  }
};

export const deleteOrderById = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return errorResponse(res, 400, "Invalid Order ID!");
  }

  try {
    const deletedOrder = await Order.findByIdAndDelete(id);

    if (!deletedOrder) {
      return errorResponse(res, 404, "Order not found!");
    }

    return successResponse(
      res,
      200,
      "Order deleted successfully",
      deletedOrder,
    );
  } catch (error) {
    return errorResponse(res, 500, "Failed to delete order", error.message);
  }
};
