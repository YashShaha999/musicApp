import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, artistOnly = false }) => {
  const { isAuthenticated, isArtist, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col justify-center items-center gap-3">
        <div className="w-9 h-9 rounded-full border-2 border-signal-400/25 border-t-signal-500 animate-spin" />
        <div className="text-xs font-mono uppercase tracking-widest text-zinc-400">
          Loading...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (artistOnly && !isArtist) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
