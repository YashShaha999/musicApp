const mongoose = require("mongoose");
const playlistModel = require("../models/playlist.model");
const musicModel = require("../models/music.model");
const { enrichMusics } = require("../utils/enrichMedia");

async function getMyPlaylists(req, res) {
  try {
    const playlists = await playlistModel
      .find({ owner: req.user.id })
      .sort({ updatedAt: -1 })
      .populate("owner", "username")
      .populate({
        path: "musics",
        populate: { path: "artist", select: "username" },
      });

    const sanitized = playlists.map((p) => {
      const obj = p.toObject();
      obj.musics = (obj.musics || []).filter(
        (m) => m && m.artist && m.artist.username,
      );
      return obj;
    });

    return res.status(200).json({ playlists: sanitized });
  } catch (error) {
    console.error("Get My Playlists Error:", error);
    return res.status(500).json({ message: "Failed to fetch playlists" });
  }
}

async function getPlaylistById(req, res) {
  try {
    const { playlistId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(playlistId)) {
      return res.status(400).json({ message: "Invalid playlist ID" });
    }

    const playlist = await playlistModel
      .findById(playlistId)
      .populate("owner", "username")
      .populate({
        path: "musics",
        populate: { path: "artist", select: "username" },
      });

    if (!playlist) {
      return res.status(404).json({ message: "Playlist not found" });
    }

    const isOwner =
      req.user?.id && String(playlist.owner?._id) === String(req.user.id);
    if (!playlist.isPublic && !isOwner) {
      return res.status(403).json({ message: "This playlist is private" });
    }

    const validMusics = (playlist.musics || []).filter(
      (m) => m && m.artist && m.artist.username,
    );
    const enrichedMusics = await enrichMusics(validMusics, req.user?.id);
    return res.status(200).json({
      playlist: {
        ...playlist.toObject(),
        musics: enrichedMusics,
      },
    });
  } catch (error) {
    console.error("Get Playlist Error:", error);
    return res.status(500).json({ message: "Failed to fetch playlist" });
  }
}

async function createPlaylist(req, res) {
  try {
    const { title, description = "", musics = [], isPublic = true } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: "Playlist title is required" });
    }

    const candidateIds = Array.isArray(musics)
      ? musics.filter((id) => mongoose.Types.ObjectId.isValid(id))
      : [];

    const existingDocs =
      candidateIds.length > 0
        ? await musicModel
            .find({ _id: { $in: candidateIds } })
            .select("_id")
            .lean()
        : [];
    const validMusicIds = existingDocs.map((m) => m._id);

    const playlist = await playlistModel.create({
      title: String(title).trim(),
      description: String(description || "").trim(),
      owner: req.user.id,
      musics: validMusicIds,
      isPublic: Boolean(isPublic),
    });

    const populated = await playlistModel
      .findById(playlist._id)
      .populate("owner", "username")
      .populate({
        path: "musics",
        populate: { path: "artist", select: "username" },
      });

    return res.status(201).json({
      message: "Playlist created successfully",
      playlist: populated,
    });
  } catch (error) {
    console.error("Create Playlist Error:", error);
    return res.status(500).json({ message: "Failed to create playlist" });
  }
}

async function updatePlaylist(req, res) {
  try {
    const { playlistId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(playlistId)) {
      return res.status(400).json({ message: "Invalid playlist ID" });
    }

    const playlist = await playlistModel.findById(playlistId);
    if (!playlist) {
      return res.status(404).json({ message: "Playlist not found" });
    }
    if (String(playlist.owner) !== String(req.user.id)) {
      return res.status(403).json({ message: "Not allowed to edit playlist" });
    }

    const { title, description, isPublic } = req.body;
    if (typeof title === "string" && title.trim()) {
      playlist.title = title.trim();
    }
    if (typeof description === "string") {
      playlist.description = description.trim();
    }
    if (typeof isPublic === "boolean") {
      playlist.isPublic = isPublic;
    }

    await playlist.save();
    return res.status(200).json({
      message: "Playlist updated",
      playlist,
    });
  } catch (error) {
    console.error("Update Playlist Error:", error);
    return res.status(500).json({ message: "Failed to update playlist" });
  }
}

