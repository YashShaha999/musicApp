const mongoose = require("mongoose");
const { cleanupOrphanedData } = require("../utils/cleanupOrphans");

async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Database connected Successfully");
    try {
      const result = await cleanupOrphanedData();
      if (result.deletedMusicsCount > 0) {
        console.log(
          `Cleaned ${result.deletedMusicsCount} orphaned track(s) with no artist`,
        );
      }
    } catch (cleanupErr) {
      console.error("Initial orphan cleanup failed:", cleanupErr.message);
    }
  } catch (err) {
    console.log("Database connection failed", err);
  }
}

module.exports = connectDB;
