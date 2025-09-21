import React, { useEffect, useState } from "react";
import api from "../axiosConfig";
import API_ROUTES from "../apiRoutes";
import { Table, Button, Modal, Form, Pagination } from "react-bootstrap";
import { useAuth } from "../contexts/AuthContext"; // pour récupérer le user connecté

const Utilisateurs = () => {
  const { user: currentUser, user } = useAuth(); // rôle + id + entrepriseId du connecté
  const [users, setUsers] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [newUser, setNewUser] = useState({ nom: "", prenom: "", email: "", role: "employe", entrepriseId: "", entreprise: "" });
  const [editUser, setEditUser] = useState(null);
  const [detailUser, setDetailUser] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  const [sortConfig, setSortConfig] = useState({ key: "nom", direction: "asc" });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get(API_ROUTES.UTILISATEURS.GET_ALL);
        let data = res.data;

        if (currentUser.role === "admin_entreprise") {
          // Restreindre aux utilisateurs de sa propre entreprise
          data = data.filter(u => u.entrepriseId === currentUser.entrepriseId);
        }

        setUsers(data);
      } catch (err) {
        console.error("Erreur chargement utilisateurs:", err);
      }
    };
    fetchData();
  }, [currentUser]);

  const handleAdd = async () => {
    try {
      const payload = {
        ...newUser,
        entrepriseId: currentUser.role === "super_admin"
          ? newUser.entrepriseId
          : currentUser.entrepriseId
      };

      const res = await api.post(API_ROUTES.UTILISATEURS.CREATE, payload);
      setUsers([...users, res.data.utilisateur]);
      setShowAddModal(false);
      setNewUser({ nom: "", prenom: "", email: "", role: "employe", entrepriseId: "", entreprise: "" });
    } catch (err) {
      console.error("Erreur ajout utilisateur:", err);
    }
  };


  const handleEdit = async () => {
    try {
      const res = await api.put(API_ROUTES.UTILISATEURS.UPDATE(editUser.id), editUser);
      setUsers(users.map(u => (u.id === editUser.id ? res.data : u)));
      setShowEditModal(false);
    } catch (err) {
      console.error("Erreur modification utilisateur:", err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cet utilisateur ?")) return;
    try {
      await api.delete(API_ROUTES.UTILISATEURS.DELETE(id));
      setUsers(users.filter(u => u.id !== id));
    } catch (err) {
      console.error("Erreur suppression utilisateur:", err);
    }
  };

  const openDetailModal = (user) => {
    setDetailUser(user);
    setShowDetailModal(true);
  };

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const sortedUsers = [...users].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === "asc" ? -1 : 1;
    if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });

  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = indexOfLastRow - rowsPerPage;
  const currentRows = sortedUsers.slice(indexOfFirstRow, indexOfLastRow);
  const totalPages = Math.ceil(users.length / rowsPerPage);

  // Fonctions utilitaires selon rôle
  const canCreate = ["super_admin", "admin_entreprise"].includes(currentUser.role);
  const canEdit = (u) =>
    currentUser.role === "super_admin" ||
    (currentUser.role === "admin_entreprise" &&
      currentUser.entrepriseId === u.entrepriseId &&
      u.role !== "admin_entreprise") ||
    currentUser.id === u.id;
  const canDelete = (u) =>
    currentUser.role === "super_admin" ||
    (currentUser.role === "admin_entreprise" && currentUser.entrepriseId === u.entrepriseId && u.role !== "admin_entreprise");

  return (
    <div>
      <h3>Gestion des utilisateurs</h3>
      {canCreate && (
        <Button className="mb-3" onClick={() => setShowAddModal(true)}>+ Nouvel utilisateur</Button>
      )}

      <Table striped bordered hover>
        <thead>
          <tr>
            <th onClick={() => handleSort("nom")} style={{ cursor: "pointer" }}>
              Nom {sortConfig.key === "nom" ? (sortConfig.direction === "asc" ? "▲" : "▼") : ""}
            </th>
            <th onClick={() => handleSort("prenom")} style={{ cursor: "pointer" }}>
              Prénom {sortConfig.key === "prenom" ? (sortConfig.direction === "asc" ? "▲" : "▼") : ""}
            </th>
            <th>Email</th>
            <th>Rôle</th>
            <th>Entreprise</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentRows.map((u) => (
            <tr key={u.id}>
              <td>{u.nom}</td>
              <td>{u.prenom}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>{u.entreprise?.nom}</td>
              <td>
                <Button variant="info" size="sm" className="me-2" onClick={() => openDetailModal(u)}>Détails</Button>
                {canEdit(u) && (
                  <Button variant="warning" size="sm" className="me-2" onClick={() => { setEditUser(u); setShowEditModal(true); }}>Éditer</Button>
                )}
                {canDelete(u) && (
                  <Button variant="danger" size="sm" onClick={() => handleDelete(u.id)}>Supprimer</Button>
                )}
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
          <Modal.Title>Nouvel utilisateur</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            {["nom", "prenom", "email", "role"].map(field => (
              <Form.Group className="mb-3" key={field}>
                <Form.Label>{field.charAt(0).toUpperCase() + field.slice(1)}</Form.Label>
                {field === "role" ? (
                  <Form.Select
                    value={newUser.role}
                    onChange={e => setNewUser({ ...newUser, role: e.target.value })}
                  >
                    <option value="employe">Employé</option>
                    <option value="manager">Manager</option>
                    {currentUser.role === "super_admin" && (
                      <option value="admin_entreprise">Admin Entreprise</option>
                    )}
                  </Form.Select>
                ) : (
                  <Form.Control
                    type="text"
                    value={newUser[field]}
                    onChange={e => setNewUser({ ...newUser, [field]: e.target.value })}
                  />
                )}
              </Form.Group>
            ))}
            {/* super_admin peut choisir entrepriseId */}
            {currentUser.role === "super_admin" ? (
              <Form.Group className="mb-3">
                <Form.Label>Entreprise ID</Form.Label>
                <Form.Control
                  type="text"
                  value={newUser.entrepriseId}
                  onChange={e => setNewUser({ ...newUser, entrepriseId: e.target.value })}
                />
              </Form.Group>
            ) : (
              // Si admin_entreprise, forcer automatiquement son entrepriseId
              <Form.Control type="hidden" value={currentUser.entrepriseId} />
            )}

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
          <Modal.Title>Éditer l'utilisateur</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            {["nom", "prenom", "email", "role"].map(field => (
              <Form.Group className="mb-3" key={field}>
                <Form.Label>{field.charAt(0).toUpperCase() + field.slice(1)}</Form.Label>
                {field === "role" ? (
                  <Form.Select
                    value={editUser?.role || ""}
                    onChange={e => setEditUser({ ...editUser, role: e.target.value })}
                    disabled={currentUser.role !== "super_admin"} // seul super_admin peut changer le rôle
                  >
                    <option value="employe">Employé</option>
                    <option value="manager">Manager</option>
                    {currentUser.role === "super_admin" && (
                      <option value="admin_entreprise">Admin Entreprise</option>
                    )}
                    {/* pas d’option super_admin */}
                  </Form.Select>
                ) : (
                  <Form.Control
                    type="text"
                    value={editUser?.[field] || ""}
                    onChange={e => setEditUser({ ...editUser, [field]: e.target.value })}
                  />
                )}
              </Form.Group>
            ))}

            {/* Gestion entrepriseId */}
            {currentUser.role === "super_admin" ? (
              <Form.Group className="mb-3">
                <Form.Label>Entreprise ID</Form.Label>
                <Form.Control
                  type="text"
                  value={editUser?.entrepriseId || ""}
                  onChange={e => setEditUser({ ...editUser, entrepriseId: e.target.value })}
                />
              </Form.Group>
            ) : (
              <Form.Control type="hidden" value={currentUser.entrepriseId} />
            )}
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
          <Modal.Title>Détails de l'utilisateur</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {detailUser && (
            <div>
              <p><strong>Nom:</strong> {detailUser.nom}</p>
              <p><strong>Prénom:</strong> {detailUser.prenom}</p>
              <p><strong>Email:</strong> {detailUser.email}</p>
              <p><strong>Rôle:</strong> {detailUser.role}</p>
              <p>
                <strong>Entreprise:</strong> {detailUser.entreprise?.nom}
                {user?.role === "super_admin" && ` (ID: ${detailUser.entrepriseId})`}
              </p>
              <p><strong>Date de création:</strong> {new Date(detailUser.createdAt).toLocaleDateString()}</p>
              <p><strong>Date de mise à jour:</strong> {detailUser.updatedAt ? new Date(detailUser.updatedAt).toLocaleDateString() : "N/A"}</p>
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

export default Utilisateurs;
