import React from "react";
import { Container, Row, Col, Nav, Button } from "react-bootstrap";
import { useParams, useNavigate } from "react-router-dom";
import Conge from "./conge";
import JoursFeries from "./JoursFeries";
import DatesBloquees from "./DatesBloquees";
import SoldeConge from "./SoldeConge";
import Entreprises from "./Entreprises";
import Utilisateurs from "./Utilisateurs";
import MesInformations from "./MesInformations";
import ChangeMdp from "./ChangeMdp";
import Stats from "./Stats";
import { useAuth } from "../contexts/AuthContext";
import DashboardCards from "../components/DashboardCards";

const Dashboard = () => {
  const { user, loading, logout } = useAuth();
  const { module } = useParams();
  const navigate = useNavigate();

  if (loading) return <p>Chargement...</p>;
  if (!user) return null; // sera redirigé par PrivateRoute

  // Menu dynamique selon rôle
  const menuItems = [
    { key: "conges", label: "Congés", roles: ["super_admin","admin_entreprise","manager","employe"], component: <Conge user={user} /> },
    { key: "jours-feries", label: "Jours Fériés", roles: ["super_admin","admin_entreprise","manager","employe"], component: <JoursFeries user={user} /> },
    { key: "dates-bloquees", label: "Dates Bloquées", roles: ["super_admin","admin_entreprise"], component: <DatesBloquees user={user} /> },
    { key: "solde-conge", label: "Solde Congés", roles: ["super_admin","admin_entreprise"], component: <SoldeConge /> },
    { key: "entreprises", label: "Entreprises", roles: ["super_admin"], component: <Entreprises /> },
    { key: "utilisateurs", label: "Utilisateurs", roles: ["super_admin"], component: <Utilisateurs /> },
    { key: "mes-informations", label: "Mes Informations", roles: ["super_admin","admin_entreprise","manager","employe"], component: <MesInformations /> },
    { key: "change-mdp", label: "Changer Mot de Passe", roles: ["super_admin","admin_entreprise","manager","employe"], component: <ChangeMdp /> },
    { key: "stats", label: "Statistiques", roles: ["super_admin"], component: <Stats /> },
  ];

  // Si aucun module spécifié ou invalide → redirige vers "conges"
  const activeItem = menuItems.find(i => i.key === module);
  const activeModule = activeItem ? activeItem : menuItems[0];

  const renderModule = () => activeModule.component;

  return (
    <Container fluid>
      <Row>
        {/* Sidebar desktop */}
        <Col md={2} className="d-none d-md-block bg-light vh-100 p-3">
          <h4>Menu</h4>
          <Nav className="flex-column" variant="pills" activeKey={activeModule.key}>
            {menuItems.map(item =>
              item.roles.includes(user.role) && (
                <Nav.Item key={item.key}>
                  <Nav.Link
                    eventKey={item.key}
                    onClick={() => navigate(`/dashboard/${item.key}`)}
                  >
                    {item.label}
                  </Nav.Link>
                </Nav.Item>
              )
            )}
            <Nav.Item className="mt-2">
              <Button variant="danger" className="w-100" onClick={logout}>
                Se déconnecter
              </Button>
            </Nav.Item>
          </Nav>
        </Col>

        {/* Main content */}
        <Col xs={12} md={10} className="p-3 p-md-4">
          <h2>Bonjour, {user.prenom}</h2>
          <DashboardCards user={user} />
          {renderModule()}
        </Col>
      </Row>
    </Container>
  );
};

export default Dashboard;
