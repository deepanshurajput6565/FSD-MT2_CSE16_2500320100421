const express = require("express");
const mongoose = require("mongoose");
const CartItem = require("../models/CartItem");
const Product = require("../models/Product");

const router = express.Router();

function requireObjectBody(req, res, next) {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ message: "Request body must be a JSON object" });
  }

  return next();
}

function isPositiveInteger(value) {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function handleDatabaseError(err, res) {
  if (err.name === "ValidationError" || err.name === "CastError") {
    return res.status(400).json({ message: err.message });
  }

  console.error(err);
  return res.status(500).json({ message: "Internal server error" });
}

router.post("/", requireObjectBody, async (req, res) => {
  const { userName, productId, quantity } = req.body;

  if (typeof userName !== "string" || !userName.trim()) {
    return res.status(400).json({ message: "User name is required" });
  }

  if (!mongoose.isValidObjectId(productId)) {
    return res.status(400).json({ message: "Invalid product ID" });
  }

  if (!isPositiveInteger(quantity)) {
    return res.status(400).json({ message: "Quantity must be a positive integer" });
  }

  try {
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const cartItem = await CartItem.create({ userName, productId, quantity });
    return res.status(201).json(cartItem);
  } catch (err) {
    return handleDatabaseError(err, res);
  }
});

router.get("/:userName", async (req, res) => {
  const userName = req.params.userName.trim();
  if (!userName) {
    return res.status(400).json({ message: "User name is required" });
  }

  try {
    const cartItems = await CartItem.find({ userName });
    return res.status(200).json(cartItems);
  } catch (err) {
    return handleDatabaseError(err, res);
  }
});

router.put("/:id", requireObjectBody, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid cart item ID" });
  }

  if (!isPositiveInteger(req.body.quantity)) {
    return res.status(400).json({ message: "Quantity must be a positive integer" });
  }

  try {
    const cartItem = await CartItem.findById(req.params.id);
    if (!cartItem) {
      return res.status(404).json({ message: "Cart item not found" });
    }

    cartItem.quantity = req.body.quantity;
    await cartItem.save();
    return res.status(200).json(cartItem);
  } catch (err) {
    return handleDatabaseError(err, res);
  }
});

router.delete("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: "Invalid cart item ID" });
  }

  try {
    const cartItem = await CartItem.findByIdAndDelete(req.params.id);
    if (!cartItem) {
      return res.status(404).json({ message: "Cart item not found" });
    }

    return res.status(204).end();
  } catch (err) {
    return handleDatabaseError(err, res);
  }
});

module.exports = router;
