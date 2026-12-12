import React, { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { LoadingScreen } from './components/LoadingScreen';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AuthPage } from './pages/AuthPage';
import { LandingPage } from './pages/LandingPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { StaffDashboard } from './pages/StaffDashboard';
import { StudentDashboard } from './pages/StudentDashboard';
import type { UserRole } from './types/maintenance';

const ProtectedRoute: React.FC<{
  requiredRole: UserRole;
  children: React.ReactElement;
}> = ({ requiredRole, children }) => {
  const { user } = useAuth();

  if (!user) {
    const redirect = requiredRole === 'staff' ? '/staff' : '/student';
    return <Navigate to={`/login?role=${requiredRole}&redirect=${encodeURIComponent(redirect)}`} replace />;
  }

  if (user.role !== requiredRole) {
    return <Navigate to={user.role === 'staff' ? '/staff' : '/student'} replace />;
  }

  return children;
};

export const App: React.FC = () => {
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setBooting(false), 240);
    return () => window.clearTimeout(timer);
  }, []);

  if (booting) {
    return (
      <LoadingScreen
        fullScreen
        message="Launching CampusCare — Smarter Campus. Better Living."
      />
    );
  }

  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route
              path="/student"
              element={
                <ProtectedRoute requiredRole="student">
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff"
              element={
                <ProtectedRoute requiredRole="staff">
                  <StaffDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
};

export default App;
