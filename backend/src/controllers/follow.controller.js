const mongoose = require("mongoose");
const userModel = require("../models/user.model");
const followModel = require("../models/follow.model");
const musicModel = require("../models/music.model");
const { enrichMusics } = require("../utils/enrichMedia");

async function buildArtistSummaries(artistDocs, userId = null) {
  if (!artistDocs || artistDocs.length === 0) return [];
  const ids = artistDocs.map((a) => a._id);

  const [followerCounts, trackCounts, userFollows] = await Promise.all([
    followModel.aggregate([
      { $match: { artist: { $in: ids } } },
      { $group: { _id: "$artist", count: { $sum: 1 } } },
    ]),
    musicModel.aggregate([
      { $match: { artist: { $in: ids } } },
      { $group: { _id: "$artist", count: { $sum: 1 } } },
    ]),
    userId && mongoose.Types.ObjectId.isValid(userId)
      ? followModel
          .find({ follower: userId, artist: { $in: ids } })
          .select("artist")
          .lean()
      : [],
  ]);

  const followerMap = new Map(
    followerCounts.map((r) => [String(r._id), r.count]),
  );
  const trackMap = new Map(trackCounts.map((r) => [String(r._id), r.count]));
  const followedSet = new Set(userFollows.map((r) => String(r.artist)));

  return artistDocs.map((artist) => ({
    _id: artist._id,
    username: artist.username,
    role: artist.role,
    followersCount: followerMap.get(String(artist._id)) || 0,
    tracksCount: trackMap.get(String(artist._id)) || 0,
    isFollowing: followedSet.has(String(artist._id)),
  }));
}

async function listArtists(req, res) {
  try {
    const artists = await userModel
      .find({ role: "artist" })
      .select("username role")
      .lean();

    const summaries = await buildArtistSummaries(artists, req.user?.id);
    summaries.sort((a, b) => b.followersCount - a.followersCount);

    return res.status(200).json({ artists: summaries });
  } catch (error) {
    console.error("List Artists Error:", error);
    return res.status(500).json({ message: "Failed to fetch artists" });
  }
}

async function getArtistProfile(req, res) {
  try {
    const { artistId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(artistId)) {
      return res.status(400).json({ message: "Invalid artist ID" });
    }

    const artist = await userModel
      .findById(artistId)
      .select("username role")
      .lean();

    if (!artist || artist.role !== "artist") {
      return res.status(404).json({ message: "Artist not found" });
    }

    const [[summary], musics] = await Promise.all([
      buildArtistSummaries([artist], req.user?.id),
      musicModel
        .find({ artist: artistId })
        .sort({ createdAt: -1, _id: -1 })
        .populate("artist", "username"),
    ]);

    const enrichedMusics = await enrichMusics(musics, req.user?.id);

    return res.status(200).json({
      artist: summary,
      musics: enrichedMusics,
    });
  } catch (error) {
    console.error("Get Artist Profile Error:", error);
    return res.status(500).json({ message: "Failed to fetch artist profile" });
  }
}

async function toggleFollow(req, res) {
  try {
    const { artistId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(artistId)) {
      return res.status(400).json({ message: "Invalid artist ID" });
    }

    if (String(req.user.id) === String(artistId)) {
      return res.status(400).json({ message: "You cannot follow yourself" });
    }

    const target = await userModel
      .findById(artistId)
      .select("role username")
      .lean();
    if (!target || target.role !== "artist") {
      return res.status(404).json({ message: "Artist not found" });
    }

    const existing = await followModel.findOne({
      follower: req.user.id,
      artist: artistId,
    });

    let following;
    if (existing) {
      await existing.deleteOne();
      following = false;
    } else {
      await followModel.create({
        follower: req.user.id,
        artist: artistId,
      });
      following = true;
    }

    const followersCount = await followModel.countDocuments({ artist: artistId });
    return res.status(200).json({
      following,
      followersCount,
      artistId,
    });
  } catch (error) {
    console.error("Toggle Follow Error:", error);
    return res.status(500).json({ message: "Failed to update follow status" });
  }
}

async function getFollowingFeed(req, res) {
  try {
    const follows = await followModel
      .find({ follower: req.user.id })
      .sort({ createdAt: -1 })
      .lean();

    const artistIds = follows.map((f) => f.artist);
    if (artistIds.length === 0) {
      return res.status(200).json({
        artists: [],
        musics: [],
      });
    }

    const [artistDocs, musics] = await Promise.all([
      userModel.find({ _id: { $in: artistIds } }).select("username role").lean(),
      musicModel
        .find({ artist: { $in: artistIds } })
        .sort({ createdAt: -1, _id: -1 })
        .limit(50)
        .populate("artist", "username"),
    ]);

    const [artists, enrichedMusics] = await Promise.all([
      buildArtistSummaries(artistDocs, req.user.id),
      enrichMusics(musics, req.user.id),
    ]);

    return res.status(200).json({
      artists,
      musics: enrichedMusics,
    });
  } catch (error) {
    console.error("Following Feed Error:", error);
    return res.status(500).json({ message: "Failed to fetch following feed" });
  }
}

module.exports = {
  listArtists,
  getArtistProfile,
  toggleFollow,
  getFollowingFeed,
};
