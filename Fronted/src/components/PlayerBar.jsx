import { Link } from "react-router-dom";
import { useMusic } from "../context/MusicContext";
import { getCoverStyle } from "../utils/coverArt";
import { formatTime, getArtistId, getArtistName } from "../utils/format";

const PlayerBar = () => {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    hasNext,
    hasPrevious,
    playSong,
    pauseSong,
    playNext,
    playPrevious,
    seekTo,
    setAudioVolume,
  } = useMusic();

  if (!currentSong) return null;

  const cover = getCoverStyle(currentSong._id || currentSong.title);
  const artistId = getArtistId(currentSong.artist);
  const artistName = getArtistName(currentSong.artist);
  const progressPercent =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;
  const volumePercent = Math.min(100, Math.max(0, volume * 100));

  const handleToggle = () => {
    if (isPlaying) {
      pauseSong();
    } else {
      playSong(currentSong);
    }
  };

  const toggleMute = () => {
    setAudioVolume(volume > 0 ? 0 : 1);
  };

  return (
    <aside
      aria-label="Now playing controls"
      className="fixed bottom-3 sm:bottom-4 inset-x-3 sm:inset-x-6 z-40 pointer-events-none"
    >
      <div className="max-w-5xl mx-auto pointer-events-auto player-dock px-3.5 py-2.5 sm:px-5 sm:py-3 animate-fade-up">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-5">
          {/* Track info */}
          <div className="flex items-center gap-3 min-w-0 sm:w-56 lg:w-64 flex-shrink-0">
            <Link
              to={currentSong._id ? `/track/${currentSong._id}` : "#"}
              className="cover-sheen w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 hover:scale-105 transition-transform"
              style={{ background: cover.gradient }}
            >
              {isPlaying ? (
                <div className="eq-bars" aria-hidden="true">
                  <span className="eq-bar !bg-white" />
                  <span className="eq-bar !bg-white" />
                  <span className="eq-bar !bg-white" />
                </div>
              ) : (
                <svg
                  className="w-5 h-5 text-white/95 relative z-10"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.999 4.999 0 005 14c-2.209 0-4 1.343-4 3s1.791 3 4 3 4-1.343 4-3V8.82l8-1.6v5.894A4.999 4.999 0 0015 14c-2.209 0-4 1.343-4 3s1.791 3 4 3 4-1.343 4-3V3z" />
                </svg>
              )}
            </Link>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                {currentSong._id ? (
                  <Link
                    to={`/track/${currentSong._id}`}
                    className="text-sm font-semibold text-white hover:text-signal-400 transition-colors truncate"
                  >
                    {currentSong.title}
                  </Link>
                ) : (
                  <p className="text-sm font-semibold text-white truncate">
                    {currentSong.title}
                  </p>
                )}
                {isPlaying && (
                  <span className="w-1.5 h-1.5 rounded-full bg-signal-400 animate-pulse flex-shrink-0" />
                )}
              </div>
              {artistId ? (
                <Link
                  to={`/artist/${artistId}`}
                  className="block text-xs text-zinc-400 hover:text-zinc-200 transition-colors truncate"
                >
                  {artistName}
                </Link>
              ) : (
                <p className="text-xs text-zinc-400 truncate">{artistName}</p>
              )}
            </div>

            {/* Mobile quick controls */}
            <div className="sm:hidden flex items-center gap-1.5 flex-shrink-0">
              <button
                type="button"
                onClick={playPrevious}
                disabled={!hasPrevious && currentTime <= 3}
                aria-label="Previous track"
                className="p-1.5 text-zinc-300 disabled:opacity-35"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8.445 14.832A1 1 0 0010 14v-2.798l5.445 3.63A1 1 0 0017 14V6a1 1 0 00-1.555-.832L10 8.798V6a1 1 0 00-1.555-.832l-6 4a1 1 0 000 1.664l6 4z" />
                </svg>
              </button>
              <button
                type="button"
                onClick={handleToggle}
                aria-label={isPlaying ? "Pause current song" : "Play current song"}
                className="w-9 h-9 rounded-full bg-signal-500 text-zinc-950 flex items-center justify-center shadow-glow-signal active:scale-95 transition-transform"
              >
                {isPlaying ? (
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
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
              <button
                type="button"
                onClick={playNext}
                disabled={!hasNext}
                aria-label="Next track"
                className="p-1.5 text-zinc-300 disabled:opacity-35"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M4.555 5.168A1 1 0 003 6v8a1 1 0 001.555.832L10 11.202V14a1 1 0 001.555.832l6-4a1 1 0 000-1.664l-6-4A1 1 0 0010 6v2.798L4.555 5.168z" />
                </svg>
              </button>
            </div>
          </div>

          {/* Center playback + scrub bar */}
          <div className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
            <div className="hidden sm:flex items-center gap-1.5 flex-shrink-0">
              <button
                type="button"
                onClick={playPrevious}
                disabled={!hasPrevious && currentTime <= 3}
                aria-label="Previous track"
                className="p-1.5 rounded-full text-zinc-300 hover:text-white hover:bg-white/[0.08] disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8.445 14.832A1 1 0 0010 14v-2.798l5.445 3.63A1 1 0 0017 14V6a1 1 0 00-1.555-.832L10 8.798V6a1 1 0 00-1.555-.832l-6 4a1 1 0 000 1.664l6 4z" />
                </svg>
              </button>

              <button
                type="button"
                onClick={handleToggle}
                aria-label={isPlaying ? "Pause current song" : "Play current song"}
                className="w-10 h-10 rounded-full bg-signal-500 hover:bg-signal-400 text-zinc-950 flex items-center justify-center shadow-glow-signal hover:scale-105 active:scale-95 transition-all"
              >
                {isPlaying ? (
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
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

              <button
                type="button"
                onClick={playNext}
                disabled={!hasNext}
                aria-label="Next track"
                className="p-1.5 rounded-full text-zinc-300 hover:text-white hover:bg-white/[0.08] disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M4.555 5.168A1 1 0 003 6v8a1 1 0 001.555.832L10 11.202V14a1 1 0 001.555.832l6-4a1 1 0 000-1.664l-6-4A1 1 0 0010 6v2.798L4.555 5.168z" />
                </svg>
              </button>
            </div>

            <span className="font-mono text-[11px] text-zinc-400 tabular-nums w-9 flex-shrink-0">
              {formatTime(currentTime)}
            </span>

            <input
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={(e) => seekTo(parseFloat(e.target.value))}
              aria-label="Global seek position"
              className="flex-1"
              style={{
                background: `linear-gradient(to right, #1ed760 0%, #1ed760 ${progressPercent}%, rgba(255, 255, 255, 0.16) ${progressPercent}%, rgba(255, 255, 255, 0.16) 100%)`,
              }}
            />

            <span className="font-mono text-[11px] text-zinc-400 tabular-nums w-9 text-right flex-shrink-0">
              {formatTime(duration)}
            </span>
          </div>

          {/* Right volume */}
          <div className="hidden md:flex items-center gap-2 w-28 flex-shrink-0">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={volume === 0 ? "Unmute" : "Mute"}
              className="text-zinc-400 hover:text-white transition-colors"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                {volume === 0 ? (
                  <path
                    fillRule="evenodd"
                    d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM12.293 7.293a1 1 0 011.414 0L15 8.586l1.293-1.293a1 1 0 111.414 1.414L16.414 10l1.293 1.293a1 1 0 01-1.414 1.414L15 11.414l-1.293 1.293a1 1 0 01-1.414-1.414L13.586 10l-1.293-1.293a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                ) : (
                  <path
                    fillRule="evenodd"
                    d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z"
                    clipRule="evenodd"
                  />
                )}
              </svg>
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(e) => setAudioVolume(parseFloat(e.target.value))}
              aria-label="Global volume"
              className="w-20"
              style={{
                background: `linear-gradient(to right, #1ed760 0%, #1ed760 ${volumePercent}%, rgba(255, 255, 255, 0.16) ${volumePercent}%, rgba(255, 255, 255, 0.16) 100%)`,
              }}
            />
          </div>
        </div>
      </div>
    </aside>
  );
};

export default PlayerBar;
