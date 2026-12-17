const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const userModel = require("../models/user.model");
const musicModel = require("../models/music.model");
const likeModel = require("../models/like.model");
const commentModel = require("../models/comment.model");
const followModel = require("../models/follow.model");
const playlistModel = require("../models/playlist.model");
const { deleteFile } = require("../services/storage.service");

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getCookieOptions(req) {
  const isHttps =
    Boolean(req?.secure) || req?.headers?.["x-forwarded-proto"] === "https";
  return {
    path: "/",
    sameSite: isHttps ? "none" : "lax",
    secure: isHttps,
  };
}

async function registerUser(req, res) {
  try {
    const { username, email, password, role = "user" } = req.body;

    const cleanUsername = String(username || "").trim();
    const cleanEmail = String(email || "")
      .trim()
      .toLowerCase();

    if (!cleanUsername || !cleanEmail || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (!["user", "artist"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const usernameRegex = new RegExp(`^${escapeRegex(cleanUsername)}$`, "i");
    const emailRegex = new RegExp(`^${escapeRegex(cleanEmail)}$`, "i");

    const isUserAlreadyExist = await userModel.findOne({
      $or: [{ username: usernameRegex }, { email: emailRegex }],
    });

    if (isUserAlreadyExist) {
      return res.status(409).json({
        message: "User already exists",
      });
    }

    const hash = await bcrypt.hash(password, 10);

    const user = await userModel.create({
      username: cleanUsername,
      email: cleanEmail,
      password: hash,
      role,
    });

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        username: user.username,
      },
      process.env.JWT_SECRET || "secret",
    );

    res.cookie("token", token, getCookieOptions(req));
    res.status(201).json({
      message: "user registered successfully",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ message: "Server error during registration" });
  }
}

async function loginUser(req, res) {
  try {
    const { username, email, password } = req.body;

    const identifier = String(username || email || "").trim();
    if (!identifier || !password) {
      return res
        .status(400)
        .json({ message: "Username/Email and password are required" });
    }

    const exactInsensitive = new RegExp(`^${escapeRegex(identifier)}$`, "i");
    const user = await userModel.findOne({
      $or: [
        { username: identifier },
        { email: identifier },
        { username: exactInsensitive },
        { email: exactInsensitive },
      ],
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        username: user.username,
      },
      process.env.JWT_SECRET || "secret",
    );
    res.cookie("token", token, getCookieOptions(req));

    res.status(200).json({
      message: "user logged in successfully",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
}

async function logoutUser(req, res) {
  res.clearCookie("token", getCookieOptions(req));
  res.status(200).json({
    message: "user logged out successufully",
  });
}

async function deleteAccount(req, res) {
  try {
    const userId = req.user?.id;
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const user = await userModel.findById(userId).select("_id role").lean();
    if (!user) {
      return res.status(404).json({ message: "Account not found" });
    }

    // Collect all tracks uploaded by this user (if artist or former artist)
    const artistMusics = await musicModel
      .find({ artist: userId })
      .select("_id fileId")
      .lean();
    const artistMusicIds = artistMusics.map((m) => m._id);

    // Best-effort cleanup of stored audio files in ImageKit
    const fileIds = artistMusics.map((m) => m.fileId).filter(Boolean);
    if (fileIds.length > 0) {
      await Promise.allSettled(fileIds.map((fileId) => deleteFile(fileId)));
    }

    const cleanupTasks = [
      likeModel.deleteMany({ user: userId }),
      commentModel.deleteMany({ user: userId }),
      followModel.deleteMany({
        $or: [{ follower: userId }, { artist: userId }],
      }),
      playlistModel.deleteMany({ owner: userId }),
    ];

    if (artistMusicIds.length > 0) {
      cleanupTasks.push(
        likeModel.deleteMany({
          targetType: "music",
          targetId: { $in: artistMusicIds },
        }),
        commentModel.deleteMany({ music: { $in: artistMusicIds } }),
        playlistModel.updateMany(
          { musics: { $in: artistMusicIds } },
          { $pull: { musics: { $in: artistMusicIds } } },
        ),
        musicModel.deleteMany({ _id: { $in: artistMusicIds } }),
      );
    }

    await Promise.all(cleanupTasks);
    await userModel.findByIdAndDelete(userId);

    res.clearCookie("token", getCookieOptions(req));
    return res.status(200).json({
      message: "Account and all associated data deleted successfully",
      deletedTracksCount: artistMusicIds.length,
    });
  } catch (error) {
    console.error("Delete Account Error:", error);
    return res
      .status(500)
      .json({ message: "Failed to delete account and associated data" });
  }
}

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  deleteAccount,
};
