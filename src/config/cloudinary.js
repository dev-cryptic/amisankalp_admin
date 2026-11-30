const { v2: cloudinary } = require("cloudinary");
const { cloudinary: c } = require("./env");

cloudinary.config({ cloud_name: c.cloudName, api_key: c.apiKey, api_secret: c.apiSecret, secure: true });

module.exports = cloudinary;
