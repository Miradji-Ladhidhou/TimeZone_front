import React, { useState } from "react";
import { Form, Button, Alert } from "react-bootstrap";

const Parametres = () => {
  const [config, setConfig] = useState({ joursMaxConge: 25, langue: "fr" });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    console.log("Configuration sauvegardée :", config);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div>
      <h3>Paramètres globaux</h3>
      {saved && <Alert variant="success">Paramètres sauvegardés ✅</Alert>}
      <Form>
        <Form.Group className="mb-3">
          <Form.Label>Nombre maximum de jours de congés</Form.Label>
          <Form.Control
            type="number"
            value={config.joursMaxConge}
            onChange={(e) => setConfig({ ...config, joursMaxConge: e.target.value })}
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Langue par défaut</Form.Label>
          <Form.Select
            value={config.langue}
            onChange={(e) => setConfig({ ...config, langue: e.target.value })}
          >
            <option value="fr">Français</option>
            <option value="en">Anglais</option>
          </Form.Select>
        </Form.Group>
        <Button variant="primary" onClick={handleSave}>Enregistrer</Button>
      </Form>
    </div>
  );
};

export default Parametres;
