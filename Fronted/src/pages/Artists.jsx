import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { getCoverStyle } from "../utils/coverArt";

const Artists = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadArtists = async () => {
      try {
        const res = await API.get("/follows/artists");
        if (active) {
          setArtists(res.data.artists || []);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load artists");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadArtists();
    return () => {
      active = false;
    };
  }, []);

  const handleToggleFollow = async (artistId) => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    try {
      const res = await API.post(`/follows/${artistId}/toggle`);
      setArtists((prev) =>
        prev.map((a) =>
          a._id === artistId
            ? {
                ...a,
                isFollowing: res.data.following,
                followersCount: res.data.followersCount,
              }
            : a,
        ),
      );
    } catch (err) {
      console.error("Failed to toggle follow:", err);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-10 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <div className="skeleton h-44 rounded-2xl" />
          <div className="skeleton h-44 rounded-2xl" />
          <div className="skeleton h-44 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal-400 mb-1">
            Creators
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Discover Artists
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Follow artists to see new track drops in your Following feed
          </p>
        </div>
        <span className="font-mono text-xs px-3 py-1 rounded-full bg-white/[0.05] text-zinc-300 border border-white/[0.08] self-start">
          {artists.length} {artists.length === 1 ? "artist" : "artists"}
        </span>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {artists.length === 0 ? (
        <div className="studio-panel p-10 text-center">
          <p className="text-zinc-400 text-sm">No artists registered yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {artists.map((artist) => {
            const cover = getCoverStyle(artist._id || artist.username);
            const isSelf = user?.id && String(user.id) === String(artist._id);

            return (
              <div
                key={artist._id}
                className="studio-card-hover p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <Link
                    to={`/artist/${artist._id}`}
                    className="cover-sheen w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-extrabold uppercase flex-shrink-0"
                    style={{ background: cover.gradient }}
                  >
                    {artist.username?.charAt(0) || "A"}
                  </Link>
                  <div className="min-w-0">
                    <Link
                      to={`/artist/${artist._id}`}
                      className="font-display text-base sm:text-lg font-bold text-white hover:text-signal-400 transition-colors truncate block"
                    >
                      {artist.username}
                    </Link>
                    <p className="font-mono text-xs text-zinc-400 mt-0.5">
                      {artist.followersCount}{" "}
                      {artist.followersCount === 1 ? "follower" : "followers"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/[0.07]">
                  <span className="font-mono text-[11px] text-zinc-400">
                    {artist.tracksCount}{" "}
                    {artist.tracksCount === 1 ? "track" : "tracks"}
                  </span>

                  {!isSelf && (
                    <button
                      type="button"
                      onClick={() => handleToggleFollow(artist._id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                        artist.isFollowing
                          ? "bg-signal-500/15 border-signal-400/45 text-signal-400"
                          : "bg-signal-500 border-transparent text-zinc-950 hover:bg-signal-400"
                      }`}
                    >
                      {artist.isFollowing ? "Following" : "Follow"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Artists;
