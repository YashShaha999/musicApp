import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, isAuthenticated, isArtist, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    const result = await logout();
    if (result.success) {
      navigate("/");
    }
  };

  const navLinkClass = ({ isActive }) =>
    `px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-200 ${
      isActive
        ? "bg-white text-zinc-950 font-semibold shadow-sm"
        : "text-zinc-300 hover:text-white hover:bg-white/[0.08]"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-obsidian-950/85 backdrop-blur-2xl border-b border-white/[0.07]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 gap-3">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2.5 group">
              <span className="relative w-9 h-9 rounded-full bg-signal-500 flex items-center justify-center shadow-glow-signal group-hover:scale-105 transition-transform duration-200">
                <span className="w-2.5 h-2.5 rounded-full bg-obsidian-950" />
                <span className="absolute inset-1 rounded-full border border-obsidian-950/30" />
              </span>
              <span className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white">
                Music<span className="text-signal-400">App</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              <NavLink to="/" end className={navLinkClass}>
                Discover
              </NavLink>
              <NavLink to="/artists" className={navLinkClass}>
                Artists
              </NavLink>
              {isAuthenticated && (
                <>
                  <NavLink to="/following" className={navLinkClass}>
                    Following
                  </NavLink>
                  <NavLink to="/library" className={navLinkClass}>
                    Library
                  </NavLink>
                  {isArtist && (
                    <NavLink to="/upload-music" className={navLinkClass}>
                      Upload
                    </NavLink>
                  )}
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="hidden sm:inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.09] hover:border-white/[0.2] hover:bg-white/[0.09] transition-all text-xs font-medium text-zinc-200"
                >
                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-signal-400 to-emerald-600 text-zinc-950 text-[11px] font-extrabold flex items-center justify-center uppercase">
                    {user?.username?.charAt(0) || "U"}
                  </span>
                  <span className="max-w-[110px] truncate">
                    {user?.username}
                  </span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="btn-danger-pill text-xs sm:text-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className={navLinkClass}>
                  Login
                </NavLink>
                <Link
                  to="/register"
                  className="btn-signal px-4 py-1.5 sm:px-5 sm:py-2 text-xs sm:text-sm"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile Secondary Nav */}
        <nav className="md:hidden flex items-center gap-1.5 pb-2.5 overflow-x-auto">
          <NavLink to="/" end className={navLinkClass}>
            Discover
          </NavLink>
          <NavLink to="/artists" className={navLinkClass}>
            Artists
          </NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/following" className={navLinkClass}>
                Following
              </NavLink>
              <NavLink to="/library" className={navLinkClass}>
                Library
              </NavLink>
              {isArtist && (
                <NavLink to="/upload-music" className={navLinkClass}>
                  Upload
                </NavLink>
              )}
              <NavLink to="/dashboard" className={navLinkClass}>
                Profile
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
