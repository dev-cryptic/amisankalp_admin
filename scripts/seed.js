// npm run seed  -> inserts 3 sample campaigns if the collection is empty
const mongoose = require("mongoose");
require("../src/config/env");
const connectDB = require("../src/config/db");
const Campaign = require("../src/models/Campaign");

(async () => {
  await connectDB();
  if (await Campaign.countDocuments()) { console.log("Campaigns already exist, skipping."); }
  else {
    await Campaign.insertMany([
      { name: "Education for 100 Children", goal: 200000, raised: 134000, category: "Education", location: "Kolkata", description: "School kits, fees and tuition for children from low-income families.", endDate: new Date("2027-12-31T23:59:59+05:30") },
      { name: "Free Health Camp", goal: 80000, raised: 12000, category: "Health", location: "Howrah", description: "Free check-ups and medicines for rural families.", endDate: new Date("2027-06-30T23:59:59+05:30") },
      { name: "Plant 1,000 Trees", goal: 50000, raised: 12500, category: "Tree Plantation", location: "Siliguri", description: "Saplings planted and cared for with local communities.", endDate: new Date("2027-01-15T23:59:59+05:30") },
    ]);
    console.log("Seeded 3 campaigns.");
  }
  await mongoose.connection.close();
})();
