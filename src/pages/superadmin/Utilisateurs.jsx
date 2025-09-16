import React, { useEffect, useState } from "react";
import api from "../../axiosConfig";
import API_ROUTES from "../../apiRoutes";
import { Table, Button, Modal, Form } from "react-bootstrap";

const Utilisateurs = () => {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newUser, setNewUser] = useState({ prenom: "", email: "", role: "employe" });

  // Charger la liste des utilisateurs
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get(API_ROUTES.SUPERADMIN.USERS.LIST);
        setUsers(res.data);
      } catch (err) {
        console.error("Erreur chargement utilisateurs:", err);
      }
    };
    fetchData();
  }, []);

  // Ajouter un utilisateur
  const handleAdd = async () => {
    try {
      const res = await api.post(API_ROUTES.SUPERADMIN.USERS.CREATE, newUser);
      setUsers([...users, res.data]);
      setShowModal(false);
      setNewUser({ prenom: "", email: "", role: "employe" });
    } catch (err) {
      console.error("Erreur ajout utilisateur:", err);
    }
  };

  return (
    <div>
      <h3>Gestion des utilisateurs</h3>
      <Button className="mb-3" onClick={() => setShowModal(true)}>+ Nouvel utilisateur</Button>
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>Prénom</th>
            <th>Email</th>
            <th>Rôle</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.prenom}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
            </tr>
          ))}
        </tbody>
      </Table>

      {/* Modal ajout utilisateur */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Nouvel utilisateur</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Prénom</Form.Label>
              <Form.Control
                type="text"
                value={newUser.prenom}
                onChange={(e) => setNewUser({ ...newUser, prenom: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Rôle</Form.Label>
              <Form.Select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              >
                <option value="employe">Employé</option>
                <option value="manager">Manager</option>
                <option value="admin_entreprise">Admin Entreprise</option>
                <option value="super_admin">Super Admin</option>
              </Form.Select>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Annuler</Button>
          <Button variant="primary" onClick={handleAdd}>Enregistrer</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Utilisateurs;