async function deletePlaylist(req, res) {
  try {
    const { playlistId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(playlistId)) {
      return res.status(400).json({ message: "Invalid playlist ID" });
    }

    const playlist = await playlistModel.findById(playlistId);
    if (!playlist) {
      return res.status(404).json({ message: "Playlist not found" });
    }
    if (String(playlist.owner) !== String(req.user.id)) {
      return res
        .status(403)
        .json({ message: "Not allowed to delete playlist" });
    }

    await playlist.deleteOne();
    return res.status(200).json({ message: "Playlist deleted" });
  } catch (error) {
    console.error("Delete Playlist Error:", error);
    return res.status(500).json({ message: "Failed to delete playlist" });
  }
}

async function addSongToPlaylist(req, res) {
  try {
    const { playlistId } = req.params;
    const { musicId } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(playlistId) ||
      !mongoose.Types.ObjectId.isValid(musicId)
    ) {
      return res.status(400).json({ message: "Invalid playlist or music ID" });
    }

    const [playlist, musicExists] = await Promise.all([
      playlistModel.findById(playlistId),
      musicModel.exists({ _id: musicId }),
    ]);

    if (!playlist) {
      return res.status(404).json({ message: "Playlist not found" });
    }
    if (!musicExists) {
      return res.status(404).json({ message: "Music track not found" });
    }
    if (String(playlist.owner) !== String(req.user.id)) {
      return res.status(403).json({ message: "Not allowed to edit playlist" });
    }

    const updated = await playlistModel
      .findByIdAndUpdate(
        playlistId,
        { $addToSet: { musics: musicId } },
        { returnDocument: "after" },
      )
      .populate("owner", "username")
      .populate({
        path: "musics",
        populate: { path: "artist", select: "username" },
      });

    const validMusics = (updated.musics || []).filter(
      (m) => m && m.artist && m.artist.username,
    );
    const enrichedMusics = await enrichMusics(validMusics, req.user.id);

    return res.status(200).json({
      message: "Song added to playlist",
      playlist: {
        ...updated.toObject(),
        musics: enrichedMusics,
      },
    });
  } catch (error) {
    console.error("Add Song To Playlist Error:", error);
    return res.status(500).json({ message: "Failed to add song to playlist" });
  }
}

async function removeSongFromPlaylist(req, res) {
  try {
    const { playlistId, musicId } = req.params;
    if (
      !mongoose.Types.ObjectId.isValid(playlistId) ||
      !mongoose.Types.ObjectId.isValid(musicId)
    ) {
      return res.status(400).json({ message: "Invalid playlist or music ID" });
    }

    const playlist = await playlistModel.findById(playlistId);
    if (!playlist) {
      return res.status(404).json({ message: "Playlist not found" });
    }
    if (String(playlist.owner) !== String(req.user.id)) {
      return res.status(403).json({ message: "Not allowed to edit playlist" });
    }

    const updated = await playlistModel
      .findByIdAndUpdate(
        playlistId,
        { $pull: { musics: musicId } },
        { returnDocument: "after" },
      )
      .populate("owner", "username")
      .populate({
        path: "musics",
        populate: { path: "artist", select: "username" },
      });

    const validMusics = (updated.musics || []).filter(
      (m) => m && m.artist && m.artist.username,
    );
    const enrichedMusics = await enrichMusics(validMusics, req.user.id);
    return res.status(200).json({
      message: "Song removed from playlist",
      playlist: {
        ...updated.toObject(),
        musics: enrichedMusics,
      },
    });
  } catch (error) {
    console.error("Remove Song From Playlist Error:", error);
    return res
      .status(500)
      .json({ message: "Failed to remove song from playlist" });
  }
}

module.exports = {
  getMyPlaylists,
  getPlaylistById,
  createPlaylist,
  updatePlaylist,
  deletePlaylist,
  addSongToPlaylist,
  removeSongFromPlaylist,
};
