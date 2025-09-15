import React, { useState, useEffect } from "react";
import { Modal, Button } from "react-bootstrap";
import api from "../axiosConfig";
import API_ROUTES from "../apiRoutes";

const JoursFeries = () => {
  const [jours, setJours] = useState([]);                   // Liste des jours fériés
  const [modalVisible, setModalVisible] = useState(false);  // Modal pour modification/suppression
  const [selectedJour, setSelectedJour] = useState(null);   // Jour férié sélectionné
  const [form, setForm] = useState({ date: "", description: "" }); // Formulaire création/modification
  const [alert, setAlert] = useState(null);                // Messages d'erreur

  // Récupération des jours fériés depuis l'API
  const fetchJours = async () => {
    try {
      const res = await api.get(API_ROUTES.JOURS_FERIES.GET_ALL);
      setJours(res.data);
    } catch (err) {
      console.error(err);
      setAlert("Erreur lors du chargement des jours fériés");
    }
  };

  useEffect(() => { fetchJours(); }, []);

  // Gestion des champs du formulaire
  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  // Création d'un nouveau jour férié
  const handleSubmit = async e => { 
    e.preventDefault();
    try {
      await api.post(API_ROUTES.JOURS_FERIES.CREATE, form);
      fetchJours();
      setForm({ date: "", description: "" });
    } catch (err) {
      console.error(err);
      setAlert(err.response?.data?.error || "Erreur lors de l'enregistrement");
    }
  };

  // Ouverture du modal pour modification/suppression
  const handleSelect = jour => {
    setSelectedJour(jour);
    setForm({ date: jour.date, description: jour.description }); // Pré-remplissage
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedJour(null);
    setForm({ date: "", description: "" });
  };

  // Mise à jour d'un jour férié
  const handleUpdate = async () => {
    if (!selectedJour) return;
    try {
      await api.put(API_ROUTES.JOURS_FERIES.UPDATE(selectedJour.id), form);
      fetchJours();
      handleCloseModal();
    } catch (err) {
      console.error(err);
      setAlert(err.response?.data?.error || "Erreur lors de la mise à jour");
    }
  };

  // Suppression d'un jour férié
  const handleDelete = async () => {
    if (!selectedJour) return;
    try {
      await api.delete(API_ROUTES.JOURS_FERIES.DELETE(selectedJour.id));
      fetchJours();
      handleCloseModal();
    } catch (err) {
      console.error(err);
      setAlert(err.response?.data?.error || "Erreur lors de la suppression");
    }
  };

  return (
    <div className="container py-4">
      <h2>Jours fériés</h2>
      {alert && <div className="alert alert-danger">{alert}</div>}

      {/* Liste des jours fériés */}
      <ul className="list-group mb-3">
        {jours.map(j => (
          <li key={j.id} className="list-group-item d-flex justify-content-between align-items-center">
            {j.date} - {j.description}
            <Button variant="outline-primary" size="sm" onClick={() => handleSelect(j)}>Modifier</Button>
          </li>
        ))}
      </ul>

      {/* Modal modification / suppression */}
      <Modal show={modalVisible} onHide={handleCloseModal}>
        <Modal.Header closeButton><Modal.Title>Modifier jour férié</Modal.Title></Modal.Header>
        <Modal.Body>
          <input type="date" name="date" value={form.date} onChange={handleChange} className="form-control mb-2" />
          <input type="text" name="description" value={form.description} onChange={handleChange} className="form-control" placeholder="Description" />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="success" onClick={handleUpdate}>Enregistrer</Button>
          <Button variant="danger" onClick={handleDelete}>Supprimer</Button>
          <Button variant="secondary" onClick={handleCloseModal}>Fermer</Button>
        </Modal.Footer>
      </Modal>

      {/* Formulaire création */}
      <div className="mt-4 p-3 bg-light rounded shadow-sm">
        <h3>Ajouter un jour férié</h3>
        <form className="row g-3" onSubmit={handleSubmit}>
          <div className="col-md-4">
            <input type="date" name="date" value={form.date} onChange={handleChange} className="form-control" required />
          </div>
          <div className="col-md-6">
            <input type="text" name="description" value={form.description} onChange={handleChange} className="form-control" placeholder="Description" required />
          </div>
          <div className="col-md-2 d-grid">
            <button type="submit" className="btn btn-primary">Ajouter</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JoursFeries;
