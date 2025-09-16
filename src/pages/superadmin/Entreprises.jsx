import React, { useEffect, useState } from "react";
import api from "../../axiosConfig";
import API_ROUTES from "../../apiRoutes";
import { Table, Button, Modal, Form, Pagination } from "react-bootstrap";

const Entreprises = () => {
  const [entreprises, setEntreprises] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [newEntreprise, setNewEntreprise] = useState({ nom: "", email: "", telephone: "", adresse: "", pays: "" });
  const [editEntreprise, setEditEntreprise] = useState(null);
  const [detailEntreprise, setDetailEntreprise] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  // --- Ajout config tri ---
  const [sortConfig, setSortConfig] = useState({ key: "id", direction: "asc" });

  // Charger la liste des entreprises
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get(API_ROUTES.ENTREPRISES.GET_ALL);
        setEntreprises(res.data);
      } catch (err) {
        console.error("Erreur chargement entreprises:", err);
      }
    };
    fetchData();
  }, []);

  const handleAdd = async () => {
    try {
      const res = await api.post(API_ROUTES.ENTREPRISES.CREATE, newEntreprise);
      setEntreprises([...entreprises, res.data]);
      setShowAddModal(false);
      setNewEntreprise({ nom: "", email: "", telephone: "", adresse: "", pays: "" });
    } catch (err) {
      console.error("Erreur ajout entreprise:", err);
    }
  };

  const handleEdit = async () => {
    try {
      const res = await api.put(API_ROUTES.ENTREPRISES.UPDATE(editEntreprise.id), editEntreprise);
      setEntreprises(entreprises.map(e => (e.id === editEntreprise.id ? res.data : e)));
      setShowEditModal(false);
    } catch (err) {
      console.error("Erreur modification entreprise:", err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cette entreprise ?")) return;
    try {
      await api.delete(API_ROUTES.ENTREPRISES.DELETE(id));
      setEntreprises(entreprises.filter(e => e.id !== id));
    } catch (err) {
      console.error("Erreur suppression entreprise:", err);
    }
  };

  const openDetailModal = (entreprise) => {
    setDetailEntreprise(entreprise);
    setShowDetailModal(true);
  };

  // --- Fonction tri ---
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const sortedEntreprises = [...entreprises].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === "asc" ? -1 : 1;
    if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });

  // Pagination
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = sortedEntreprises.slice(indexOfFirstRow, indexOfLastRow);
  const totalPages = Math.ceil(entreprises.length / rowsPerPage);

  return (
    <div>
      <h3>Gestion des entreprises</h3>
      <Button className="mb-3" onClick={() => setShowAddModal(true)}>+ Nouvelle entreprise</Button>
      <Table striped bordered hover>
        <thead>
          <tr>
            <th onClick={() => handleSort("id")} style={{ cursor: "pointer" }}>
              ID {sortConfig.key === "id" ? (sortConfig.direction === "asc" ? "▲" : "▼") : ""}
            </th>
            <th onClick={() => handleSort("nom")} style={{ cursor: "pointer" }}>
              Nom {sortConfig.key === "nom" ? (sortConfig.direction === "asc" ? "▲" : "▼") : ""}
            </th>
            <th>Email</th>
            <th>Téléphone</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentRows.map((e) => (
            <tr key={e.id}>
              <td>{e.id}</td>
              <td>{e.nom}</td>
              <td>{e.email}</td>
              <td>{e.telephone}</td>
              <td>
                <Button variant="info" size="sm" className="me-2" onClick={() => openDetailModal(e)}>Détails</Button>
                <Button variant="warning" size="sm" className="me-2" onClick={() => { setEditEntreprise(e); setShowEditModal(true); }}>Éditer</Button>
                <Button variant="danger" size="sm" onClick={() => handleDelete(e.id)}>Supprimer</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Pagination */}
      <Pagination>
        {[...Array(totalPages).keys()].map(num => (
          <Pagination.Item key={num + 1} active={num + 1 === currentPage} onClick={() => setCurrentPage(num + 1)}>
            {num + 1}
          </Pagination.Item>
        ))}
      </Pagination>

      {/* Modal ajout */}
      <Modal show={showAddModal} onHide={() => setShowAddModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Nouvelle entreprise</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            {["nom", "email", "telephone", "adresse", "pays"].map(field => (
              <Form.Group className="mb-3" key={field}>
                <Form.Label>{field.charAt(0).toUpperCase() + field.slice(1)}</Form.Label>
                <Form.Control
                  type="text"
                  value={newEntreprise[field]}
                  onChange={e => setNewEntreprise({ ...newEntreprise, [field]: e.target.value })}
                />
              </Form.Group>
            ))}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAddModal(false)}>Annuler</Button>
          <Button variant="primary" onClick={handleAdd}>Enregistrer</Button>
        </Modal.Footer>
      </Modal>

      {/* Modal édition */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Éditer l'entreprise</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            {["nom", "email", "telephone", "adresse", "pays"].map(field => (
              <Form.Group className="mb-3" key={field}>
                <Form.Label>{field.charAt(0).toUpperCase() + field.slice(1)}</Form.Label>
                <Form.Control
                  type="text"
                  value={editEntreprise?.[field] || ""}
                  onChange={e => setEditEntreprise({ ...editEntreprise, [field]: e.target.value })}
                />
              </Form.Group>
            ))}
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>Annuler</Button>
          <Button variant="primary" onClick={handleEdit}>Enregistrer</Button>
        </Modal.Footer>
      </Modal>

      {/* Modal détail */}
      <Modal show={showDetailModal} onHide={() => setShowDetailModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Détails de l'entreprise</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {detailEntreprise && (
            <div>
              <p><strong>ID:</strong> {detailEntreprise.id}</p>
              <p><strong>Nom:</strong> {detailEntreprise.nom}</p>
              <p><strong>Email:</strong> {detailEntreprise.email}</p>
              <p><strong>Téléphone:</strong> {detailEntreprise.telephone}</p>
              <p><strong>Adresse:</strong> {detailEntreprise.adresse}</p>
              <p><strong>Pays:</strong> {detailEntreprise.pays}</p>
              <p><strong>Date de création:</strong> {new Date(detailEntreprise.createdAt).toLocaleDateString()}</p>
              <p><strong>Date de mise à jour:</strong> {detailEntreprise.updatedAt ? new Date(detailEntreprise.updatedAt).toLocaleDateString() : "N/A"}</p>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDetailModal(false)}>Fermer</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Entreprises;
