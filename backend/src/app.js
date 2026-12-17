const cookieParser = require("cookie-parser");
const cors = require("cors");
const express = require("express");
const authRoutes = require("./routes/auth.routes");
const musicRoutes = require("./routes/music.routes");
const likeRoutes = require("./routes/like.routes");
const playlistRoutes = require("./routes/playlist.routes");
const followRoutes = require("./routes/follow.routes");
const commentRoutes = require("./routes/comment.routes");

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/music", musicRoutes);
app.use("/api/likes", likeRoutes);
app.use("/api/playlists", playlistRoutes);
app.use("/api/follows", followRoutes);
app.use("/api/comments", commentRoutes);

module.exports = app;
