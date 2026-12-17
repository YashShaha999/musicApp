const cookieParser = require("cookie-parser");
const cors = require("cors");
const express = require("express");
const multer = require("multer");
const authRoutes = require("./routes/auth.routes");
const musicRoutes = require("./routes/music.routes");
const likeRoutes = require("./routes/like.routes");
const playlistRoutes = require("./routes/playlist.routes");
const followRoutes = require("./routes/follow.routes");
const commentRoutes = require("./routes/comment.routes");

const app = express();
app.set("trust proxy", 1);
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.status(200).json({ status: "ok", message: "MusicApp API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/music", musicRoutes);
app.use("/api/likes", likeRoutes);
app.use("/api/playlists", playlistRoutes);
app.use("/api/follows", followRoutes);
app.use("/api/comments", commentRoutes);

app.use("/api", (req, res) => {
  res.status(404).json({ message: "API endpoint not found" });
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      message:
        err.code === "LIMIT_FILE_SIZE"
          ? "Audio file must be 25MB or smaller"
          : err.message,
    });
  }
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON payload" });
  }
  if (err?.status) {
    return res.status(err.status).json({ message: err.message });
  }
  console.error("Unhandled Server Error:", err);
  return res.status(500).json({ message: "Internal server error" });
});

module.exports = app;
