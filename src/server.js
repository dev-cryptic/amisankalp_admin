const connectDB = require("./config/db");
const app = require("./app");

let dbConnectionPromise;

const ensureDB = async () => {
  if (!dbConnectionPromise) {
    dbConnectionPromise = connectDB().catch((err) => {
      dbConnectionPromise = null;
      throw err;
    });
  }

  return dbConnectionPromise;
};

module.exports = async (req, res) => {
  try {
    await ensureDB();
    return app(req, res);
  } catch (err) {
    console.error("Server initialization failed:", err);

    return res.status(500).json({
      success: false,
      message: "Server initialization failed",
    });
  }
};
