import React, { useState, useEffect } from "react";
import { Modal, Button } from "react-bootstrap";
import api from "../axiosConfig";
import API_ROUTES from "../apiRoutes";

const SoldeConge = () => {
  const [soldes, setSoldes] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedSolde, setSelectedSolde] = useState(null);
  const [form, setForm] = useState({ utilisateurId: "", cp: 0, rtt: 0 });
  const [alert, setAlert] = useState(null);

  const fetchSoldes = async () => {
    try {
      const res = await api.get(API_ROUTES.SOLDE_CONGES.ME);
      setSoldes(res.data);
    } catch (err) {
      console.error(err);
      setAlert("Erreur lors du chargement des soldes");
    }
  };

  useEffect(() => { fetchSoldes(); }, []);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      await api.put(API_ROUTES.SOLDE_CONGES.UPDATE, form);
      fetchSoldes();
      setForm({ utilisateurId: "", cp: 0, rtt: 0 });
    } catch (err) {
      console.error(err);
      setAlert(err.response?.data?.error || "Erreur lors de la mise à jour");
    }
  };

  const handleSelect = solde => {
    setSelectedSolde(solde);
    setForm(solde);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedSolde(null);
  };

  const handleUpdate = async () => {
    if (!selectedSolde) return;
    try {
      await api.put(API_ROUTES.SOLDE_CONGES.UPDATE, form);
      fetchSoldes();
      handleCloseModal();
    } catch (err) {
      console.error(err);
      setAlert(err.response?.data?.error || "Erreur lors de la mise à jour");
    }
  };

  const handleDelete = async () => {
    if (!selectedSolde) return;
    try {
      await api.delete(API_ROUTES.SOLDE_CONGES.DELETE(selectedSolde.utilisateurId));
      fetchSoldes();
      handleCloseModal();
    } catch (err) {
      console.error(err);
      setAlert(err.response?.data?.error || "Erreur lors de la suppression");
    }
  };

  return (
    <div className="container py-4">
      <h2>Soldes de congés</h2>
      {alert && <div className="alert alert-danger">{alert}</div>}

      <ul className="list-group mb-3">
        {soldes.map(s => (
          <li key={s.utilisateurId} className="list-group-item d-flex justify-content-between align-items-center">
            {s.utilisateurId} - CP: {s.cp}, RTT: {s.rtt}
            <Button variant="outline-primary" size="sm" onClick={() => handleSelect(s)}>Modifier</Button>
          </li>
        ))}
      </ul>

      <Modal show={modalVisible} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>Modifier solde</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <input type="number" name="cp" value={form.cp} onChange={handleChange} className="form-control mb-2" placeholder="CP" />
          <input type="number" name="rtt" value={form.rtt} onChange={handleChange} className="form-control" placeholder="RTT" />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="success" onClick={handleUpdate}>Enregistrer</Button>
          <Button variant="danger" onClick={handleDelete}>Supprimer</Button>
          <Button variant="secondary" onClick={handleCloseModal}>Fermer</Button>
        </Modal.Footer>
      </Modal>

      <div className="mt-4 p-3 bg-light rounded shadow-sm">
        <h3>Mettre à jour le solde</h3>
        <form className="row g-3" onSubmit={handleSubmit}>
          <div className="col-md-4">
            <input type="number" name="cp" value={form.cp} onChange={handleChange} className="form-control" placeholder="CP" required />
          </div>
          <div className="col-md-4">
            <input type="number" name="rtt" value={form.rtt} onChange={handleChange} className="form-control" placeholder="RTT" required />
          </div>
          <div className="col-md-4 d-grid">
            <button type="submit" className="btn btn-primary">Mettre à jour</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SoldeConge;
