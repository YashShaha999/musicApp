import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useMusic } from "../context/MusicContext";

const Dashboard = () => {
  const { user, isArtist, deleteAccount } = useAuth();
  const { clearPlayback } = useMusic();
  const navigate = useNavigate();

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const handleDeleteAccount = async () => {
    setDeleteError("");
    setDeleting(true);
    const result = await deleteAccount();
    if (result.success) {
      clearPlayback();
      navigate("/");
    } else {
      setDeleteError(result.error || "Failed to delete account");
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal-400 mb-1">
          Account
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Dashboard
        </h1>
      </div>

      <div className="studio-panel p-6 sm:p-7 relative overflow-hidden">
        <div
          className="absolute -top-20 -right-20 w-56 h-56 rounded-full blur-3xl opacity-20 pointer-events-none"
          style={{ background: "#1ed760" }}
        />

        <div className="relative z-10 flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-signal-400 to-emerald-600 flex items-center justify-center text-zinc-950 text-xl font-extrabold uppercase shadow-glow-signal flex-shrink-0">
            {user?.username?.charAt(0) || "U"}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="font-display text-lg sm:text-2xl font-bold text-white truncate">
                Welcome, {user?.username}!
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-signal-500/15 text-signal-400 border border-signal-400/30">
                {user?.role}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 mt-0.5">
              Profile &amp; studio workspace
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="bg-white/[0.04] border border-white/[0.07] rounded-xl p-4">
            <p className="studio-label mb-1">Role</p>
            <p className="text-white font-semibold text-sm capitalize">
              {user?.role}
            </p>
          </div>
          <div className="bg-white/[0.04] border border-white/[0.07] rounded-xl p-4">
            <p className="studio-label mb-1">Email</p>
            <p className="text-white font-semibold text-sm truncate">
              {user?.email || "Not provided"}
            </p>
          </div>
        </div>
      </div>

      {isArtist && (
        <Link
          to="/upload-music"
          className="group studio-card-hover p-6 flex items-center gap-4 hover:border-signal-400/45"
        >
          <div className="w-12 h-12 rounded-xl bg-signal-500 text-zinc-950 flex items-center justify-center shadow-glow-signal group-hover:scale-105 transition-transform flex-shrink-0">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.999 4.999 0 005 14c-2.209 0-4 1.343-4 3s1.791 3 4 3 4-1.343 4-3V8.82l8-1.6v5.894A4.999 4.999 0 0015 14c-2.209 0-4 1.343-4 3s1.791 3 4 3 4-1.343 4-3V3z" />
            </svg>
          </div>
          <div>
            <h3 className="text-white font-semibold text-base group-hover:text-signal-400 transition-colors">
              Upload Music
            </h3>
            <p className="text-zinc-400 text-xs sm:text-sm">
              Share your music with everyone
            </p>
          </div>
        </Link>
      )}

      {/* Danger Zone */}
      <div className="studio-panel p-6 border-rose-500/25 bg-rose-950/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-display text-base sm:text-lg font-bold text-rose-300">
              Delete Account
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-xl">
              {isArtist
                ? "Permanently deletes your artist profile, all your uploaded music, and removes all likes, comments, follower links, and playlist entries associated with your tracks."
                : "Permanently deletes your account, liked songs, custom playlists, following list, and comments."}
            </p>
          </div>

          {!confirmDelete && (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="btn-danger-pill px-5 py-2 text-xs sm:text-sm flex-shrink-0 self-start sm:self-center"
            >
              Delete Account
            </button>
          )}
        </div>

        {deleteError && <div className="alert-error mt-4">{deleteError}</div>}

        {confirmDelete && (
          <div className="mt-4 pt-4 border-t border-rose-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm font-medium text-rose-200">
              Are you sure? This action cannot be undone.
            </p>
            <div className="flex items-center gap-2.5 flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(false);
                  setDeleteError("");
                }}
                disabled={deleting}
                className="btn-ghost px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="inline-flex items-center justify-center px-5 py-2 rounded-full text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition-colors disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Yes, Delete Everything"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
