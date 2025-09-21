import React, { useEffect, useState } from "react";
import api from "../axiosConfig";
import API_ROUTES from "../apiRoutes";
import { Form, Button, Card } from "react-bootstrap";

const MesInformations = () => {
  const [me, setMe] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get(API_ROUTES.AUTH.ME);
        setMe(res.data);
      } catch (err) {
        console.error("Erreur récupération infos:", err);
      }
    };
    fetchData();
  }, []);

  const handleUpdateInfo = async () => {
    try {
      const payload = {
        nom: me.nom,
        prenom: me.prenom,
        email: me.email,
      };
      const res = await api.put(API_ROUTES.UTILISATEURS.UPDATE_ME, payload);
      setMe(res.data.utilisateur || res.data);
      alert("Informations mises à jour !");
    } catch (err) {
      console.error("Erreur update:", err.response?.data || err);
      alert(err.response?.data?.error || "Échec de la mise à jour");
    }
  };

  if (!me) return <p>Chargement...</p>;

  return (
    <Card>
      <Card.Header>Mes informations personnelles</Card.Header>
      <Card.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Nom</Form.Label>
            <Form.Control
              type="text"
              value={me.nom}
              onChange={(e) => setMe({ ...me, nom: e.target.value })}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Prénom</Form.Label>
            <Form.Control
              type="text"
              value={me.prenom}
              onChange={(e) => setMe({ ...me, prenom: e.target.value })}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              value={me.email}
              onChange={(e) => setMe({ ...me, email: e.target.value })}
            />
          </Form.Group>

          <Button variant="primary" onClick={handleUpdateInfo}>
            Mettre à jour mes infos
          </Button>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default MesInformations;
