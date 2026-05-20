import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SettingsProvider } from './contexts/SettingsContext';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import PoopPage from './pages/PoopPage';
import FeedPage from './pages/FeedPage';
import SuppliesPage from './pages/SuppliesPage';
import PhotosPage from './pages/PhotosPage';
import AlbumPage from './pages/AlbumPage';
import SettingsPage from './pages/SettingsPage';
import HelpPage from './pages/HelpPage';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{ minHeight: '100svh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ fontSize: '3rem' }}>🐰</div>
        <div className="spinner" />
      </div>
    );
  }
  return user ? <>{children}</> : <Navigate to="/login" replace />;
};

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
    <Route path="/poop" element={<ProtectedRoute><PoopPage /></ProtectedRoute>} />
    <Route path="/feed" element={<ProtectedRoute><FeedPage /></ProtectedRoute>} />
    <Route path="/supplies" element={<ProtectedRoute><SuppliesPage /></ProtectedRoute>} />
    <Route path="/photos" element={<ProtectedRoute><PhotosPage /></ProtectedRoute>} />
    <Route path="/album" element={<ProtectedRoute><AlbumPage /></ProtectedRoute>} />
    <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
    <Route path="/help" element={<ProtectedRoute><HelpPage /></ProtectedRoute>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <SettingsProvider>
        <AppRoutes />
      </SettingsProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
