import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const [userData, setUserData] = useState({
    username: "",
    email: "",
    password: "",
    role: "user",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setUserData({
      ...userData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await register({
      ...userData,
      username: userData.username.trim(),
      email: userData.email.trim(),
    });

    if (result.success) {
      navigate("/");
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="max-w-md mx-auto mt-6 sm:mt-10 animate-fade-up">
      <div className="studio-panel p-7 sm:p-9 relative overflow-hidden">
        <div className="h-0.5 w-24 mx-auto rounded-full bg-gradient-to-r from-transparent via-signal-500 to-transparent mb-7" />

        <div className="text-center mb-7">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Register
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1.5">
            Create your account to stream or publish
          </p>
        </div>

        {error && <div className="alert-error mb-5">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="studio-label">Username</label>
            <input
              type="text"
              name="username"
              value={userData.username}
              onChange={handleChange}
              placeholder="Choose a username"
              autoComplete="username"
              className="studio-input"
              required
            />
          </div>

          <div>
            <label className="studio-label">Email</label>
            <input
              type="email"
              name="email"
              value={userData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              className="studio-input"
              required
            />
          </div>

          <div>
            <label className="studio-label">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={userData.password}
                onChange={handleChange}
                placeholder="Create a password"
                autoComplete="new-password"
                className="studio-input pr-16"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-zinc-400 hover:text-white px-2 py-1"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div>
            <label className="studio-label">Role</label>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { value: "user", label: "User", hint: "Stream music" },
                { value: "artist", label: "Artist", hint: "Upload & publish" },
              ].map((option) => {
                const active = userData.role === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() =>
                      setUserData({ ...userData, role: option.value })
                    }
                    className={`text-left px-3.5 py-2.5 rounded-xl border transition-all duration-200 ${
                      active
                        ? "bg-signal-500/15 border-signal-400/60 text-white"
                        : "bg-obsidian-950/70 border-white/[0.1] text-zinc-400 hover:border-white/[0.2] hover:text-zinc-200"
                    }`}
                  >
                    <p className="text-sm font-semibold">{option.label}</p>
                    <p className="text-[11px] opacity-80">{option.hint}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="btn-signal w-full py-3"
            >
              {loading ? "Registering..." : "Register"}
            </button>
          </div>
        </form>

        <p className="text-zinc-400 text-sm text-center mt-6">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-signal-400 hover:text-emerald-300 font-semibold hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
