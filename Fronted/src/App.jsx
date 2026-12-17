import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { MusicProvider } from "./context/MusicContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import UploadMusic from "./pages/UploadMusic";
import Dashboard from "./pages/Dashboard";
import Artists from "./pages/Artists";
import ArtistProfile from "./pages/ArtistProfile";
import Following from "./pages/Following";
import Library from "./pages/Library";
import PlaylistDetail from "./pages/PlaylistDetail";
import TrackDetail from "./pages/TrackDetail";

function App() {
  return (
    <AuthProvider>
      <MusicProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/artists" element={<Artists />} />
              <Route path="/artist/:artistId" element={<ArtistProfile />} />
              <Route path="/track/:musicId" element={<TrackDetail />} />
              <Route path="/playlist/:playlistId" element={<PlaylistDetail />} />
              <Route
                path="/following"
                element={
                  <ProtectedRoute>
                    <Following />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/library"
                element={
                  <ProtectedRoute>
                    <Library />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/upload-music"
                element={
                  <ProtectedRoute artistOnly>
                    <UploadMusic />
                  </ProtectedRoute>
                }
              />
            </Route>
          </Routes>
        </BrowserRouter>
      </MusicProvider>
    </AuthProvider>
  );
}

export default App;
