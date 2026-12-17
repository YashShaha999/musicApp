import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useMusic } from "../context/MusicContext";
import { getCoverStyle } from "../utils/coverArt";
import { getArtistName } from "../utils/format";
import MusicCard from "../components/MusicCard";

const PlaylistDetail = () => {
  const { playlistId } = useParams();
  const { user } = useAuth();
  const { playSong } = useMusic();
  const navigate = useNavigate();

  const [playlist, setPlaylist] = useState(null);
  const [allMusics, setAllMusics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddSongs, setShowAddSongs] = useState(false);

  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");

  useEffect(() => {
    let active = true;
    const loadPlaylist = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await API.get(`/playlists/${playlistId}`);
        if (active) {
          setPlaylist(res.data.playlist);
          setEditTitle(res.data.playlist.title || "");
          setEditDesc(res.data.playlist.description || "");
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load playlist");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadPlaylist();
    return () => {
      active = false;
    };
  }, [playlistId]);

  const isOwner =
    user?.id &&
    playlist?.owner?._id &&
    String(user.id) === String(playlist.owner._id);

  const handleOpenAddSongs = async () => {
    const next = !showAddSongs;
    setShowAddSongs(next);
    if (next && allMusics.length === 0) {
      try {
        const res = await API.get("/music");
        setAllMusics(res.data.musics || []);
      } catch (err) {
        console.error("Failed to fetch catalog:", err);
      }
    }
  };

  const handleAddSong = async (musicId) => {
    try {
      const res = await API.post(`/playlists/${playlistId}/songs`, { musicId });
      setPlaylist(res.data.playlist);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add song");
    }
  };

  const handleRemoveSong = async (musicId) => {
    try {
      const res = await API.delete(
        `/playlists/${playlistId}/songs/${musicId}`,
      );
      setPlaylist(res.data.playlist);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove song");
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      await API.patch(`/playlists/${playlistId}`, {
        title: editTitle.trim(),
        description: editDesc.trim(),
      });
      setPlaylist((prev) =>
        prev
          ? { ...prev, title: editTitle.trim(), description: editDesc.trim() }
          : prev,
      );
      setEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update playlist");
    }
  };

  const handleDeletePlaylist = async () => {
    try {
      await API.delete(`/playlists/${playlistId}`);
      navigate("/library");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete playlist");
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-36 rounded-full" />
        <div className="skeleton h-36 w-full rounded-2xl" />
        <div className="skeleton h-20 w-full rounded-2xl" />
      </div>
    );
  }

  if (error && !playlist) {
    return (
      <div className="max-w-md mx-auto mt-10 studio-panel p-6 text-center space-y-4">
        <div className="alert-error justify-center">{error}</div>
        <Link to="/library" className="btn-ghost inline-flex">
          ← Back to Library
        </Link>
      </div>
    );
  }

  const cover = getCoverStyle(playlist._id || playlist.title);
  const musics = playlist.musics || [];
  const existingIds = new Set(musics.map((m) => String(m._id)));

  return (
    <div className="space-y-7 animate-fade-up">
      <div>
        <Link
          to="/library"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-zinc-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] px-4 py-1.5 rounded-full transition-all"
        >
          ← Back to Library
        </Link>
      </div>

      {error && <div className="alert-error">{error}</div>}

      <div className="studio-panel p-6 sm:p-8 relative overflow-hidden">
        <div
          className="absolute -top-24 -left-12 w-72 h-72 rounded-full blur-3xl opacity-25 pointer-events-none"
          style={{ background: cover.accent }}
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5 min-w-0">
            <div
              className="cover-sheen w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ background: cover.gradient }}
            >
              <svg
                className="w-10 h-10 text-white"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.999 4.999 0 005 14c-2.209 0-4 1.343-4 3s1.791 3 4 3 4-1.343 4-3V8.82l8-1.6v5.894A4.999 4.999 0 0015 14c-2.209 0-4 1.343-4 3s1.791 3 4 3 4-1.343 4-3V3z" />
              </svg>
            </div>

            <div className="min-w-0">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal-400">
                Playlist
              </span>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white truncate mt-1">
                {playlist.title}
              </h1>
              {playlist.description && (
                <p className="text-xs sm:text-sm text-zinc-300 mt-1">
                  {playlist.description}
                </p>
              )}
              <p className="font-mono text-xs text-zinc-400 mt-1.5">
                By {playlist.owner?.username || "Listener"} • {musics.length}{" "}
                {musics.length === 1 ? "track" : "tracks"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            {musics.length > 0 && (
              <button
                type="button"
                onClick={() => playSong(musics[0], musics)}
                className="btn-signal px-5 py-2 text-xs sm:text-sm"
              >
                Play All
              </button>
            )}
            {isOwner && (
              <>
                <button
                  type="button"
                  onClick={handleOpenAddSongs}
                  className="btn-ghost px-4 py-2 text-xs sm:text-sm"
                >
                  {showAddSongs ? "Done Adding" : "+ Add Tracks"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing((v) => !v)}
                  className="btn-ghost px-4 py-2 text-xs sm:text-sm"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={handleDeletePlaylist}
                  className="btn-danger-pill px-4 py-2 text-xs sm:text-sm"
                >
                  Delete
                </button>
              </>
            )}
          </div>
        </div>

        {editing && isOwner && (
          <form
            onSubmit={handleSaveEdit}
            className="relative z-10 mt-6 pt-5 border-t border-white/[0.08] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-4">
              <label className="studio-label">Title</label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="studio-input py-2"
                required
              />
            </div>
            <div className="sm:col-span-5">
              <label className="studio-label">Description</label>
              <input
                type="text"
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="studio-input py-2"
              />
            </div>
            <div className="sm:col-span-3 flex gap-2">
              <button type="submit" className="btn-signal px-4 py-2 text-xs flex-1">
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="btn-ghost px-3 py-2 text-xs"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Add tracks drawer for owner */}
      {showAddSongs && isOwner && (
        <div className="studio-panel p-5 space-y-3">
          <h2 className="font-display text-base font-bold text-white">
            Add Songs From Catalog
          </h2>
          <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
            {allMusics.map((track) => {
              const alreadyAdded = existingIds.has(String(track._id));
              return (
                <div
                  key={track._id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07]"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {track.title}
                    </p>
                    <p className="text-xs text-zinc-400 truncate">
                      {getArtistName(track.artist)}
                    </p>
                  </div>
                  {alreadyAdded ? (
                    <button
                      type="button"
                      onClick={() => handleRemoveSong(track._id)}
                      className="font-mono text-xs px-3 py-1 rounded-full bg-signal-500/15 text-signal-400 border border-signal-400/35"
                    >
                      ✓ In Playlist
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAddSong(track._id)}
                      className="font-mono text-xs px-3 py-1 rounded-full bg-white/[0.08] hover:bg-signal-500 hover:text-zinc-950 text-white transition-colors"
                    >
                      + Add
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Playlist tracks */}
      <div className="space-y-2.5">
        {musics.length === 0 ? (
          <div className="studio-panel p-10 text-center space-y-3">
            <p className="text-zinc-400 text-sm">
              This playlist has no tracks yet.
            </p>
            {isOwner && (
              <button
                type="button"
                onClick={handleOpenAddSongs}
                className="btn-signal inline-flex"
              >
                + Add Tracks
              </button>
            )}
          </div>
        ) : (
          musics.map((music, idx) => (
            <MusicCard
              key={music._id}
              music={music}
              index={idx}
              queueList={musics}
              onRemoveFromPlaylist={isOwner ? handleRemoveSong : null}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default PlaylistDetail;
