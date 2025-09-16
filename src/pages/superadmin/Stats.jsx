import React, { useEffect, useState } from "react";
import { Card, Row, Col } from "react-bootstrap";
import api from "../../axiosConfig";
import API_ROUTES from "../../apiRoutes";

const Stats = () => {
  const [stats, setStats] = useState({ users: 0, entreprises: 0, conges: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get(API_ROUTES.SUPERADMIN.STATS);
        setStats(res.data);
      } catch (err) {
        console.error("Erreur chargement stats:", err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div>
      <h3>Statistiques globales</h3>
      <Row className="mt-3">
        <Col md={4}>
          <Card className="p-3 text-center shadow-sm">
            <h4>{stats.users}</h4>
            <p>Utilisateurs</p>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="p-3 text-center shadow-sm">
            <h4>{stats.entreprises}</h4>
            <p>Entreprises</p>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="p-3 text-center shadow-sm">
            <h4>{stats.conges}</h4>
            <p>Congés</p>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Stats;
