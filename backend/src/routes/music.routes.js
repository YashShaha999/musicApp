const express = require("express");
const musicController = require("../controllers/music.controller.js");
const multer = require("multer");
const authMiddleware = require("../middlewares/auth.middleware.js");

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith("audio/")) {
      return cb(null, true);
    }
    const err = new Error("Only audio files are allowed");
    err.status = 400;
    return cb(err);
  },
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
