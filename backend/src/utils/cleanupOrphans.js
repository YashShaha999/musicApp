const path = require("path");
const mongoose = require("mongoose");
const userModel = require("../models/user.model");
const musicModel = require("../models/music.model");
const likeModel = require("../models/like.model");
const commentModel = require("../models/comment.model");
const followModel = require("../models/follow.model");
const playlistModel = require("../models/playlist.model");
const { deleteFile } = require("../services/storage.service");

async function cleanupOrphanedData() {
  const existingUserIds = await userModel.distinct("_id");

  const orphanMusics = await musicModel
    .find({
      $or: [
        { artist: null },
        { artist: { $exists: false } },
        { artist: { $nin: existingUserIds } },
      ],
    })
    .select("_id fileId title")
    .lean();

  const orphanMusicIds = orphanMusics.map((m) => m._id);

  const fileIds = orphanMusics.map((m) => m.fileId).filter(Boolean);
  if (fileIds.length > 0) {
    await Promise.allSettled(fileIds.map((fileId) => deleteFile(fileId)));
  }

  if (orphanMusicIds.length > 0) {
    await Promise.all([
      likeModel.deleteMany({
        targetType: "music",
        targetId: { $in: orphanMusicIds },
      }),
      commentModel.deleteMany({ music: { $in: orphanMusicIds } }),
      playlistModel.updateMany(
        { musics: { $in: orphanMusicIds } },
        { $pull: { musics: { $in: orphanMusicIds } } },
      ),
      musicModel.deleteMany({ _id: { $in: orphanMusicIds } }),
    ]);
  }

  // Also clean up orphaned likes, comments, follows, and playlists whose user/owner or target music no longer exists
  const existingMusicIds = await musicModel.distinct("_id");

  const [
    deletedOrphanLikes,
    deletedOrphanComments,
    deletedOrphanFollows,
    deletedOrphanPlaylists,
  ] = await Promise.all([
    likeModel.deleteMany({
      $or: [
        { user: { $nin: existingUserIds } },
        { targetType: "music", targetId: { $nin: existingMusicIds } },
      ],
    }),
    commentModel.deleteMany({
      $or: [
        { user: { $nin: existingUserIds } },
        { music: { $nin: existingMusicIds } },
      ],
    }),
    followModel.deleteMany({
      $or: [
        { follower: { $nin: existingUserIds } },
        { artist: { $nin: existingUserIds } },
      ],
    }),
    playlistModel.deleteMany({ owner: { $nin: existingUserIds } }),
  ]);

  if (existingMusicIds.length >= 0) {
    await playlistModel.updateMany(
      {},
      { $pull: { musics: { $nin: existingMusicIds } } },
    );
  }

  return {
    deletedMusicsCount: orphanMusicIds.length,
    deletedMusicTitles: orphanMusics.map((m) => m.title),
    deletedLikesCount: deletedOrphanLikes.deletedCount || 0,
    deletedCommentsCount: deletedOrphanComments.deletedCount || 0,
    deletedFollowsCount: deletedOrphanFollows.deletedCount || 0,
    deletedPlaylistsCount: deletedOrphanPlaylists.deletedCount || 0,
  };
}

if (require.main === module) {
  require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });
  mongoose
    .connect(process.env.MONGO_URI)
    .then(async () => {
      const summary = await cleanupOrphanedData();
      console.log("Orphan cleanup complete:", JSON.stringify(summary, null, 2));
      await mongoose.disconnect();
    })
    .catch((err) => {
      console.error("Orphan cleanup failed:", err.message);
      process.exit(1);
    });
}

module.exports = { cleanupOrphanedData };
