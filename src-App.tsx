import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Loader from './components/ui/Loader';
import GlobalLayout from './components/ui/GlobalLayout';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import OnboardingPage from './pages/OnboardingPage';
import PartnerLinkPage from './pages/PartnerLinkPage';
import DashboardPage from './pages/DashboardPage';
import ChatPage from './pages/ChatPage';
import TimelinePage from './pages/TimelinePage';
import AutomationsPage from './pages/AutomationsPage';

function ProtectedRoute({ children, requireLink = false }: { children: React.ReactNode, requireLink?: boolean }) {
  const { user, profile, loading } = useAuthStore();
  if (loading) return <Loader fullScreen text="Loading your world..." />;
  if (!user) return <Navigate to="/login" replace />;
  if (requireLink && !profile?.partnerId) return <Navigate to="/" replace />;
  
  return (
    <GlobalLayout>
      {children}
    </GlobalLayout>
  );
}

function AuthRoute({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuthStore();
  if (loading) return <Loader fullScreen text="Loading..." />;
  if (user) {
    if (profile && !profile.onboarded) return <Navigate to="/onboarding" replace />;
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  const { initialize } = useAuthStore();

  useEffect(() => {
    const unsubscribe = initialize();
    return unsubscribe;
  }, [initialize]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={<AuthRoute><LoginPage /></AuthRoute>} />
        <Route path="/signup" element={<AuthRoute><SignupPage /></AuthRoute>} />

        {/* Protected Routes */}
        <Route path="/onboarding" element={<ProtectedRoute><OnboardingPage /></ProtectedRoute>} />
        <Route path="/partner-link" element={<ProtectedRoute><PartnerLinkPage /></ProtectedRoute>} />
        <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        
        {/* Relationship Features (require link) */}
        <Route path="/chat" element={<ProtectedRoute requireLink><ChatPage /></ProtectedRoute>} />
        <Route path="/timeline" element={<ProtectedRoute requireLink><TimelinePage /></ProtectedRoute>} />
        <Route path="/automations" element={<ProtectedRoute requireLink><AutomationsPage /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
