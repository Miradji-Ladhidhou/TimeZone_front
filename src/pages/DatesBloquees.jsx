import React, { useState, useEffect } from "react";
import { Modal, Button } from "react-bootstrap";
import api from "../axiosConfig";
import API_ROUTES from "../apiRoutes";

const DatesBloquees = () => {
  const [dates, setDates] = useState([]);           // Liste des dates bloquées
  const [modalVisible, setModalVisible] = useState(false); // Modal pour modification/suppression
  const [selectedDate, setSelectedDate] = useState(null);  // Date sélectionnée pour modification
  const [form, setForm] = useState({ date: "", description: "" }); // Formulaire création/modification
  const [alert, setAlert] = useState(null);         // Messages d'erreur

  // Récupère les dates bloquées depuis l'API
  const fetchDates = async () => {
    try {
      const res = await api.get(API_ROUTES.DATES_BLOQUEES.GET_ALL);
      setDates(res.data);
    } catch (err) {
      console.error(err);
      setAlert("Erreur lors du chargement des dates bloquées");
    }
  };

  useEffect(() => { fetchDates(); }, []);

  // Gestion des champs du formulaire
  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  // Création d'une nouvelle date bloquée
  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await api.post(API_ROUTES.DATES_BLOQUEES.CREATE, form);
      fetchDates();
      setForm({ date: "", description: "" });
    } catch (err) {
      console.error(err);
      setAlert(err.response?.data?.error || "Erreur lors de l'enregistrement");
    }
  };

  // Ouverture du modal pour modification/suppression
  const handleSelect = (dateItem) => {
    setSelectedDate(dateItem);
    setForm({ date: dateItem.date, description: dateItem.description }); // Pré-remplissage
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedDate(null);
    setForm({ date: "", description: "" });
  };

  // Mise à jour d'une date bloquée
  const handleUpdate = async () => {
    if (!selectedDate) return;
    try {
      await api.put(API_ROUTES.DATES_BLOQUEES.UPDATE(selectedDate.id), form);
      fetchDates();
      handleCloseModal();
    } catch (err) {
      console.error(err);
      setAlert(err.response?.data?.error || "Erreur lors de la mise à jour");
    }
  };

  // Suppression d'une date bloquée
  const handleDelete = async () => {
    if (!selectedDate) return;
    try {
      await api.delete(API_ROUTES.DATES_BLOQUEES.DELETE(selectedDate.id));
      fetchDates();
      handleCloseModal();
    } catch (err) {
      console.error(err);
      setAlert(err.response?.data?.error || "Erreur lors de la suppression");
    }
  };

  return (
    <div className="container py-4">
      <h2>Dates bloquées</h2>
      {alert && <div className="alert alert-danger">{alert}</div>}

      {/* Liste des dates */}
      <ul className="list-group mb-3">
        {dates.map(d => (
          <li key={d.id} className="list-group-item d-flex justify-content-between align-items-center">
            {d.date} - {d.description}
            <Button variant="outline-primary" size="sm" onClick={() => handleSelect(d)}>Modifier</Button>
          </li>
        ))}
      </ul>

      {/* Modal modification / suppression */}
      <Modal show={modalVisible} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>Modifier la date</Modal.Title>
        </Modal.Header>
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
        <h3>Ajouter une date bloquée</h3>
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

export default DatesBloquees;
