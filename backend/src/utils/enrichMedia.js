const mongoose = require("mongoose");
const likeModel = require("../models/like.model");
const commentModel = require("../models/comment.model");

function toPlainObject(doc) {
  return doc && typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
}

async function enrichMusics(musics, userId = null) {
  const list = (musics || []).filter(Boolean).map(toPlainObject);
  if (list.length === 0) return [];

  const ids = list
    .map((m) => m._id)
    .filter((id) => mongoose.Types.ObjectId.isValid(id));

  const [likeCounts, commentCounts, userLikes] = await Promise.all([
    likeModel.aggregate([
      { $match: { targetType: "music", targetId: { $in: ids } } },
      { $group: { _id: "$targetId", count: { $sum: 1 } } },
    ]),
    commentModel.aggregate([
      { $match: { music: { $in: ids } } },
      { $group: { _id: "$music", count: { $sum: 1 } } },
    ]),
    userId && mongoose.Types.ObjectId.isValid(userId)
      ? likeModel
          .find({
            user: userId,
            targetType: "music",
            targetId: { $in: ids },
          })
          .select("targetId")
          .lean()
      : [],
  ]);

  const likeMap = new Map(likeCounts.map((r) => [String(r._id), r.count]));
  const commentMap = new Map(commentCounts.map((r) => [String(r._id), r.count]));
  const likedSet = new Set(userLikes.map((r) => String(r.targetId)));

  return list.map((m) => ({
    ...m,
    likesCount: likeMap.get(String(m._id)) || 0,
    commentsCount: commentMap.get(String(m._id)) || 0,
    isLiked: likedSet.has(String(m._id)),
  }));
}

module.exports = { enrichMusics };
