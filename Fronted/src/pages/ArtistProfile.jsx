import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useMusic } from "../context/MusicContext";
import { getCoverStyle } from "../utils/coverArt";
import MusicCard from "../components/MusicCard";

const ArtistProfile = () => {
  const { artistId } = useParams();
  const { user, isAuthenticated } = useAuth();
  const { playSong } = useMusic();
  const navigate = useNavigate();

  const [artist, setArtist] = useState(null);
  const [musics, setMusics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await API.get(`/follows/artist/${artistId}`);
        if (active) {
          setArtist(res.data.artist);
          setMusics(res.data.musics || []);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Failed to load artist");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProfile();
    return () => {
      active = false;
    };
  }, [artistId]);

  const handleToggleFollow = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    try {
      const res = await API.post(`/follows/${artistId}/toggle`);
      setArtist((prev) =>
        prev
          ? {
              ...prev,
              isFollowing: res.data.following,
              followersCount: res.data.followersCount,
            }
          : prev,
      );
    } catch (err) {
      console.error("Follow toggle error:", err);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-40 w-full rounded-2xl" />
        <div className="skeleton h-20 w-full rounded-2xl" />
        <div className="skeleton h-20 w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !artist) {
    return (
      <div className="max-w-md mx-auto mt-10 studio-panel p-6 text-center space-y-4">
        <div className="alert-error justify-center">
          {error || "Artist not found"}
        </div>
        <Link to="/artists" className="btn-ghost inline-flex">
          ← Browse Artists
        </Link>
      </div>
    );
  }

  const cover = getCoverStyle(artist._id || artist.username);
  const isSelf = user?.id && String(user.id) === String(artist._id);

  return (
    <div className="space-y-8 animate-fade-up">
      <div>
        <Link
          to="/artists"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-zinc-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] px-4 py-1.5 rounded-full transition-all"
        >
          ← All Artists
        </Link>
      </div>

      <div className="studio-panel p-6 sm:p-8 relative overflow-hidden">
        <div
          className="absolute -top-24 -left-12 w-72 h-72 rounded-full blur-3xl opacity-25 pointer-events-none"
          style={{ background: cover.accent }}
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div
              className="cover-sheen w-20 h-20 sm:w-24 sm:h-24 rounded-2xl flex items-center justify-center text-white text-3xl font-extrabold uppercase flex-shrink-0"
              style={{ background: cover.gradient }}
            >
              {artist.username?.charAt(0) || "A"}
            </div>
            <div className="min-w-0">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal-400">
                Artist Profile
              </span>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white truncate mt-1">
                {artist.username}
              </h1>
              <p className="font-mono text-xs text-zinc-300 mt-1.5">
                {artist.followersCount}{" "}
                {artist.followersCount === 1 ? "follower" : "followers"} •{" "}
                {musics.length} {musics.length === 1 ? "track" : "tracks"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {musics.length > 0 && (
              <button
                type="button"
                onClick={() => playSong(musics[0], musics)}
                className="btn-signal px-5 py-2.5 text-xs sm:text-sm"
              >
                Play All
              </button>
            )}
            {!isSelf && (
              <button
                type="button"
                onClick={handleToggleFollow}
                className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-all ${
                  artist.isFollowing
                    ? "bg-signal-500/15 border-signal-400/45 text-signal-400"
                    : "btn-ghost"
                }`}
              >
                {artist.isFollowing ? "Following" : "+ Follow Artist"}
              </button>
            )}
          </div>
        </div>
      </div>

      <section>
        <h2 className="font-display text-xl font-bold text-white mb-4">
          Tracks
        </h2>
        <div className="space-y-2.5">
          {musics.length === 0 ? (
            <div className="studio-panel p-8 text-center">
              <p className="text-zinc-400 text-sm">
                This artist hasn't uploaded any tracks yet.
              </p>
            </div>
          ) : (
            musics.map((music, idx) => (
              <MusicCard
                key={music._id}
                music={music}
                index={idx}
                queueList={musics}
              />
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default ArtistProfile;
