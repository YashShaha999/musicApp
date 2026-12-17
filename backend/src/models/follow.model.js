const mongoose = require("mongoose");

const followSchema = new mongoose.Schema(
  {
    follower: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    artist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
  },
  { timestamps: true },
);

followSchema.index({ follower: 1, artist: 1 }, { unique: true });

const followModel = mongoose.model("follow", followSchema);

module.exports = followModel;
