const assert = require("node:assert/strict");
const test = require("node:test");
const Product = require("../src/models/Product");

test("requires productName and category", () => {
  return new Product({ price: 10, stock: 1 }).validate().then(
    () => assert.fail("Expected required-field validation to fail"),
    (error) => {
      assert.ok(error.errors.productName);
      assert.ok(error.errors.category);
    },
  );
});

test("rejects a zero or negative price", async () => {
  for (const price of [0, -1]) {
    const error = await new Product({
      productName: "Lamp",
      category: "Lighting",
      price,
      stock: 1,
    }).validate().then(
      () => undefined,
      (validationError) => validationError,
    );

    assert.ok(error.errors.price);
  }
});

test("rejects negative stock and accepts zero stock", async () => {
  const invalid = await new Product({
    productName: "Lamp",
    category: "Lighting",
    price: 10,
    stock: -1,
  }).validate().then(
    () => undefined,
    (error) => error,
  );
  const valid = await new Product({
    productName: "Lamp",
    category: "Lighting",
    price: 10,
    stock: 0,
  }).validate();

  assert.ok(invalid.errors.stock);
  assert.equal(valid, undefined);
});
