import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import MusicCard from "../components/MusicCard";
import { useAuth } from "../context/AuthContext";
import { useMusic } from "../context/MusicContext";

const WAVE_HEIGHTS = [38, 72, 54, 92, 65, 86, 44, 78, 52, 68, 34];

const Home = () => {
  const { isAuthenticated, isArtist } = useAuth();
  const { playSong } = useMusic();
  const [musics, setMusics] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      setLoading(true);
      try {
        const musicsRes = await API.get("/music");
        if (active) {
          setMusics(musicsRes.data.musics || []);
        }
      } catch (error) {
        console.error("Error fetching music:", error);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchData();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredMusics = useMemo(() => {
    if (!normalizedQuery) return musics;
    return musics.filter(
      (m) =>
        m.title?.toLowerCase().includes(normalizedQuery) ||
        m.artist?.username?.toLowerCase().includes(normalizedQuery),
    );
  }, [musics, normalizedQuery]);

  return (
    <div className="space-y-10 animate-fade-up">
      {/* Hero Banner */}
      {!isAuthenticated ? (
        <section className="py-2 sm:py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-signal-500/10 border border-signal-400/25 text-signal-400 text-xs font-semibold tracking-wide">
                <span className="w-2 h-2 rounded-full bg-signal-400 animate-pulse" />
                Open Artist Music Streaming
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.05]">
                Listen Free on{" "}
                <span className="bg-gradient-to-r from-signal-400 via-emerald-300 to-cyan-300 bg-clip-text text-transparent">
                  MusicApp
                </span>
              </h1>

              <p className="text-zinc-400 text-base sm:text-lg max-w-xl leading-relaxed">
                Stream tracks uploaded by independent artists right now—or sign
                in to like songs, build playlists, follow creators, and drop
                timestamped comments.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link to="/register" className="btn-signal px-7 py-3 text-sm">
                  Create Free Account
                </Link>
                <Link to="/login" className="btn-ghost px-7 py-3 text-sm">
                  Login
                </Link>
                <Link to="/artists" className="btn-ghost px-5 py-3 text-sm">
                  Explore Artists
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="studio-panel p-6 sm:p-7 relative overflow-hidden">
                <div
                  className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-3xl opacity-30 pointer-events-none"
                  style={{ background: "#1ed760" }}
                />

                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-400">
                    Open Catalog
                  </span>
                  <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-white/[0.06] text-signal-400 border border-white/[0.08]">
                    {musics.length} TRACKS
                  </span>
                </div>

                <div className="relative flex items-center justify-center py-4">
                  <div className="vinyl-disc w-40 h-40 sm:w-44 sm:h-44 animate-spin-slow flex items-center justify-center">
                    <div
                      className="w-14 h-14 rounded-full border-2 border-white/20 shadow-lg flex items-center justify-center"
                      style={{
                        background:
                          "linear-gradient(135deg, #1ed760 0%, #0d9488 100%)",
                      }}
                    >
                      <span className="w-3 h-3 rounded-full bg-obsidian-950 border border-white/30" />
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-white/[0.07] flex items-end justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Press Play Below
                    </p>
                    <p className="text-xs text-zinc-400">
                      Everyone can stream without logging in
                    </p>
                  </div>
                  <div className="flex items-end gap-1 h-7" aria-hidden="true">
                    {WAVE_HEIGHTS.map((h, i) => (
                      <span
                        key={i}
                        className="hero-wave-bar"
                        style={{
                          height: `${h}%`,
                          animationDelay: `${i * 0.1}s`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <div className="studio-panel p-6 sm:p-7 relative overflow-hidden bg-gradient-to-r from-signal-500/[0.08] via-obsidian-900/90 to-rose-500/[0.06]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal-400 mb-1.5">
                Music Library
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Listen &amp; Discover
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                {musics.length} {musics.length === 1 ? "track" : "tracks"}{" "}
                available to stream
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {musics.length > 0 && (
                <button
                  type="button"
                  onClick={() => playSong(musics[0], musics)}
                  className="btn-signal px-4 py-2 text-xs sm:text-sm"
                >
                  Play All
                </button>
              )}
              <Link
                to="/following"
                className="btn-ghost px-4 py-2 text-xs sm:text-sm"
              >
                Following Feed
              </Link>
              <Link
                to="/library"
                className="btn-ghost px-4 py-2 text-xs sm:text-sm"
              >
                Liked &amp; Playlists
              </Link>
              {isArtist && (
                <Link
                  to="/upload-music"
                  className="btn-accent px-4 py-2 text-xs sm:text-sm"
                >
                  Upload Music
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative max-w-md">
        <svg
          className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z"
          />
        </svg>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search tracks or artists..."
          aria-label="Search music catalog"
          className="studio-input pl-11 py-2.5 rounded-full"
        />
      </div>

      {loading ? (
        <section>
          <div className="skeleton h-7 w-40 mb-4" />
          <div className="space-y-3">
            <div className="skeleton h-20 w-full rounded-2xl" />
            <div className="skeleton h-20 w-full rounded-2xl" />
            <div className="skeleton h-20 w-full rounded-2xl" />
          </div>
        </section>
      ) : (
        <section>
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
              Latest Music
            </h2>
            <span className="font-mono text-xs px-2.5 py-1 rounded-full bg-white/[0.05] text-zinc-300 border border-white/[0.08]">
              {filteredMusics.length}{" "}
              {filteredMusics.length === 1 ? "track" : "tracks"}
            </span>
          </div>

          <div className="space-y-2.5">
            {filteredMusics.length === 0 ? (
              <div className="studio-panel p-8 text-center">
                <p className="text-zinc-400 text-sm">
                  {normalizedQuery
                    ? "No tracks match your search."
                    : "No music uploaded yet."}
                </p>
              </div>
            ) : (
              filteredMusics.map((music, idx) => (
                <MusicCard
                  key={music._id}
                  music={music}
                  index={idx}
                  queueList={filteredMusics}
                />
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
};

export default Home;
