const express = require("express");
const playlistController = require("../controllers/playlist.controller");
const { authUser, optionalAuth } = require("../middlewares/auth.middleware");

const router = express.Router();

router.get("/me", authUser, playlistController.getMyPlaylists);
router.post("/", authUser, playlistController.createPlaylist);
router.get("/:playlistId", optionalAuth, playlistController.getPlaylistById);
router.patch("/:playlistId", authUser, playlistController.updatePlaylist);
router.delete("/:playlistId", authUser, playlistController.deletePlaylist);
router.post(
  "/:playlistId/songs",
  authUser,
  playlistController.addSongToPlaylist,
);
router.delete(
  "/:playlistId/songs/:musicId",
  authUser,
  playlistController.removeSongFromPlaylist,
);

module.exports = router;
