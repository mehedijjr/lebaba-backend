import { model, Schema } from "mongoose";

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    category: String,
    description: String,
    oldPrice: Number,
    price: {
      type: Number,
      required: true,
    },
    image: {
      type: String,
      required: true,
    },
    color: String,
    rating: {
      type: Number,
      default: 0,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

const Product = model("Product", productSchema);
export default Product;
