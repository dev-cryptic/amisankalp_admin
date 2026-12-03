const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const env = require("./config/env");
const routes = require("./routes");
const paymentController = require("./controllers/payment.controller");
const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");
const contentRoutes = require("./routes/content.routes");

const app = express();

app.set("trust proxy", 1); // correct client IPs behind Render/Nginx/etc. (needed by the rate limiter)
app.use(helmet());
app.use(cors({
  origin: env.clientOrigins.length ? env.clientOrigins : true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "x-admin-key"],
}));
if (!env.isProd) app.use(morgan("dev"));

// Razorpay webhook needs the RAW body to check its signature -> must come BEFORE express.json()
app.post("/api/campaign-payments/webhook", express.raw({ type: "application/json" }), paymentController.webhook);

app.use(express.json({ limit: "100kb" }));
app.use("/api", routes);
app.use("/api/content", contentRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
