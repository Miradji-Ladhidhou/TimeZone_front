import React, { useState } from "react";
import { Container, Row, Col, Nav, Button, Collapse } from "react-bootstrap";
import Conge from "./conge";
import JoursFeries from "./JoursFeries";
import DatesBloquees from "./DatesBloquees";
import SoldeConge from "./SoldeConge";
import Entreprises from "./superadmin/Entreprises";
import Utilisateurs from "./superadmin/Utilisateurs";
import Parametres from "./superadmin/Parametres";
import Stats from "./superadmin/Stats";
import { useAuth } from "../contexts/AuthContext";
import { Navigate } from "react-router-dom";
import DashboardCards from "../components/DashboardCards";

const Dashboard = () => {
  const { user, loading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("conges");
  const [showSidebar, setShowSidebar] = useState(false);

  if (loading) return <p>Chargement...</p>;
  if (!user) return <Navigate to="/login" replace />;

  // Menu dynamique selon rôle
  const menuItems = [
    { key: "conges", label: "Congés", roles: ["super_admin","admin_entreprise","manager","employe"], component: <Conge user={user} /> },
    { key: "joursFeries", label: "Jours Fériés", roles: ["super_admin","admin_entreprise","manager","employe"], component: <JoursFeries user={user} /> },
    { key: "datesBloquees", label: "Dates Bloquées", roles: ["super_admin","admin_entreprise"], component: <DatesBloquees user={user} /> },
    { key: "soldeConge", label: "Solde Congés", roles: ["super_admin","admin_entreprise"], component: <SoldeConge /> },

    // 🔥 Modules réservés au Super Admin
    { key: "entreprises", label: "Entreprises", roles: ["super_admin"], component: <Entreprises /> },
    { key: "utilisateurs", label: "Utilisateurs", roles: ["super_admin"], component: <Utilisateurs /> },
    { key: "parametres", label: "Paramètres", roles: ["super_admin"], component: <Parametres /> },
    { key: "stats", label: "Statistiques", roles: ["super_admin"], component: <Stats /> },
  ];

  const renderModule = () => {
    const item = menuItems.find(i => i.key === activeTab);
    return item ? item.component : <Conge user={user} />;
  };

  return (
    <Container fluid>
      <Row>
        {/* Toggle sidebar mobile */}
        <Col xs={12} className="d-md-none p-2">
          <Button
            variant="primary"
            onClick={() => setShowSidebar(!showSidebar)}
            className="w-100 mb-2"
          >
            ☰ Menu
          </Button>
          <Collapse in={showSidebar}>
            <div className="bg-light p-2 rounded shadow-sm mb-3">
              <Nav className="flex-column" variant="pills" activeKey={activeTab}>
                {menuItems.map(item =>
                  item.roles.includes(user.role) && (
                    <Nav.Item key={item.key}>
                      <Nav.Link
                        eventKey={item.key}
                        onClick={() => {
                          setActiveTab(item.key);
                          setShowSidebar(false);
                        }}
                      >
                        {item.label}
                      </Nav.Link>
                    </Nav.Item>
                  )
                )}
                <Nav.Item>
                  <Button
                    variant="danger"
                    className="mt-2 w-100"
                    onClick={logout}
                  >
                    Se déconnecter
                  </Button>
                </Nav.Item>
              </Nav>
            </div>
          </Collapse>
        </Col>

        {/* Sidebar desktop */}
        <Col md={2} className="d-none d-md-block bg-light vh-100 p-3">
          <h4>Menu</h4>
          <Nav className="flex-column" variant="pills" activeKey={activeTab}>
            {menuItems.map(item =>
              item.roles.includes(user.role) && (
                <Nav.Item key={item.key}>
                  <Nav.Link
                    eventKey={item.key}
                    onClick={() => setActiveTab(item.key)}
                  >
                    {item.label}
                  </Nav.Link>
                </Nav.Item>
              )
            )}
            <Nav.Item className="mt-2">
              <Button
                variant="danger"
                className="w-100"
                onClick={logout}
              >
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
