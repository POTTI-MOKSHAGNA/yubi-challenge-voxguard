import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Login from './pages/Login';
import Overview from './pages/Overview';
import CallMonitoring from './pages/CallMonitoring';
import Violations from './pages/Violations';
import PolicyManagement from './pages/PolicyManagement';
import AdversarialTesting from './pages/AdversarialTesting';
import Analytics from './pages/Analytics';
import AuditReports from './pages/AuditReports';
import Settings from './pages/Settings';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('voxguard_token');
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Overview />} />
          <Route path="calls" element={<CallMonitoring />} />
          <Route path="violations" element={<Violations />} />
          <Route path="policies" element={<PolicyManagement />} />
          <Route path="adversarial" element={<AdversarialTesting />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="reports" element={<AuditReports />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
