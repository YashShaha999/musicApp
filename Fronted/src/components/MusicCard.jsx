import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useMusic } from "../context/MusicContext";
import { getCoverStyle } from "../utils/coverArt";
import { formatTime, getArtistId, getArtistName } from "../utils/format";
import CommentsSection from "./CommentsSection";
import AddToPlaylistModal from "./AddToPlaylistModal";

const MusicCard = ({
  music,
  index,
  queueList = null,
  onLikeChange = null,
  onRemoveFromPlaylist = null,
}) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const {
    currentSong,
    isPlaying,
    isAudioLoading,
    currentTime,
    duration,
    volume,
    playSong,
    pauseSong,
    seekTo,
    setAudioVolume,
  } = useMusic();

  const likeSourceKey = `${music._id}:${Boolean(music.isLiked)}:${music.likesCount || 0}`;
  const commentSourceKey = `${music._id}:${music.commentsCount || 0}`;
  const [likeOverride, setLikeOverride] = useState(null);
  const [commentOverride, setCommentOverride] = useState(null);
  const [showComments, setShowComments] = useState(false);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [liking, setLiking] = useState(false);

  const liked =
    likeOverride?.key === likeSourceKey
      ? likeOverride.liked
      : Boolean(music.isLiked);
  const likesCount =
    likeOverride?.key === likeSourceKey
      ? likeOverride.likesCount
      : music.likesCount || 0;
  const commentsCount =
    commentOverride?.key === commentSourceKey
      ? commentOverride.count
      : music.commentsCount || 0;

  const isCurrentSong =
    (music._id && currentSong?._id && currentSong._id === music._id) ||
    currentSong?.url === music.url;
  const isLoading = isCurrentSong && isAudioLoading;

  const cover = getCoverStyle(music._id || music.title);
  const artistId = getArtistId(music.artist);
  const artistName = getArtistName(music.artist);

  const togglePlay = async (e) => {
    e.stopPropagation();
    if (isCurrentSong && isPlaying) {
      pauseSong();
    } else {
      await playSong(music, queueList);
    }
  };

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (liking) return;
    setLiking(true);

    try {
      const res = await API.post("/likes/toggle", {
        targetType: "music",
        targetId: music._id,
      });
      setLikeOverride({
        key: likeSourceKey,
        liked: res.data.liked,
        likesCount: res.data.likesCount,
      });
      if (onLikeChange) {
        onLikeChange(music._id, res.data.liked, res.data.likesCount);
      }
    } catch (error) {
      console.error("Failed to toggle like:", error);
    } finally {
      setLiking(false);
    }
  };

  const progressPercent =
    isCurrentSong && duration > 0
      ? Math.min(100, Math.max(0, (currentTime / duration) * 100))
      : 0;
  const volumePercent = Math.min(100, Math.max(0, volume * 100));
  const trackNum =
    typeof index === "number" ? String(index + 1).padStart(2, "0") : null;

  return (
    <>
      <div
        className={`group px-4 py-3.5 sm:px-5 sm:py-4 transition-all duration-300 ${
          isCurrentSong && isPlaying
            ? "playing-song"
            : isCurrentSong
              ? "studio-panel border-signal-400/25 bg-obsidian-850/90"
              : "studio-card-hover"
        }`}
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 sm:gap-4">
            {trackNum && (
              <div className="hidden sm:flex w-6 justify-center flex-shrink-0">
                {isCurrentSong && isPlaying ? (
                  <div className="eq-bars" aria-hidden="true">
                    <span className="eq-bar" />
                    <span className="eq-bar" />
                    <span className="eq-bar" />
                  </div>
                ) : (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isCurrentSong
                        ? "text-signal-400 font-semibold"
                        : "text-zinc-500 group-hover:text-zinc-300"
                    }`}
                  >
                    {trackNum}
                  </span>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={togglePlay}
              aria-label={
                isCurrentSong && isPlaying
                  ? `Pause ${music.title}`
                  : `Play ${music.title}`
              }
              className="cover-sheen relative w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-105"
              style={{ background: cover.gradient }}
            >
              {isCurrentSong && isPlaying && (
                <div
                  className="eq-bars relative z-10 sm:hidden"
                  aria-hidden="true"
                >
                  <span className="eq-bar !bg-white" />
                  <span className="eq-bar !bg-white" />
                  <span className="eq-bar !bg-white" />
                </div>
              )}

              <svg
                className={`w-5 h-5 text-white/95 relative z-10 transition-opacity duration-200 ${
                  isCurrentSong && isPlaying
                    ? "hidden sm:block group-hover:opacity-0"
                    : "group-hover:opacity-0"
                }`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.999 4.999 0 005 14c-2.209 0-4 1.343-4 3s1.791 3 4 3 4-1.343 4-3V8.82l8-1.6v5.894A4.999 4.999 0 0015 14c-2.209 0-4 1.343-4 3s1.791 3 4 3 4-1.343 4-3V3z" />
              </svg>

              <span className="absolute inset-0 z-20 flex items-center justify-center bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                {isCurrentSong && isPlaying ? (
                  <svg
                    className="w-5 h-5 text-white"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M5 4h3v12H5V4zm7 0h3v12h-3V4z" />
                  </svg>
                ) : (
                  <svg
                    className="w-5 h-5 text-white translate-x-0.5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M4 4l12 6-12 6V4z" />
                  </svg>
                )}
              </span>
            </button>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                {music._id ? (
                  <Link
                    to={`/track/${music._id}`}
                    className={`font-semibold text-sm sm:text-[15px] tracking-tight truncate hover:underline ${
                      isCurrentSong
                        ? "text-signal-400"
                        : "text-zinc-100 group-hover:text-white"
                    }`}
                  >
                    {music.title}
                  </Link>
                ) : (
                  <h3
                    className={`font-semibold text-sm sm:text-[15px] tracking-tight truncate ${
                      isCurrentSong
                        ? "text-signal-400"
                        : "text-zinc-100 group-hover:text-white"
                    }`}
                  >
                    {music.title}
                  </h3>
                )}

                {isCurrentSong && isPlaying && (
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-signal-500/15 text-signal-400 border border-signal-400/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-signal-400 animate-pulse" />
                    Playing
                  </span>
                )}
                {isLoading && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    Loading...
                  </span>
                )}
              </div>

              {artistId ? (
                <Link
                  to={`/artist/${artistId}`}
                  className="inline-block text-zinc-400 hover:text-signal-400 text-xs sm:text-sm truncate mt-0.5 transition-colors"
                >
                  {artistName}
                </Link>
              ) : (
                <p className="text-zinc-400 text-xs sm:text-sm truncate mt-0.5">
                  {artistName}
                </p>
              )}
            </div>

            {/* Community Actions: Heart, Comments, Playlist */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
              <button
                type="button"
                onClick={handleLike}
                disabled={liking}
                aria-label={liked ? "Unlike track" : "Like track"}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  liked
                    ? "bg-rose-500/15 border-rose-400/45 text-rose-400"
                    : "bg-white/[0.04] border-white/[0.08] text-zinc-400 hover:text-rose-300 hover:border-rose-400/30"
                }`}
              >
                <svg
                  className="w-3.5 h-3.5"
                  fill={liked ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                  />
                </svg>
                <span className="font-mono text-[11px]">{likesCount}</span>
              </button>

              {music._id && (
                <button
                  type="button"
                  onClick={() => setShowComments((prev) => !prev)}
                  aria-label="Toggle track comments"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
                    showComments
                      ? "bg-signal-500/15 border-signal-400/45 text-signal-400"
                      : "bg-white/[0.04] border-white/[0.08] text-zinc-400 hover:text-white hover:border-white/[0.2]"
                  }`}
                >
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                    />
                  </svg>
                  <span className="font-mono text-[11px] hidden xs:inline">
                    {commentsCount}
                  </span>
                </button>
              )}

              {music._id && (
                <button
                  type="button"
                  onClick={() => setShowPlaylistModal(true)}
                  aria-label="Add to playlist"
                  title="Add to playlist"
                  className="w-8 h-8 rounded-full bg-white/[0.04] border border-white/[0.08] text-zinc-400 hover:text-white hover:border-white/[0.22] flex items-center justify-center transition-all text-sm"
                >
                  +
                </button>
              )}

              {onRemoveFromPlaylist && (
                <button
                  type="button"
                  onClick={() => onRemoveFromPlaylist(music._id)}
                  aria-label="Remove from playlist"
                  title="Remove from playlist"
                  className="w-8 h-8 rounded-full bg-rose-500/10 border border-rose-500/25 text-rose-300 hover:bg-rose-500/25 flex items-center justify-center transition-all text-xs"
                >
                  ✕
                </button>
              )}

              <button
                type="button"
                onClick={togglePlay}
                disabled={isLoading}
                aria-label={
                  isCurrentSong && isPlaying
                    ? `Pause ${music.title}`
                    : `Play ${music.title}`
                }
                className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-200 active:scale-95 ${
                  isCurrentSong && isPlaying
                    ? "bg-signal-500 hover:bg-signal-400 text-zinc-950 shadow-glow-signal"
                    : "bg-white/[0.08] text-white border border-white/[0.1] group-hover:bg-signal-500 group-hover:text-zinc-950 group-hover:border-transparent group-hover:shadow-glow-signal"
                } ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {isLoading ? (
                  <svg
                    className="w-5 h-5 animate-spin"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                ) : isCurrentSong && isPlaying ? (
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M5 4h3v12H5V4zm7 0h3v12h-3V4z" />
                  </svg>
                ) : (
                  <svg
                    className="w-4 h-4 translate-x-0.5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M4 4l12 6-12 6V4z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {isCurrentSong && (
            <div className="pt-3 mt-0.5 border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center gap-3 animate-fade-up">
              <div className="flex items-center gap-2.5 flex-1">
                <span className="font-mono text-zinc-400 text-[11px] tabular-nums flex-shrink-0 w-9">
                  {formatTime(currentTime)}
                </span>

                <input
                  type="range"
                  min="0"
                  max={duration || 0}
                  value={currentTime}
                  onChange={(e) => seekTo(parseFloat(e.target.value))}
                  aria-label="Seek audio position"
                  className="flex-1"
                  style={{
                    background: `linear-gradient(to right, #1ed760 0%, #1ed760 ${progressPercent}%, rgba(255, 255, 255, 0.16) ${progressPercent}%, rgba(255, 255, 255, 0.16) 100%)`,
                  }}
                />

                <span className="font-mono text-zinc-400 text-[11px] tabular-nums flex-shrink-0 w-9 text-right">
                  {formatTime(duration)}
                </span>
              </div>

              <div className="flex items-center gap-2 sm:w-28 flex-shrink-0">
                <svg
                  className="w-4 h-4 text-zinc-400 flex-shrink-0"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9 3a1 1 0 011 1v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4a1 1 0 011-1h4zM12 7a1 1 0 011 1v4a1 1 0 01-2 0V8a1 1 0 011-1z" />
                </svg>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={volume}
                  onChange={(e) => setAudioVolume(parseFloat(e.target.value))}
                  aria-label="Audio volume"
                  className="w-full sm:w-20"
                  style={{
                    background: `linear-gradient(to right, #1ed760 0%, #1ed760 ${volumePercent}%, rgba(255, 255, 255, 0.16) ${volumePercent}%, rgba(255, 255, 255, 0.16) 100%)`,
                  }}
                />
              </div>
            </div>
          )}

          {showComments && music._id && (
            <CommentsSection
              music={music}
              compact
              onCountChange={(count) =>
                setCommentOverride({ key: commentSourceKey, count })
              }
            />
          )}
        </div>
      </div>

      <AddToPlaylistModal
        isOpen={showPlaylistModal}
        music={music}
        onClose={() => setShowPlaylistModal(false)}
      />
    </>
  );
};

export default MusicCard;
