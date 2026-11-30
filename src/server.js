const env = require("./config/env");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const app = require("./app");

(async () => {
  await connectDB();
  const server = app.listen(env.PORT, () => console.log(`API running on port ${env.PORT} (${env.NODE_ENV})`));

  // Finish in-flight requests, then close the DB, so deploys never cut a payment in half
  const shutdown = (signal) => {
    console.log(`${signal} received, shutting down...`);
    server.close(async () => { await mongoose.connection.close(); process.exit(0); });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("unhandledRejection", (err) => console.error("Unhandled rejection:", err));
})().catch((err) => {
  console.error("Startup failed:", err.message);
  process.exit(1);
});
