import { model, Schema } from "mongoose";

const orderSchema = new Schema(
  {
    userId: String,
    orderId: String,
    products: [
      {
        productId: { type: String, required: true },
        quantity: { type: String, required: true },
      },
    ],
    email: { type: String, required: true },
    amount: Number,
    status: {
      type: String,
      enum: ["pending", "processing", "shipped", "completed"],
      default: "pending",
    },
  },
  { timestamps: true },
);

const Order = model("Order", orderSchema);
export default Order;
