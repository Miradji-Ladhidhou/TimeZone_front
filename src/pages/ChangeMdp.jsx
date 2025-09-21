import React, { useState } from "react";
import api from "../axiosConfig";
import API_ROUTES from "../apiRoutes";
import { Form, Button, Card } from "react-bootstrap";

const ChangeMdp = () => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleChangeMdp = async () => {
    try {
      await api.post(API_ROUTES.AUTH.CHANGE_PASSWORD, {
        currentPassword,
        newPassword,
      });
      alert("Mot de passe mis à jour !");
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      console.error("Erreur changement mot de passe:", err.response?.data || err);
      alert(err.response?.data?.error || "Échec du changement de mot de passe");
    }
  };

  return (
    <Card className="mt-3">
      <Card.Header>Changer mon mot de passe</Card.Header>
      <Card.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Mot de passe actuel</Form.Label>
            <Form.Control
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Nouveau mot de passe</Form.Label>
            <Form.Control
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </Form.Group>

          <Button variant="warning" onClick={handleChangeMdp}>
            Changer mon mot de passe
          </Button>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default ChangeMdp;
