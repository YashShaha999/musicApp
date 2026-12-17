const express = require("express");
const commentController = require("../controllers/comment.controller");
const { authUser, optionalAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/music/:musicId", optionalAuth, commentController.getMusicComments);
router.post("/music/:musicId", authUser, commentController.createComment);
router.delete("/:commentId", authUser, commentController.deleteComment);

module.exports = router;
