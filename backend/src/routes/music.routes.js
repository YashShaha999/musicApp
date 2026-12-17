const express = require("express");
const musicController = require("../controllers/music.controller.js");
const multer = require("multer");
const authMiddleware = require("../middlewares/auth.middleware.js");

const upload = multer({
  storage: multer.memoryStorage(),
});
const router = express.Router();

router.post(
  "/upload",
  authMiddleware.authArtist,
  upload.single("music"),
  musicController.createMusic,
);

router.get("/", authMiddleware.optionalAuth, musicController.getAllMusics);

router.get(
  "/:musicId",
  authMiddleware.optionalAuth,
  musicController.getMusicById,
);

module.exports = router;
