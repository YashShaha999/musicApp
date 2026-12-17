import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

const AddToPlaylistModal = ({ isOpen, music, onClose }) => {
  const { isAuthenticated } = useAuth();
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen || !isAuthenticated) return;
    let active = true;
    const loadPlaylists = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await API.get("/playlists/me");
        if (active) {
          setPlaylists(res.data.playlists || []);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load playlists");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadPlaylists();
    return () => {
      active = false;
    };
  }, [isOpen, isAuthenticated]);

  if (!isOpen || !music) return null;

  const isInPlaylist = (playlist) =>
    (playlist.musics || []).some(
      (item) => String(item._id || item) === String(music._id),
    );

  const handleToggleSong = async (playlist) => {
    setError("");
    const exists = isInPlaylist(playlist);
    try {
      const res = exists
        ? await API.delete(`/playlists/${playlist._id}/songs/${music._id}`)
        : await API.post(`/playlists/${playlist._id}/songs`, {
            musicId: music._id,
          });
      const updated = res.data.playlist;
      setPlaylists((prev) =>
        prev.map((p) => (p._id === updated._id ? updated : p)),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update playlist");
    }
  };

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreating(true);
    setError("");
    try {
      const res = await API.post("/playlists", {
        title: newTitle.trim(),
        musics: [music._id],
      });
      setPlaylists((prev) => [res.data.playlist, ...prev]);
      setNewTitle("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create playlist");
    } finally {
      setCreating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Add song to playlist"
    >
      <div
        className="studio-panel w-full max-w-md p-6 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-signal-400">
              Save to Playlist
            </p>
            <h3 className="font-display text-lg font-bold text-white truncate mt-0.5">
              {music.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 flex items-center justify-center transition-colors"
          >
            ✕
          </button>
        </div>

        {!isAuthenticated ? (
          <div className="text-center py-4 space-y-4">
            <p className="text-sm text-zinc-400">
              Sign in to create playlists and organize your favorite tracks.
            </p>
            <div className="flex justify-center gap-3">
              <Link to="/login" onClick={onClose} className="btn-signal px-5 py-2">
                Login
              </Link>
              <Link to="/register" onClick={onClose} className="btn-ghost px-5 py-2">
                Register
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {error && <div className="alert-error">{error}</div>}

            <form onSubmit={handleCreatePlaylist} className="flex gap-2">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="New playlist name..."
                className="studio-input py-2 text-sm flex-1"
              />
              <button
                type="submit"
                disabled={creating || !newTitle.trim()}
                className="btn-signal px-4 py-2 text-xs flex-shrink-0"
              >
                {creating ? "..." : "Create"}
              </button>
            </form>

            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {loading ? (
                <div className="space-y-2">
                  <div className="skeleton h-12 w-full" />
                  <div className="skeleton h-12 w-full" />
                </div>
              ) : playlists.length === 0 ? (
                <p className="text-xs text-zinc-400 text-center py-4">
                  No playlists yet. Create your first one above!
                </p>
              ) : (
                playlists.map((playlist) => {
                  const added = isInPlaylist(playlist);
                  return (
                    <button
                      key={playlist._id}
                      type="button"
                      onClick={() => handleToggleSong(playlist)}
                      className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-left transition-all ${
                        added
                          ? "bg-signal-500/15 border-signal-400/45 text-white"
                          : "bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:bg-white/[0.08]"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">
                          {playlist.title}
                        </p>
                        <p className="font-mono text-[11px] text-zinc-400">
                          {playlist.musics?.length || 0} tracks
                        </p>
                      </div>
                      <span
                        className={`font-mono text-xs px-2.5 py-1 rounded-full border flex-shrink-0 ${
                          added
                            ? "bg-signal-500 text-zinc-950 border-transparent font-bold"
                            : "bg-white/[0.05] text-zinc-300 border-white/[0.1]"
                        }`}
                      >
                        {added ? "✓ Added" : "+ Add"}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddToPlaylistModal;
