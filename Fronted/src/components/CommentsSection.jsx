import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useMusic } from "../context/MusicContext";
import {
  formatRelativeDate,
  formatTime,
  getArtistId,
} from "../utils/format";

function parseTimestampInput(raw) {
  const value = String(raw || "").trim();
  if (!value) return null;
  if (value.includes(":")) {
    const parts = value.split(":").map((p) => Number(p));
    if (parts.length === 2 && parts.every((n) => Number.isFinite(n) && n >= 0)) {
      return Math.floor(parts[0] * 60 + parts[1]);
    }
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? Math.floor(num) : null;
}

const CommentsSection = ({ music, onCountChange, compact = false }) => {
  const { user, isAuthenticated } = useAuth();
  const { currentSong, currentTime, duration, seekAndPlay } = useMusic();

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [attachTimestamp, setAttachTimestamp] = useState(true);
  const [customTimestamp, setCustomTimestamp] = useState("");
  const [sortMode, setSortMode] = useState("timeline");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isCurrentTrack = currentSong?._id === music._id || currentSong?.url === music.url;
  const trackArtistId = getArtistId(music.artist);

  useEffect(() => {
    let active = true;
    const fetchComments = async () => {
      setLoading(true);
      try {
        const res = await API.get(`/comments/music/${music._id}`);
        if (active) {
          setComments(res.data.comments || []);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load comments");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    if (music?._id) {
      fetchComments();
    }
    return () => {
      active = false;
    };
  }, [music?._id]);

  const effectiveTimestampSeconds = useMemo(() => {
    if (!attachTimestamp) return null;
    if (customTimestamp.trim() !== "") {
      return parseTimestampInput(customTimestamp);
    }
    if (isCurrentTrack) {
      return Math.floor(currentTime || 0);
    }
    return 0;
  }, [attachTimestamp, customTimestamp, isCurrentTrack, currentTime]);

  const sortedComments = useMemo(() => {
    const list = [...comments];
    if (sortMode === "timeline") {
      list.sort((a, b) => {
        const aHas = typeof a.timestampSeconds === "number";
        const bHas = typeof b.timestampSeconds === "number";
        if (aHas && bHas) {
          if (a.timestampSeconds !== b.timestampSeconds) {
            return a.timestampSeconds - b.timestampSeconds;
          }
          return new Date(b.createdAt) - new Date(a.createdAt);
        }
        if (aHas) return -1;
        if (bHas) return 1;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
    } else {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return list;
  }, [comments, sortMode]);

  const timedComments = useMemo(
    () => comments.filter((c) => typeof c.timestampSeconds === "number"),
    [comments],
  );

  const timelineScaleMax = useMemo(() => {
    if (isCurrentTrack && duration > 0) return duration;
    const maxTs = timedComments.reduce(
      (max, c) => Math.max(max, c.timestampSeconds || 0),
      0,
    );
    return Math.max(maxTs, 60);
  }, [isCurrentTrack, duration, timedComments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setError("");
    setSubmitting(true);

    try {
      const res = await API.post(`/comments/music/${music._id}`, {
        text: text.trim(),
        timestampSeconds: effectiveTimestampSeconds,
      });
      setComments((prev) => [res.data.comment, ...prev]);
      setText("");
      setCustomTimestamp("");
      if (onCountChange) {
        onCountChange(res.data.commentsCount);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to post comment");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      const res = await API.delete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      if (onCountChange) {
        onCountChange(res.data.commentsCount);
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete comment");
    }
  };

  return (
    <div
      className={`${
        compact ? "pt-3.5 mt-1 border-t border-white/[0.08]" : ""
      } space-y-4`}
    >
      {/* SoundCloud-style Timestamp Marker Strip */}
      {timedComments.length > 0 && (
        <div className="bg-obsidian-950/70 border border-white/[0.07] rounded-xl p-3">
          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 mb-2">
            <span>Timestamped Moments ({timedComments.length})</span>
            <span>Click a marker to jump</span>
          </div>
          <div className="relative h-6 flex items-center">
            <div className="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
              {isCurrentTrack && duration > 0 && (
                <div
                  className="h-full bg-signal-500/45"
                  style={{
                    width: `${Math.min(100, (currentTime / duration) * 100)}%`,
                  }}
                />
              )}
            </div>
            {timedComments.map((c) => {
              const leftPct = Math.min(
                98,
                Math.max(2, (c.timestampSeconds / timelineScaleMax) * 100),
              );
              return (
                <button
                  key={c._id}
                  type="button"
                  onClick={() => seekAndPlay(music, c.timestampSeconds)}
                  title={`${c.user?.username || "User"} @ ${formatTime(c.timestampSeconds)}: ${c.text}`}
                  style={{ left: `${leftPct}%` }}
                  className="absolute -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-signal-500 border-2 border-obsidian-950 shadow-glow-signal hover:scale-125 transition-transform"
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Comment Composer */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="space-y-2.5">
          {error && <div className="alert-error">{error}</div>}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={
                attachTimestamp && effectiveTimestampSeconds !== null
                  ? `Leave a comment at ${formatTime(effectiveTimestampSeconds)}...`
                  : "Leave feedback on this track..."
              }
              maxLength={500}
              className="studio-input py-2.5 text-sm flex-1"
              required
            />
            <button
              type="submit"
              disabled={submitting || !text.trim()}
              className="btn-signal px-5 py-2.5 text-xs sm:text-sm flex-shrink-0"
            >
              {submitting ? "Posting..." : "Comment"}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="inline-flex items-center gap-2 text-zinc-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={attachTimestamp}
                onChange={(e) => setAttachTimestamp(e.target.checked)}
                className="w-3.5 h-3.5 rounded accent-emerald-500 cursor-pointer"
              />
              <span>Tag timestamp</span>
            </label>

            {attachTimestamp && (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customTimestamp}
                  onChange={(e) => setCustomTimestamp(e.target.value)}
                  placeholder={
                    isCurrentTrack ? formatTime(currentTime) : "0:00"
                  }
                  aria-label="Comment timestamp (mm:ss)"
                  className="w-20 px-2.5 py-1 rounded-lg bg-obsidian-950 border border-white/[0.12] font-mono text-xs text-signal-400 placeholder-zinc-500 focus:outline-none focus:border-signal-400"
                />
                {isCurrentTrack && customTimestamp && (
                  <button
                    type="button"
                    onClick={() => setCustomTimestamp("")}
                    className="font-mono text-[11px] text-zinc-400 hover:text-signal-400 underline"
                  >
                    Sync ({formatTime(currentTime)})
                  </button>
                )}
              </div>
            )}

            <div className="ml-auto flex items-center gap-1 bg-white/[0.04] border border-white/[0.07] rounded-full p-0.5">
              {["timeline", "newest"].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSortMode(mode)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium capitalize transition-colors ${
                    sortMode === mode
                      ? "bg-white/[0.14] text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white/[0.03] border border-white/[0.07] rounded-xl px-4 py-3">
          <p className="text-xs sm:text-sm text-zinc-400">
            Sign in to drop timestamped comments on this track.
          </p>
          <Link to="/login" className="btn-signal px-4 py-1.5 text-xs">
            Login
          </Link>
        </div>
      )}

      {/* Comments List */}
      <div
        className={`space-y-2 ${
          compact ? "max-h-64 overflow-y-auto pr-1" : ""
        }`}
      >
        {loading ? (
          <div className="space-y-2">
            <div className="skeleton h-12 w-full" />
            <div className="skeleton h-12 w-full" />
          </div>
        ) : sortedComments.length === 0 ? (
          <p className="text-xs text-zinc-500 text-center py-3">
            No comments yet. Be the first to react!
          </p>
        ) : (
          sortedComments.map((comment) => {
            const canDelete =
              user?.id &&
              (String(comment.user?._id) === String(user.id) ||
                String(trackArtistId) === String(user.id));
            const isCreator =
              trackArtistId &&
              String(comment.user?._id) === String(trackArtistId);

            return (
              <div
                key={comment._id}
                className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]"
              >
                <div className="w-7 h-7 rounded-full bg-white/[0.08] border border-white/[0.1] flex items-center justify-center text-[11px] font-bold text-zinc-200 uppercase flex-shrink-0">
                  {comment.user?.username?.charAt(0) || "U"}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center flex-wrap gap-2">
                    <span className="text-xs font-semibold text-zinc-200">
                      {comment.user?.username || "Listener"}
                    </span>
                    {isCreator && (
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-signal-500/15 text-signal-400 border border-signal-400/25">
                        Artist
                      </span>
                    )}
                    {typeof comment.timestampSeconds === "number" && (
                      <button
                        type="button"
                        onClick={() =>
                          seekAndPlay(music, comment.timestampSeconds)
                        }
                        className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-signal-500/15 hover:bg-signal-500/30 text-signal-400 border border-signal-400/30 transition-colors"
                      >
                        @ {formatTime(comment.timestampSeconds)}
                      </button>
                    )}
                    <span className="text-[11px] text-zinc-500">
                      {formatRelativeDate(comment.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-300 mt-1 break-words">
                    {comment.text}
                  </p>
                </div>

                {canDelete && (
                  <button
                    type="button"
                    onClick={() => handleDelete(comment._id)}
                    aria-label="Delete comment"
                    className="text-xs text-zinc-500 hover:text-rose-400 px-1.5 py-0.5 transition-colors flex-shrink-0"
                  >
                    ✕
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default CommentsSection;
