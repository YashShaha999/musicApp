const express = require("express");
const followController = require("../controllers/follow.controller");
const { authUser, optionalAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/artists", optionalAuth, followController.listArtists);
router.get("/feed", authUser, followController.getFollowingFeed);
router.get("/artist/:artistId", optionalAuth, followController.getArtistProfile);
router.post("/:artistId/toggle", authUser, followController.toggleFollow);

module.exports = router;
