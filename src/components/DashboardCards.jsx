import React, { useEffect, useState } from "react";
import { Row, Col, Card } from "react-bootstrap";
import api from "../axiosConfig";
import API_ROUTES from "../apiRoutes"; // Import des routes constantes

const DashboardCards = ({ user }) => {
  const [stats, setStats] = useState({
    total: 0,
    approuve: 0,
    en_attente: 0,
    refuse: 0,
    alertes: 0,
  });

  const fetchStats = async () => {
    try {
      // Récupérer tous les congés (ou seulement ceux de l'employé)
      let res;
      if (user.role === "employe") {
        res = await api.get(API_ROUTES.CONGES.GET_MES); // Congés de l’employé
      } else {
        res = await api.get(API_ROUTES.CONGES.GET_ALL); // Tous les congés pour admin/manager
      }

      const conges = res.data;

      const total = conges.length;
      const approuve = conges.filter(c => c.statut === "approuve").length;
      const en_attente = conges.filter(c => c.statut === "en_attente").length;
      const refuse = conges.filter(c => c.statut === "refuse").length;

      // Alertes (uniquement si rôle manager/admin)
      let alertes = 0;
      if (["super_admin", "admin_entreprise", "manager"].includes(user.role)) {
        const alertRes = await api.get(API_ROUTES.CONGES.GET_ALERTES);
        alertes = alertRes.data.length;
      }

      setStats({ total, approuve, en_attente, refuse, alertes });
    } catch (err) {
      console.error("Erreur lors de la récupération des stats :", err);
    }
  };

  useEffect(() => {
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // on ne met pas fetchStats en dépendance pour éviter boucle infinie

  return (
    <Row className="mb-4">
      <Col md={2} sm={6} className="mb-3">
        <Card bg="primary" text="white">
          <Card.Body>
            <Card.Title>Total Congés</Card.Title>
            <Card.Text style={{ fontSize: "1.5rem" }}>{stats.total}</Card.Text>
          </Card.Body>
        </Card>
      </Col>
      <Col md={2} sm={6} className="mb-3">
        <Card bg="success" text="white">
          <Card.Body>
            <Card.Title>Approuvés</Card.Title>
            <Card.Text style={{ fontSize: "1.5rem" }}>{stats.approuve}</Card.Text>
          </Card.Body>
        </Card>
      </Col>
      <Col md={2} sm={6} className="mb-3">
        <Card bg="warning" text="white">
          <Card.Body>
            <Card.Title>En Attente</Card.Title>
            <Card.Text style={{ fontSize: "1.5rem" }}>{stats.en_attente}</Card.Text>
          </Card.Body>
        </Card>
      </Col>
      <Col md={2} sm={6} className="mb-3">
        <Card bg="danger" text="white">
          <Card.Body>
            <Card.Title>Refusés</Card.Title>
            <Card.Text style={{ fontSize: "1.5rem" }}>{stats.refuse}</Card.Text>
          </Card.Body>
        </Card>
      </Col>
      <Col md={2} sm={6} className="mb-3">
        <Card bg="info" text="white">
          <Card.Body>
            <Card.Title>Alertes</Card.Title>
            <Card.Text style={{ fontSize: "1.5rem" }}>{stats.alertes}</Card.Text>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};

export default DashboardCards;
