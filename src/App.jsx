import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import WoundTracker from './pages/WoundTracker';
import HealthCheckup from './pages/HealthCheckup';
import MedicineReminder from './pages/MedicineReminder';
import HospitalFinder from './pages/HospitalFinder';
import HealthCard from './pages/HealthCard';
import SOSAlert from './pages/SOSAlert';
import Profile from './pages/Profile';
import './App.css';

function AppRoutes() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div className="loading-screen">Loading LifeSaver...</div>;
  }

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/wound-tracker" element={<WoundTracker />} />
          <Route path="/health-checkup" element={<HealthCheckup />} />
          <Route path="/medicines" element={<MedicineReminder />} />
          <Route path="/hospitals" element={<HospitalFinder />} />
          <Route path="/health-card" element={<HealthCard />} />
          <Route path="/sos" element={<SOSAlert />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
