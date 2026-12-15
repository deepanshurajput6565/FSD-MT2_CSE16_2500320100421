const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema({
  userName: {
    type: String,
    required: [true, "User name is required"],
    trim: true,
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: [true, "Product ID is required"],
  },
  quantity: {
    type: Number,
    required: [true, "Quantity is required"],
    min: [1, "Quantity must be a positive integer"],
    validate: {
      validator: Number.isInteger,
      message: "Quantity must be a positive integer",
    },
  },
  addedAt: {
    type: Date,
    default: Date.now,
    immutable: true,
  },
});

module.exports = mongoose.model("CartItem", cartItemSchema);
