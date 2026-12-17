const mongoose = require("mongoose");
const commentModel = require("../models/comment.model");
const musicModel = require("../models/music.model");

async function getMusicComments(req, res) {
  try {
    const { musicId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(musicId)) {
      return res.status(400).json({ message: "Invalid music ID" });
    }

    const comments = await commentModel
      .find({ music: musicId })
      .sort({ createdAt: -1 })
      .populate("user", "username role")
      .lean();

    return res.status(200).json({ comments });
  } catch (error) {
    console.error("Get Comments Error:", error);
    return res.status(500).json({ message: "Failed to fetch comments" });
  }
}

async function createComment(req, res) {
  try {
    const { musicId } = req.params;
    const { text, timestampSeconds = null } = req.body;

    if (!mongoose.Types.ObjectId.isValid(musicId)) {
      return res.status(400).json({ message: "Invalid music ID" });
    }
    if (!text || !String(text).trim()) {
      return res.status(400).json({ message: "Comment text is required" });
    }

    const musicExists = await musicModel.exists({ _id: musicId });
    if (!musicExists) {
      return res.status(404).json({ message: "Music track not found" });
    }

    let parsedTimestamp = null;
    if (timestampSeconds !== null && timestampSeconds !== undefined && timestampSeconds !== "") {
      const num = Number(timestampSeconds);
      if (!Number.isFinite(num) || num < 0) {
        return res.status(400).json({ message: "Invalid timestamp value" });
      }
      parsedTimestamp = Math.floor(num);
    }

    const comment = await commentModel.create({
      music: musicId,
      user: req.user.id,
      text: String(text).trim().slice(0, 500),
      timestampSeconds: parsedTimestamp,
    });

    const [populated, commentsCount] = await Promise.all([
      commentModel
        .findById(comment._id)
        .populate("user", "username role")
        .lean(),
      commentModel.countDocuments({ music: musicId }),
    ]);

    return res.status(201).json({
      comment: populated,
      commentsCount,
    });
  } catch (error) {
    console.error("Create Comment Error:", error);
    return res.status(500).json({ message: "Failed to post comment" });
  }
}

async function deleteComment(req, res) {
  try {
    const { commentId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({ message: "Invalid comment ID" });
    }

    const comment = await commentModel.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const music = await musicModel.findById(comment.music).select("artist").lean();
    const isCommentOwner = String(comment.user) === String(req.user.id);
    const isTrackArtist =
      music && String(music.artist) === String(req.user.id);

    if (!isCommentOwner && !isTrackArtist) {
      return res
        .status(403)
        .json({ message: "Not allowed to delete this comment" });
    }

    const musicId = comment.music;
    await comment.deleteOne();
    const commentsCount = await commentModel.countDocuments({ music: musicId });

    return res.status(200).json({
      message: "Comment deleted",
      commentsCount,
      musicId,
    });
  } catch (error) {
    console.error("Delete Comment Error:", error);
    return res.status(500).json({ message: "Failed to delete comment" });
  }
}

module.exports = {
  getMusicComments,
  createComment,
  deleteComment,
};
