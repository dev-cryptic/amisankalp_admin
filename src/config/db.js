const mongoose = require("mongoose");
const { MONGO_URI } = require("./env");

mongoose.set("strictQuery", true);

mongoose.connection.on("disconnected", () => {
  console.warn("MongoDB disconnected");
});

mongoose.connection.on("reconnected", () => {
  console.log("MongoDB reconnected");
});

async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
    });

    console.log(`MongoDB connected: ${mongoose.connection.name}`);
  } catch (error) {
    console.error("MongoDB connection failed:");
    console.error(error);
    console.error("Error name:", error.name);
    console.error("Error code:", error.code);
    console.error("Error reason:", error.reason);

    throw error;
  }
}

module.exports = connectDB;