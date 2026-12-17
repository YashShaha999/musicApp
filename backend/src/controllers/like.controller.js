const mongoose = require("mongoose");
const likeModel = require("../models/like.model");
const musicModel = require("../models/music.model");
const { enrichMusics } = require("../utils/enrichMedia");

async function toggleLike(req, res) {
  try {
    const { targetType = "music", targetId } = req.body;

    if (targetType !== "music") {
      return res.status(400).json({ message: "Invalid target type" });
    }
    if (!mongoose.Types.ObjectId.isValid(targetId)) {
      return res.status(400).json({ message: "Invalid target ID" });
    }

    const exists = await musicModel.exists({ _id: targetId });
    if (!exists) {
      return res.status(404).json({ message: "music not found" });
    }

    const existing = await likeModel.findOne({
      user: req.user.id,
      targetType: "music",
      targetId,
    });

    let liked;
    if (existing) {
      await existing.deleteOne();
      liked = false;
    } else {
      await likeModel.create({
        user: req.user.id,
        targetType: "music",
        targetId,
      });
      liked = true;
    }

    const likesCount = await likeModel.countDocuments({
      targetType: "music",
      targetId,
    });
    return res.status(200).json({
      liked,
      likesCount,
      targetType: "music",
      targetId,
    });
  } catch (error) {
    console.error("Toggle Like Error:", error);
    return res.status(500).json({ message: "Failed to toggle like" });
  }
}

async function getMyLikes(req, res) {
  try {
    const likes = await likeModel
      .find({ user: req.user.id, targetType: "music" })
      .sort({ createdAt: -1 })
      .lean();

    const musicIds = likes.map((l) => l.targetId);
    const musics =
      musicIds.length > 0
        ? await musicModel
            .find({ _id: { $in: musicIds } })
            .populate("artist", "username")
        : [];

    const musicById = new Map(musics.map((m) => [String(m._id), m]));
    const orderedMusics = musicIds
      .map((id) => musicById.get(String(id)))
      .filter((m) => m && m.artist && m.artist.username);

    const enrichedMusics = await enrichMusics(orderedMusics, req.user.id);

    return res.status(200).json({
      musics: enrichedMusics,
    });
  } catch (error) {
    console.error("Get My Likes Error:", error);
    return res.status(500).json({ message: "Failed to fetch favorites" });
  }
}

module.exports = { toggleLike, getMyLikes };
