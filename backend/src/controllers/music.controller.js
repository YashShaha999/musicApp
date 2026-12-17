const mongoose = require("mongoose");
const musicModel = require("../models/music.model");
const { uploadFile } = require("../services/storage.service");
const followModel = require("../models/follow.model");
const { enrichMusics } = require("../utils/enrichMedia");
const { cleanupOrphanedData } = require("../utils/cleanupOrphans");

async function createMusic(req, res) {
  try {
    const { title } = req.body;
    const file = req.file;

    if (!file || !title) {
      return res
        .status(400)
        .json({ message: "Song title and audio file are required" });
    }

    const result = await uploadFile(file.buffer.toString("base64"));

    const music = await musicModel.create({
      url: result.url,
      fileId: result.fileId || null,
      title,
      artist: req.user.id,
    });

    return res.status(201).json({
      message: "Music created successfully",
      music: {
        id: music._id,
        url: music.url,
        title: music.title,
        artist: music.artist,
      },
    });
  } catch (error) {
    console.error("Create Music Error:", error);
    return res
      .status(500)
      .json({ message: error.message || "Failed to create music" });
  }
}

async function getAllMusics(req, res) {
  try {
    const musics = await musicModel
      .find()
      .sort({ createdAt: -1, _id: -1 })
      .limit(50)
      .populate("artist", "username");

    const hasOrphans = musics.some((m) => !m.artist || !m.artist.username);
    if (hasOrphans) {
      cleanupOrphanedData().catch((err) =>
        console.error("Background orphan cleanup error:", err),
      );
    }

    const validMusics = musics.filter((m) => m.artist && m.artist.username);
    const enriched = await enrichMusics(validMusics, req.user?.id);
    return res.status(200).json({
      message: "Music fetched successfully",
      musics: enriched,
    });
  } catch (error) {
    console.error("Get All Musics Error:", error);
    return res.status(500).json({ message: "Failed to fetch music" });
  }
}

async function getMusicById(req, res) {
  try {
    const { musicId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(musicId)) {
      return res.status(400).json({ message: "Invalid music ID" });
    }

    const music = await musicModel
      .findById(musicId)
      .populate("artist", "username role");

    if (!music) {
      return res.status(404).json({ message: "Music not found" });
    }

    if (!music.artist || !music.artist.username) {
      cleanupOrphanedData().catch((err) =>
        console.error("Background orphan cleanup error:", err),
      );
      return res.status(404).json({ message: "Music not found" });
    }

    const [enriched] = await enrichMusics([music], req.user?.id);
    let isFollowingArtist = false;
    if (req.user?.id && music.artist?._id) {
      const follow = await followModel.exists({
        follower: req.user.id,
        artist: music.artist._id,
      });
      isFollowingArtist = Boolean(follow);
    }

    return res.status(200).json({
      message: "Music fetched successfully",
      music: { ...enriched, isFollowingArtist },
    });
  } catch (error) {
    console.error("Get Music By Id Error:", error);
    return res.status(500).json({ message: "Failed to fetch music details" });
  }
}

module.exports = {
  createMusic,
  getAllMusics,
  getMusicById,
};
