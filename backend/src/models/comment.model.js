const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    music: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "music",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    timestampSeconds: {
      type: Number,
      min: 0,
      default: null,
    },
  },
  { timestamps: true },
);

commentSchema.index({ music: 1, timestampSeconds: 1, createdAt: -1 });

const commentModel = mongoose.model("comment", commentSchema);

module.exports = commentModel;
