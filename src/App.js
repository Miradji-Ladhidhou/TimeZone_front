import './App.css';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Login from './components/Login';
import Conge from './pages/conge';
import Dashboard from './pages/Dashboard';
import DatesBloquees from './pages/DatesBloquees';
import JoursFeries from './pages/JoursFeries';
import SoldeConge from './pages/SoldeConge';
import { useAuth } from './contexts/AuthContext';

// Composant pour protéger les routes
const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Chargement...</div>; // attendre la récupération
  if (!user) return <Navigate to="/login" replace />; // pas connecté
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />; // pas le bon rôle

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

        {/* Dashboard principal (selon rôle) */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute roles={['super_admin', 'admin_entreprise', 'manager', 'employe']}>
              <Dashboard />
            </PrivateRoute>
          }
        />

        {/* Calendrier congés */}
        <Route
          path="/conge"
          element={
            <PrivateRoute roles={['super_admin', 'admin_entreprise', 'manager', 'employe']}>
              <Conge />
            </PrivateRoute>
          }
        />

        {/* Gestion des dates bloquées */}
        <Route
          path="/dates-bloquees"
          element={
            <PrivateRoute roles={['super_admin', 'admin_entreprise', 'manager', 'employe']}>
              <DatesBloquees />
            </PrivateRoute>
          }
        />

        {/* Gestion des jours fériés */}
        <Route
          path="/jours-feries"
          element={
            <PrivateRoute roles={['super_admin', 'admin_entreprise', 'manager', 'employe']}>
              <JoursFeries />
            </PrivateRoute>
          }
        />

        {/* Solde congés */}
        <Route
          path="/solde-conge"
          element={
            <PrivateRoute roles={['super_admin', 'admin_entreprise', 'manager', 'employe']}>
              <SoldeConge />
            </PrivateRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
