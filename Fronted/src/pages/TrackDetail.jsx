import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useMusic } from "../context/MusicContext";
import { getCoverStyle } from "../utils/coverArt";
import { getArtistId, getArtistName } from "../utils/format";
import CommentsSection from "../components/CommentsSection";
import AddToPlaylistModal from "../components/AddToPlaylistModal";

const TrackDetail = () => {
  const { musicId } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { currentSong, isPlaying, playSong, pauseSong } = useMusic();
  const navigate = useNavigate();

  const [music, setMusic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [liked, setLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [commentsCount, setCommentsCount] = useState(0);
  const [following, setFollowing] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const loadTrack = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await API.get(`/music/${musicId}`);
        if (active) {
          const track = res.data.music;
          setMusic(track);
          setLiked(Boolean(track.isLiked));
          setLikesCount(track.likesCount || 0);
          setCommentsCount(track.commentsCount || 0);
          setFollowing(Boolean(track.isFollowingArtist));
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load track");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadTrack();
    return () => {
      active = false;
    };
  }, [musicId]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-32 rounded-full" />
        <div className="skeleton h-44 w-full rounded-2xl" />
        <div className="skeleton h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !music) {
    return (
      <div className="max-w-md mx-auto mt-10 studio-panel p-6 text-center space-y-4">
        <div className="alert-error justify-center">
          {error || "Track not found"}
        </div>
        <Link to="/" className="btn-ghost inline-flex">
          ← Back to Home
        </Link>
      </div>
    );
  }

  const cover = getCoverStyle(music._id || music.title);
  const artistId = getArtistId(music.artist);
  const artistName = getArtistName(music.artist);
  const isOwnArtist = user?.id && artistId && String(user.id) === String(artistId);
  const isCurrent =
    currentSong?._id === music._id || currentSong?.url === music.url;

  const handlePlayToggle = () => {
    if (isCurrent && isPlaying) {
      pauseSong();
    } else {
      playSong(music);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    try {
      const res = await API.post("/likes/toggle", {
        targetType: "music",
        targetId: music._id,
      });
      setLiked(res.data.liked);
      setLikesCount(res.data.likesCount);
    } catch (err) {
      console.error("Like toggle failed:", err);
    }
  };

  const handleFollow = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (!artistId) return;
    try {
      const res = await API.post(`/follows/${artistId}/toggle`);
      setFollowing(res.data.following);
    } catch (err) {
      console.error("Follow toggle failed:", err);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-up">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-zinc-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] px-4 py-1.5 rounded-full transition-all"
        >
          ← Back to Discover
        </Link>
      </div>

      <div className="studio-panel p-6 sm:p-8 relative overflow-hidden">
        <div
          className="absolute -top-24 -left-16 w-72 h-72 rounded-full blur-3xl opacity-25 pointer-events-none"
          style={{ background: cover.accent }}
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-6">
          <div
            className="cover-sheen w-28 h-28 sm:w-36 sm:h-36 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background: cover.gradient }}
          >
            <svg
              className="w-12 h-12 text-white/95"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.999 4.999 0 005 14c-2.209 0-4 1.343-4 3s1.791 3 4 3 4-1.343 4-3V8.82l8-1.6v5.894A4.999 4.999 0 0015 14c-2.209 0-4 1.343-4 3s1.791 3 4 3 4-1.343 4-3V3z" />
            </svg>
          </div>

          <div className="flex-1 min-w-0 space-y-3">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal-400">
                Track
              </span>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white truncate mt-1">
                {music.title}
              </h1>
            </div>

            <div className="flex items-center flex-wrap gap-3">
              {artistId ? (
                <Link
                  to={`/artist/${artistId}`}
                  className="text-sm font-semibold text-zinc-200 hover:text-signal-400 transition-colors"
                >
                  {artistName}
                </Link>
              ) : (
                <span className="text-sm text-zinc-300">{artistName}</span>
              )}

              {artistId && !isOwnArtist && (
                <button
                  type="button"
                  onClick={handleFollow}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                    following
                      ? "bg-signal-500/15 border-signal-400/45 text-signal-400"
                      : "bg-white/[0.06] border-white/[0.14] text-zinc-200 hover:bg-white/[0.12]"
                  }`}
                >
                  {following ? "Following" : "+ Follow"}
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handlePlayToggle}
                className="btn-signal px-5 py-2 text-xs sm:text-sm"
              >
                {isCurrent && isPlaying ? "Pause" : "Play Track"}
              </button>

              <button
                type="button"
                onClick={handleLike}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-medium border transition-all ${
                  liked
                    ? "bg-rose-500/15 border-rose-400/45 text-rose-300"
                    : "bg-white/[0.05] border-white/[0.1] text-zinc-300 hover:border-rose-400/35"
                }`}
              >
                ♥ <span className="font-mono">{likesCount}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowPlaylistModal(true)}
                className="btn-ghost px-4 py-2 text-xs sm:text-sm"
              >
                + Playlist
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="btn-ghost px-4 py-2 text-xs sm:text-sm"
              >
                {copied ? "Copied!" : "Share"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="studio-panel p-6 sm:p-7">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg sm:text-xl font-bold text-white">
            Timestamped Comments
          </h2>
          <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-white/[0.05] text-zinc-300 border border-white/[0.08]">
            {commentsCount}
          </span>
        </div>

        <CommentsSection
          music={music}
          onCountChange={(count) => setCommentsCount(count)}
        />
      </div>

      <AddToPlaylistModal
        isOpen={showPlaylistModal}
        music={music}
        onClose={() => setShowPlaylistModal(false)}
      />
    </div>
  );
};

export default TrackDetail;
