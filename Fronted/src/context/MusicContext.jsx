import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

const MusicContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useMusic = () => useContext(MusicContext);

export const MusicProvider = ({ children }) => {
  const [currentSong, setCurrentSong] = useState(null);
  const [queue, setQueue] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(1);

  const audioRef = useRef(null);
  const pendingSeekRef = useRef(null);
  const shouldAutoPlayRef = useRef(false);
  const queueRef = useRef([]);
  const currentSongRef = useRef(null);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  useEffect(() => {
    currentSongRef.current = currentSong;
  }, [currentSong]);

  const startTrack = useCallback((song, nextQueue = null, seekSeconds = null) => {
    if (!song) return;
    if (Array.isArray(nextQueue) && nextQueue.length > 0) {
      setQueue(nextQueue);
    }
    pendingSeekRef.current =
      typeof seekSeconds === "number" && seekSeconds >= 0 ? seekSeconds : null;
    shouldAutoPlayRef.current = true;
    setIsAudioLoading(true);
    setCurrentTime(seekSeconds || 0);
    setDuration(0);
    setCurrentSong(song);
  }, []);

  const playSong = useCallback(
    async (song, nextQueue = null) => {
      if (!song) return;
      if (Array.isArray(nextQueue) && nextQueue.length > 0) {
        setQueue(nextQueue);
      }

      if (currentSongRef.current?.url === song.url) {
        const audio = audioRef.current;
        if (!audio) return;
        if (!audio.paused) {
          audio.pause();
          setIsPlaying(false);
        } else {
          try {
            await audio.play();
            setIsPlaying(true);
          } catch (error) {
            console.log("Playback error:", error);
          }
        }
        return;
      }

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      startTrack(song, nextQueue, null);
    },
    [startTrack],
  );

  const seekAndPlay = useCallback(
    async (song, seconds, nextQueue = null) => {
      if (!song) return;
      const safeTime = Math.max(0, Number(seconds) || 0);

      if (currentSongRef.current?.url === song.url && audioRef.current) {
        audioRef.current.currentTime = safeTime;
        setCurrentTime(safeTime);
        try {
          await audioRef.current.play();
          setIsPlaying(true);
        } catch (error) {
          console.log("Seek play error:", error);
        }
        return;
      }

      if (audioRef.current) {
        audioRef.current.pause();
      }
      startTrack(song, nextQueue, safeTime);
    },
    [startTrack],
  );

  const pauseSong = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }, []);

  const clearPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    pendingSeekRef.current = null;
    shouldAutoPlayRef.current = false;
    setIsPlaying(false);
    setIsAudioLoading(false);
    setCurrentSong(null);
    setQueue([]);
    setCurrentTime(0);
    setDuration(0);
  }, []);

  const seekTo = useCallback((seconds) => {
    const safeTime = Math.max(0, Number(seconds) || 0);
    if (audioRef.current) {
      audioRef.current.currentTime = safeTime;
    }
    setCurrentTime(safeTime);
  }, []);

  const setAudioVolume = useCallback((val) => {
    const clamped = Math.min(1, Math.max(0, Number(val) || 0));
    if (audioRef.current) {
      audioRef.current.volume = clamped;
    }
    setVolumeState(clamped);
  }, []);

  const currentIndex = queue.findIndex(
    (item) =>
      (item._id && currentSong?._id && item._id === currentSong._id) ||
      item.url === currentSong?.url,
  );

  const hasNext = currentIndex >= 0 && currentIndex < queue.length - 1;
  const hasPrevious = currentIndex > 0;

  const playNext = useCallback(() => {
    const list = queueRef.current;
    const active = currentSongRef.current;
    const idx = list.findIndex(
      (item) =>
        (item._id && active?._id && item._id === active._id) ||
        item.url === active?.url,
    );
    if (idx >= 0 && idx < list.length - 1) {
      startTrack(list[idx + 1], null, null);
      return true;
    }
    return false;
  }, [startTrack]);

  const playPrevious = useCallback(() => {
    if (audioRef.current && audioRef.current.currentTime > 3) {
      seekTo(0);
      return true;
    }
    const list = queueRef.current;
    const active = currentSongRef.current;
    const idx = list.findIndex(
      (item) =>
        (item._id && active?._id && item._id === active._id) ||
        item.url === active?.url,
    );
    if (idx > 0) {
      startTrack(list[idx - 1], null, null);
      return true;
    }
    return false;
  }, [seekTo, startTrack]);

  // Trigger audio load & playback when currentSong changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong?.url) return;

    if (shouldAutoPlayRef.current) {
      shouldAutoPlayRef.current = false;
      audio.load();
      audio.play().catch((error) => {
        console.log("Playback error:", error);
        setIsPlaying(false);
        setIsAudioLoading(false);
      });
    }
  }, [currentSong?.url]);

  // Bind global audio element events once
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const handleLoadedMetadata = () => {
      setDuration(audio.duration || 0);
      if (pendingSeekRef.current !== null) {
        const target = Math.min(
          pendingSeekRef.current,
          audio.duration || pendingSeekRef.current,
        );
        audio.currentTime = target;
        setCurrentTime(target);
        pendingSeekRef.current = null;
      }
      setIsAudioLoading(false);
    };
    const handleCanPlay = () => setIsAudioLoading(false);
    const handlePlay = () => {
      setIsPlaying(true);
      setIsAudioLoading(false);
    };
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => {
      const advanced = playNext();
      if (!advanced) {
        setIsPlaying(false);
        setCurrentTime(0);
      }
    };
    const handleError = (e) => {
      console.log("Audio error:", e);
      setIsAudioLoading(false);
      setIsPlaying(false);
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("error", handleError);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("error", handleError);
    };
  }, [playNext]);

  const value = {
    currentSong,
    queue,
    isPlaying,
    isAudioLoading,
    currentTime,
    duration,
    volume,
    hasNext,
    hasPrevious,
    audioRef,
    playSong,
    seekAndPlay,
    pauseSong,
    clearPlayback,
    seekTo,
    setAudioVolume,
    playNext,
    playPrevious,
    setIsPlaying,
  };

  return (
    <MusicContext.Provider value={value}>{children}</MusicContext.Provider>
  );
};
