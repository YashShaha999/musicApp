import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import PlayerBar from "./PlayerBar";
import { useMusic } from "../context/MusicContext";

const Layout = () => {
  const { audioRef, currentSong } = useMusic();

  return (
    <div className="min-h-screen flex flex-col relative overflow-x-hidden">
      <Navbar />
      <main
        className={`flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ${
          currentSong ? "pb-36 sm:pb-28" : "pb-16"
        }`}
      >
        <Outlet />
      </main>
      <PlayerBar />
      {/* Hidden global audio element */}
      <audio ref={audioRef} src={currentSong?.url} className="hidden" />
    </div>
  );
};

export default Layout;
