const path = require("node:path");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });

const mongoose = require("mongoose");
const app = require("./app");

const port = process.env.PORT || 3005;
const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error("MONGODB_URI must be set in the project .env file or environment");
  process.exit(1);
}

mongoose
  .connect(mongoUri)
  .then(() => {
    const server = app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });

    server.on("error", (err) => {
      if (err.code === "EADDRINUSE") {
        console.error(`Port ${port} is already in use. Stop the existing server or set PORT to another port.`);
      } else {
        console.error("Failed to start server:", err.message);
      }

      process.exit(1);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  });
