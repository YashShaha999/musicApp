import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import { useMusic } from "../context/MusicContext";
import { getCoverStyle } from "../utils/coverArt";
import MusicCard from "../components/MusicCard";

const Following = () => {
  const { playSong } = useMusic();
  const [artists, setArtists] = useState([]);
  const [musics, setMusics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadFeed = async () => {
      try {
        const res = await API.get("/follows/feed");
        if (active) {
          setArtists(res.data.artists || []);
          setMusics(res.data.musics || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Failed to load following feed",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadFeed();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-10 w-48" />
        <div className="skeleton h-24 w-full rounded-2xl" />
        <div className="skeleton h-20 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal-400 mb-1">
            Following Feed
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Latest From Followed Artists
          </h1>
        </div>
        <div className="flex items-center gap-2.5">
          {musics.length > 0 && (
            <button
              type="button"
              onClick={() => playSong(musics[0], musics)}
              className="btn-signal px-4 py-2 text-xs sm:text-sm"
            >
              Play Feed
            </button>
          )}
          <Link to="/artists" className="btn-ghost px-4 py-2 text-xs sm:text-sm">
            Discover Artists
          </Link>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {artists.length === 0 ? (
        <div className="studio-panel p-10 text-center space-y-4">
          <h2 className="font-display text-xl font-bold text-white">
            You aren't following any artists yet
          </h2>
          <p className="text-sm text-zinc-400 max-w-md mx-auto">
            Follow your favorite artists to get their latest track drops in one
            feed.
          </p>
          <Link to="/artists" className="btn-signal inline-flex">
            Browse Artists
          </Link>
        </div>
      ) : (
        <>
          <section>
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-zinc-400 mb-3">
              Following ({artists.length})
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {artists.map((artist) => {
                const cover = getCoverStyle(artist._id || artist.username);
                return (
                  <Link
                    key={artist._id}
                    to={`/artist/${artist._id}`}
                    className="inline-flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] transition-all"
                  >
                    <span
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold uppercase"
                      style={{ background: cover.gradient }}
                    >
                      {artist.username?.charAt(0) || "A"}
                    </span>
                    <span className="text-sm font-medium text-white">
                      {artist.username}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-white mb-4">
              Recent Tracks
            </h2>
            <div className="space-y-2.5">
              {musics.length === 0 ? (
                <div className="studio-panel p-8 text-center">
                  <p className="text-zinc-400 text-sm">
                    Followed artists haven't uploaded any tracks yet.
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
        </>
      )}
    </div>
  );
};

export default Following;
