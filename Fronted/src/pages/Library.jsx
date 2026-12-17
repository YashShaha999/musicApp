import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import { useMusic } from "../context/MusicContext";
import { getCoverStyle } from "../utils/coverArt";
import MusicCard from "../components/MusicCard";

const Library = () => {
  const { playSong } = useMusic();
  const [activeTab, setActiveTab] = useState("songs");
  const [likedMusics, setLikedMusics] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    let active = true;
    const loadLibrary = async () => {
      try {
        const [likesRes, playlistsRes] = await Promise.all([
          API.get("/likes/me"),
          API.get("/playlists/me"),
        ]);
        if (active) {
          setLikedMusics(likesRes.data.musics || []);
          setPlaylists(playlistsRes.data.playlists || []);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load your library");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadLibrary();
    return () => {
      active = false;
    };
  }, []);

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreating(true);
    setError("");

    try {
      const res = await API.post("/playlists", {
        title: newTitle.trim(),
        description: newDesc.trim(),
      });
      setPlaylists((prev) => [res.data.playlist, ...prev]);
      setNewTitle("");
      setNewDesc("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create playlist");
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-10 w-52" />
        <div className="skeleton h-12 w-72 rounded-full" />
        <div className="skeleton h-20 w-full rounded-2xl" />
        <div className="skeleton h-20 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-7 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal-400 mb-1">
            Your Collection
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Liked &amp; Playlists
          </h1>
        </div>

        {activeTab === "songs" && likedMusics.length > 0 && (
          <button
            type="button"
            onClick={() => playSong(likedMusics[0], likedMusics)}
            className="btn-signal px-5 py-2 text-xs sm:text-sm self-start sm:self-auto"
          >
            Play Liked Songs
          </button>
        )}
      </div>

      {error && <div className="alert-error">{error}</div>}

      {/* Tabs */}
      <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
        {[
          { id: "songs", label: "Liked Songs", count: likedMusics.length },
          { id: "playlists", label: "Playlists", count: playlists.length },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                isActive
                  ? "bg-white text-zinc-950 shadow-sm"
                  : "text-zinc-300 hover:text-white hover:bg-white/[0.06]"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`font-mono text-[11px] px-1.5 py-0.5 rounded-full ${
                  isActive
                    ? "bg-zinc-950/15 text-zinc-900"
                    : "bg-white/[0.07] text-zinc-400"
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Liked Songs */}
      {activeTab === "songs" && (
        <div className="space-y-2.5">
          {likedMusics.length === 0 ? (
            <div className="studio-panel p-10 text-center space-y-3">
              <p className="text-zinc-300 font-semibold">
                No liked songs yet
              </p>
              <p className="text-zinc-400 text-sm">
                Tap the heart icon on any track to save it here.
              </p>
              <Link to="/" className="btn-signal inline-flex">
                Explore Music
              </Link>
            </div>
          ) : (
            likedMusics.map((music, idx) => (
              <MusicCard
                key={music._id}
                music={music}
                index={idx}
                queueList={likedMusics}
                onLikeChange={(id, liked) => {
                  if (!liked) {
                    setLikedMusics((prev) => prev.filter((m) => m._id !== id));
                  }
                }}
              />
            ))
          )}
        </div>
      )}

      {/* Playlists */}
      {activeTab === "playlists" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreatePlaylist}
            className="studio-panel p-5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-4">
              <label className="studio-label">New Playlist</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Late Night Vibes"
                className="studio-input py-2.5"
                required
              />
            </div>
            <div className="sm:col-span-5">
              <label className="studio-label">Description (optional)</label>
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Favorite indie & electronic finds"
                className="studio-input py-2.5"
              />
            </div>
            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={creating || !newTitle.trim()}
                className="btn-signal w-full py-2.5"
              >
                {creating ? "Creating..." : "+ Create Playlist"}
              </button>
            </div>
          </form>

          {playlists.length === 0 ? (
            <div className="studio-panel p-10 text-center">
              <p className="text-zinc-400 text-sm">
                You haven't created any playlists yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {playlists.map((playlist) => {
                const cover = getCoverStyle(playlist._id || playlist.title);
                const count = playlist.musics?.length || 0;

                return (
                  <Link
                    key={playlist._id}
                    to={`/playlist/${playlist._id}`}
                    className="group studio-card-hover p-5 flex flex-col gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className="cover-sheen w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform"
                        style={{ background: cover.gradient }}
                      >
                        <svg
                          className="w-7 h-7 text-white"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.999 4.999 0 005 14c-2.209 0-4 1.343-4 3s1.791 3 4 3 4-1.343 4-3V8.82l8-1.6v5.894A4.999 4.999 0 0015 14c-2.209 0-4 1.343-4 3s1.791 3 4 3 4-1.343 4-3V3z" />
                        </svg>
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-bold text-white group-hover:text-signal-400 transition-colors truncate">
                          {playlist.title}
                        </h3>
                        <p className="font-mono text-xs text-zinc-400 mt-0.5">
                          {count} {count === 1 ? "track" : "tracks"}
                        </p>
                      </div>
                    </div>

                    {playlist.description && (
                      <p className="text-xs text-zinc-400 line-clamp-2">
                        {playlist.description}
                      </p>
                    )}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Library;
