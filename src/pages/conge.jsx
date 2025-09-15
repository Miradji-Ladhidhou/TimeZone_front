import React, { useState, useEffect, useCallback } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import frLocale from "@fullcalendar/core/locales/fr";
import { formatDate } from "@fullcalendar/core";
import { Modal, Button } from "react-bootstrap";
import api from "../axiosConfig";
import API_ROUTES from "../apiRoutes";

const Conge = ({ user }) => {
  const role = user?.role || "";

  // State pour stocker les événements du calendrier et la liste des utilisateurs
  const [events, setEvents] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [alert, setAlert] = useState(null);

  // Modal pour afficher les détails d'un congé
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Formulaire pour créer un congé
  const [form, setForm] = useState({
    type_conge: "CP",
    date_debut: "",
    date_fin: "",
    commentaire: "",
    utilisateurId: user?.id || "",
  });

  // Récupération des congés et utilisateurs
  const fetchData = useCallback(async () => {
    try {
      // Récupérer tous les congés et utilisateurs
      const [congesRes, usersRes] = await Promise.all([
        api.get(API_ROUTES.CONGES.GET_ALL),  // GET /conges
        api.get(API_ROUTES.UTILISATEURS.GET_ALL), // GET /utilisateurs
      ]);

      setUsersList(usersRes.data);

      // Transformer les congés en événements FullCalendar
      const congesEvents = congesRes.data.map(c => ({
        id: c.id,
        title: `${c.type_conge} (${c.statut})`,
        start: c.date_debut,
        end: c.date_fin,
        allDay: true,
        extendedProps: { utilisateurId: c.utilisateurId, statut: c.statut },
        color:
          c.statut === "approuve"
            ? "#198754" // vert pour approuvé
            : c.statut === "en_attente"
            ? "#ffc107" // jaune pour en attente
            : "#dc3545", // rouge pour refusé
      }));

      setEvents(congesEvents);
    } catch (err) {
      console.error(err);
      setAlert("Erreur lors du chargement des congés");
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Gestion du clic sur un événement
  const handleEventClick = (info) => {
    setSelectedEvent(info.event);
    setModalVisible(true);
  };

  // Fermeture du modal
  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedEvent(null);
  };

  // Actions sur un congé (valider/refuser/supprimer)
  const handleValider = async () => {
    if (!selectedEvent) return;
    await api.put(API_ROUTES.CONGES.UPDATE(selectedEvent.id), { statut: "approuve" });
    fetchData();
    handleCloseModal();
  };
  const handleRefuser = async () => {
    if (!selectedEvent) return;
    await api.put(API_ROUTES.CONGES.UPDATE(selectedEvent.id), { statut: "refuse" });
    fetchData();
    handleCloseModal();
  };
  const handleSupprimer = async () => {
    if (!selectedEvent) return;
    await api.delete(API_ROUTES.CONGES.DELETE(selectedEvent.id));
    fetchData();
    handleCloseModal();
  };

  // Gestion du formulaire
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.date_debut || !form.date_fin) {
      setAlert("Veuillez sélectionner les dates !");
      return;
    }
    try {
      await api.post(API_ROUTES.CONGES.CREATE, form); // POST /conges
      setForm({ type_conge: "CP", date_debut: "", date_fin: "", commentaire: "", utilisateurId: user?.id });
      fetchData();
    } catch (err) {
      console.error(err);
      setAlert(err.response?.data?.error || "Erreur lors de l'enregistrement");
    }
  };

  return (
    <div className="container py-4">
      <h2>Gestion des congés</h2>
      {alert && <div className="alert alert-danger">{alert}</div>}

      {/* Calendrier FullCalendar */}
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        locale={frLocale}
        events={events}
        selectable
        eventClick={handleEventClick}
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,timeGridWeek,timeGridDay",
        }}
        height={600}
      />

      {/* Modal détails congé */}
      <Modal show={modalVisible} onHide={handleCloseModal}>
        <Modal.Header closeButton>
          <Modal.Title>Détails congé</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedEvent && (
            <>
              <p><strong>Type:</strong> {selectedEvent.title}</p>
              <p>
                <strong>Dates:</strong>{" "}
                {formatDate(selectedEvent.start, { year: 'numeric', month: 'long', day: 'numeric' })} -{" "}
                {formatDate(selectedEvent.end, { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          {["super_admin", "admin_entreprise", "manager"].includes(role) && (
            <>
              <Button variant="success" onClick={handleValider}>Valider</Button>
              <Button variant="danger" onClick={handleRefuser}>Refuser</Button>
              <Button variant="secondary" onClick={handleSupprimer}>Supprimer</Button>
            </>
          )}
          <Button variant="secondary" onClick={handleCloseModal}>Fermer</Button>
        </Modal.Footer>
      </Modal>

      {/* Formulaire création congé */}
      <div className="mt-4 p-3 bg-light rounded shadow-sm">
        <h3>Nouvelle demande de congé</h3>
        <form className="row g-3" onSubmit={handleSubmit}>
          <div className="col-md-3">
            <select name="type_conge" value={form.type_conge} onChange={handleChange} className="form-select">
              <option value="CP">CP</option>
              <option value="RTT">RTT</option>
              <option value="Sans solde">Sans solde</option>
              <option value="Maladie">Maladie</option>
              <option value="Maternité">Maternité</option>
              <option value="Paternité">Paternité</option>
            </select>
          </div>
          <div className="col-md-3">
            <input type="date" name="date_debut" value={form.date_debut} onChange={handleChange} className="form-control" required />
          </div>
          <div className="col-md-3">
            <input type="date" name="date_fin" value={form.date_fin} onChange={handleChange} className="form-control" required />
          </div>
          <div className="col-md-3">
            <select name="utilisateurId" value={form.utilisateurId} onChange={handleChange} className="form-select">
              {usersList.map(u => <option key={u.id} value={u.id}>{u.prenom} {u.nom}</option>)}
            </select>
          </div>
          <div className="col-md-9">
            <textarea name="commentaire" value={form.commentaire} onChange={handleChange} className="form-control" placeholder="Commentaire" />
          </div>
          <div className="col-md-3 d-grid">
            <button type="submit" className="btn btn-primary">Créer</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Conge;
