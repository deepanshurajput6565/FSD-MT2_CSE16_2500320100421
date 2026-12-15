const assert = require("node:assert/strict");
const test = require("node:test");
const mongoose = require("mongoose");
const CartItem = require("../src/models/CartItem");

const validCartItem = {
  userName: "alex",
  productId: new mongoose.Types.ObjectId(),
  quantity: 1,
};

test("requires a user name, product reference, and quantity", async () => {
  const error = await new CartItem({}).validate().then(
    () => undefined,
    (validationError) => validationError,
  );

  assert.ok(error.errors.userName);
  assert.ok(error.errors.productId);
  assert.ok(error.errors.quantity);
});

test("requires quantity to be a positive integer", async () => {
  for (const quantity of [0, -1, 1.5]) {
    const error = await new CartItem({ ...validCartItem, quantity }).validate().then(
      () => undefined,
      (validationError) => validationError,
    );

    assert.ok(error.errors.quantity);
  }

  await assert.doesNotReject(
    new CartItem({ ...validCartItem, quantity: 2 }).validate(),
  );
});
