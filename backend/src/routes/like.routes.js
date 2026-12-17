const express = require("express");
const likeController = require("../controllers/like.controller");
const { authUser } = require("../middlewares/auth.middleware");

const router = express.Router();

router.post("/toggle", authUser, likeController.toggleLike);
router.get("/me", authUser, likeController.getMyLikes);

module.exports = router;
