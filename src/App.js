import './App.css';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Login from './components/Login';
import Dashboard from './pages/Dashboard';
import { useAuth } from './contexts/AuthContext';

// Composant pour protéger les routes
const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Chargement...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;

  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        {/* Landing page publique */}
        <Route path="/" element={<LandingPage />} />

        {/* Page de connexion */}
        <Route path="/login" element={<Login />} />

        {/* Dashboard avec module dynamique */}
        <Route
          path="/dashboard/:module?"
          element={
            <PrivateRoute roles={['super_admin', 'admin_entreprise', 'manager', 'employe']}>
              <Dashboard />
            </PrivateRoute>
          }
        />

        {/* Redirection si route inconnue */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
