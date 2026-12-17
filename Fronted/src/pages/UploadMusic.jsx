import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";

const UploadMusic = () => {
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!title.trim() || !file) {
      setError("Song title and audio file are required");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("music", file);

    try {
      await API.post("/music/upload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setSuccess("Music uploaded successfully!");
      redirectTimerRef.current = setTimeout(() => navigate("/"), 1500);
    } catch (error) {
      setError(error.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-up">
      <div className="mb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal-400 mb-1">
          Artist Studio
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Upload Music
        </h2>
        <p className="text-sm text-zinc-400 mt-1">
          Publish a new audio track to the library
        </p>
      </div>

      <div className="studio-panel p-6 sm:p-8">
        {error && <div className="alert-error mb-5">{error}</div>}

        {success && <div className="alert-success mb-5">{success}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="studio-label">Song Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter song title"
              className="studio-input"
              required
            />
          </div>

          <div>
            <label className="studio-label">Audio File</label>
            <div className="studio-dropzone">
              <input
                type="file"
                accept="audio/*"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                required
              />
              <div className="w-12 h-12 rounded-2xl bg-signal-500/15 border border-signal-400/30 text-signal-400 flex items-center justify-center mb-3">
                <svg
                  className="w-6 h-6"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M18 3a1 1 0 00-1.196-.98l-10 2A1 1 0 006 5v9.114A4.999 4.999 0 005 14c-2.209 0-4 1.343-4 3s1.791 3 4 3 4-1.343 4-3V8.82l8-1.6v5.894A4.999 4.999 0 0015 14c-2.209 0-4 1.343-4 3s1.791 3 4 3 4-1.343 4-3V3z" />
                </svg>
              </div>

              {file ? (
                <div className="space-y-1 max-w-full">
                  <p className="text-sm font-semibold text-signal-400 truncate px-2">
                    {file.name}
                  </p>
                  <p className="font-mono text-xs text-zinc-400">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB • Click to
                    replace
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-zinc-200">
                    Drop your audio file here, or{" "}
                    <span className="text-signal-400">browse</span>
                  </p>
                  <p className="font-mono text-[11px] text-zinc-500">
                    MP3 • WAV • FLAC • M4A • OGG (Max 25 MB)
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={loading || !file}
              className="btn-signal w-full py-3"
            >
              {loading ? "Uploading..." : "Upload Music"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadMusic;
