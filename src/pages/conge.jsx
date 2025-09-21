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

  // États principaux
  const [events, setEvents] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [alert, setAlert] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const [form, setForm] = useState({
    typeConge: "CP",
    dateDebut: "",
    dateFin: "",
    commentaire: "",
    utilisateurId: user?.id || "",
  });

  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState(null);

  // États filtres
  const [filters, setFilters] = useState({
    entrepriseId: "",      // super admin
    utilisateurId: "",     // admin/manager
    typeConge: "",        // admin/manager
    dateDebut: "",
    dateFin: "",
  });

  // ========================
  // Récupération des données
  // ========================
  const fetchData = useCallback(async () => {
    try {
      const [congesRes, usersRes] = await Promise.all([
        api.get(API_ROUTES.CONGES.GET_ALL),
        api.get(API_ROUTES.UTILISATEURS.GET_ALL),
      ]);

      setUsersList(usersRes.data);

      const congesEvents = congesRes.data.map(c => ({
        id: c.id,
        title: `${c.typeConge} (${c.statut})`,
        start: c.dateDebut,
        end: new Date(new Date(c.dateFin).setDate(new Date(c.dateFin).getDate() + 1)), // FullCalendar allDay
        allDay: true,
        extendedProps: {
          utilisateurId: c.utilisateurId,
          entrepriseId: c.entrepriseId,
          statut: c.statut,
          commentaire: c.commentaire,
          dateDebut: c.dateDebut,    // <-- ici
          dateFin: c.dateFin,        // <-- ici
          dateDemande: c.dateDemande,
        },
        color:
          c.statut === "approuve"
            ? "#198754"
            : c.statut === "en_attente"
              ? "#ffc107"
              : "#dc3545",
      }));


      setEvents(congesEvents);
    } catch (err) {
      console.error(err);
      setAlert("Erreur lors du chargement des congés");
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // ========================
  // Filtrage des événements
  // ========================
  const filteredEvents = events.filter(e => {
    if (role === "super_admin" && filters.entrepriseId && e.extendedProps.entrepriseId.toString() !== filters.entrepriseId) return false;
    if (["admin_entreprise", "manager"].includes(role) && filters.utilisateurId && e.extendedProps.utilisateurId.toString() !== filters.utilisateurId) return false;
    if (filters.typeConge && !e.title.startsWith(filters.typeConge)) return false;

    const start = new Date(filters.dateDebut || "1900-01-01");
    const end = new Date(filters.dateFin || "2100-12-31");
    if (e.start < start || e.end > end) return false;

    return true;
  });

  // ========================
  // Gestion du modal
  // ========================
  const handleEventClick = (info) => { setSelectedEvent(info.event); setModalVisible(true); };
  const handleCloseModal = () => { setModalVisible(false); setSelectedEvent(null); };

  // ========================
  // Actions sur congé
  // ========================
  const canModify = ["super_admin", "admin_entreprise", "manager"].includes(role);

  const handleValider = async () => {
    if (!selectedEvent || !canModify) return;
    try { await api.put(API_ROUTES.CONGES.UPDATE(selectedEvent.id), { statut: "approuve" }); fetchData(); handleCloseModal(); }
    catch (err) { setAlert(err.response?.data?.error || "Erreur lors de la validation"); }
  };
  const handleRefuser = async () => {
    if (!selectedEvent || !canModify) return;
    try { await api.put(API_ROUTES.CONGES.UPDATE(selectedEvent.id), { statut: "refuse" }); fetchData(); handleCloseModal(); }
    catch (err) { setAlert(err.response?.data?.error || "Erreur lors du refus"); }
  };
  const handleSupprimer = async () => {
    if (!selectedEvent || !canModify) return;
    try { await api.delete(API_ROUTES.CONGES.DELETE(selectedEvent.id)); fetchData(); handleCloseModal(); }
    catch (err) { setAlert(err.response?.data?.error || "Erreur lors de la suppression"); }
  };

  const handleModifier = () => {
    setEditForm({
      id: selectedEvent.id,
      typeConge: selectedEvent.title.split(" ")[0],
      dateDebut: selectedEvent.extendedProps.dateDebut || selectedEvent.start.toISOString().split("T")[0],
      dateFin: selectedEvent.extendedProps.dateFin || selectedEvent.start.toISOString().split("T")[0],
      commentaire: selectedEvent.extendedProps.commentaire || "",
      utilisateurId: selectedEvent.extendedProps.utilisateurId,
    });
    setModalVisible(false);
    setEditMode(true);
  };


  // ========================
  // Gestion du formulaire création
  // ========================
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.dateDebut || !form.dateFin) {
      setAlert("Veuillez sélectionner les dates !");
      return;
    }
    if (new Date(form.dateFin) < new Date(form.dateDebut)) {
      setAlert("La date de fin doit être après la date de début");
      return;
    }
    try {
      const res = await api.post(API_ROUTES.CONGES.CREATE, form);
      if (res.data.warnings?.length > 0) {
        setAlert(`⚠️ Avertissement : ${res.data.warnings.join(" | ")}`);
      } else {
        setAlert("✅ Congé créé avec succès !");
      }
      setForm({ typeConge: "CP", dateDebut: "", dateFin: "", commentaire: "", utilisateurId: user?.id || "" });
      fetchData();
    } catch (err) {
      console.error(err);
      setAlert(err.response?.data?.error || "Erreur lors de l'enregistrement");
    }
  };

  // ========================
  // Gestion du formulaire modification
  // ========================
  const handleEditChange = (e) => setEditForm({ ...editForm, [e.target.name]: e.target.value });

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editForm.dateDebut || !editForm.dateFin) {
      setAlert("Veuillez sélectionner les dates !");
      return;
    }
    if (new Date(editForm.dateFin) < new Date(editForm.dateDebut)) {
      setAlert("La date de fin doit être après la date de début");
      return;
    }
    try {
      await api.put(API_ROUTES.CONGES.UPDATE(editForm.id), editForm);
      setAlert("✅ Congé modifié avec succès !");
      setEditMode(false);
      setEditForm(null);
      fetchData();
    } catch (err) {
      console.error(err);
      setAlert(err.response?.data?.error || "Erreur lors de la modification");
    }
  };

  // ========================
  // JSX
  // ========================
  return (
    <div className="container py-4">
      <h2>Gestion des congés</h2>

      {alert && (
        <div className={`alert ${alert.startsWith("✅") ? "alert-success" : alert.startsWith("⚠️") ? "alert-warning" : "alert-danger"}`}>
          {alert}
        </div>
      )}

      {/* Filtres */}
      <div className="mb-3 row g-2">
        {role === "super_admin" && (
          <div className="col-md-3">
            <select className="form-select" value={filters.entrepriseId} onChange={e => setFilters({ ...filters, entrepriseId: e.target.value })}>
              <option value="">Toutes les entreprises</option>
              {[...new Map(usersList.map(u => [u.entreprise?.id, u.entreprise])).values()]
                .filter(Boolean)
                .map(ent => <option key={ent.id} value={ent.id}>{ent.nom}</option>)}
            </select>
          </div>
        )}
        {["admin_entreprise", "manager"].includes(role) && (
          <>
            <div className="col-md-3">
              <select className="form-select" value={filters.utilisateurId} onChange={e => setFilters({ ...filters, utilisateurId: e.target.value })}>
                <option value="">Tous les employés</option>
                {usersList.map(u => <option key={u.id} value={u.id}>{u.prenom} {u.nom}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <select className="form-select" value={filters.typeConge} onChange={e => setFilters({ ...filters, typeConge: e.target.value })}>
                <option value="">Tous types</option>
                <option value="CP">CP</option>
                <option value="RTT">RTT</option>
                <option value="Sans solde">Sans solde</option>
                <option value="Maladie">Maladie</option>
                <option value="Maternité">Maternité</option>
                <option value="Paternité">Paternité</option>
              </select>
            </div>
            <div className="col-md-3">
              <input type="date" className="form-control mb-1" value={filters.dateDebut} onChange={e => setFilters({ ...filters, dateDebut: e.target.value })} />
              <input type="date" className="form-control" value={filters.dateFin} onChange={e => setFilters({ ...filters, dateFin: e.target.value })} />
            </div>
          </>
        )}
      </div>

      {/* Calendrier */}
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        locale={frLocale}
        events={filteredEvents}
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
              <p><strong>Type :</strong> {selectedEvent.title}</p>
              <p><strong>Dates :</strong>
                {formatDate(selectedEvent.start, { year: 'numeric', month: 'long', day: 'numeric' })}
                -
                {formatDate(new Date(selectedEvent.end).setDate(new Date(selectedEvent.end).getDate() - 1), { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
              <p><strong>Statut :</strong> {selectedEvent.extendedProps.statut}</p>
              <p><strong>Employé :</strong> {usersList.find(u => u.id === selectedEvent.extendedProps.utilisateurId)?.prenom} {usersList.find(u => u.id === selectedEvent.extendedProps.utilisateurId)?.nom}</p>
              {selectedEvent.extendedProps.commentaire && <p><strong>Commentaire :</strong> {selectedEvent.extendedProps.commentaire}</p>}
              {selectedEvent.extendedProps.dateDemande && <p><strong>Date de demande :</strong> {formatDate(selectedEvent.extendedProps.dateDemande, { year: 'numeric', month: 'long', day: 'numeric' })}</p>}
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          {canModify && (
            <>
              <Button variant="success" onClick={handleValider}>Valider</Button>
              <Button variant="danger" onClick={handleRefuser}>Refuser</Button>
              <Button variant="warning" onClick={handleModifier}>Modifier</Button>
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
            <select name="typeConge" value={form.typeConge} onChange={handleChange} className="form-select">
              <option value="CP">CP</option>
              <option value="RTT">RTT</option>
              <option value="Sans solde">Sans solde</option>
              <option value="Maladie">Maladie</option>
              <option value="Maternité">Maternité</option>
              <option value="Paternité">Paternité</option>
            </select>
          </div>
          <div className="col-md-3">
            <input type="date" name="dateDebut" value={form.dateDebut} onChange={handleChange} className="form-control" required />
          </div>
          <div className="col-md-3">
            <input type="date" name="dateFin" value={form.dateFin} onChange={handleChange} className="form-control" required />
          </div>
          {["super_admin", "admin_entreprise"].includes(role) && (
            <div className="col-md-3">
              <select name="utilisateurId" value={form.utilisateurId} onChange={handleChange} className="form-select">
                {usersList.map(u => <option key={u.id} value={u.id}>{u.prenom} {u.nom}</option>)}
              </select>
            </div>
          )}
          <div className="col-md-9">
            <textarea name="commentaire" value={form.commentaire} onChange={handleChange} className="form-control" placeholder="Commentaire" />
          </div>
          <div className="col-md-3 d-grid">
            <button type="submit" className="btn btn-primary">Créer</button>
          </div>
        </form>
      </div>

      {/* Formulaire modification congé */}
      {editMode && editForm && (
        <div className="mt-4 p-3 bg-warning rounded shadow-sm">
          <h3>Modifier une demande de congé</h3>
          <form className="row g-3" onSubmit={handleEditSubmit}>
            <div className="col-md-3">
              <select name="typeConge" value={editForm.typeConge} onChange={handleEditChange} className="form-select">
                <option value="CP">CP</option>
                <option value="RTT">RTT</option>
                <option value="Sans solde">Sans solde</option>
                <option value="Maladie">Maladie</option>
                <option value="Maternité">Maternité</option>
                <option value="Paternité">Paternité</option>
              </select>
            </div>
            <div className="col-md-3">
              <input type="date" name="dateDebut" value={editForm.dateDebut} onChange={handleEditChange} className="form-control" required />
            </div>
            <div className="col-md-3">
              <input type="date" name="dateFin" value={editForm.dateFin} onChange={handleEditChange} className="form-control" required />
            </div>
            {["super_admin", "admin_entreprise"].includes(role) && (
              <div className="col-md-3">
                <select name="utilisateurId" value={editForm.utilisateurId} onChange={handleEditChange} className="form-select">
                  {usersList.map(u => <option key={u.id} value={u.id}>{u.prenom} {u.nom}</option>)}
                </select>
              </div>
            )}
            <div className="col-md-9">
              <textarea name="commentaire" value={editForm.commentaire} onChange={handleEditChange} className="form-control" placeholder="Commentaire" />
            </div>
            <div className="col-md-6 d-grid">
              <button type="submit" className="btn btn-warning">Enregistrer les modifications</button>
            </div>
            <div className="col-md-6 d-grid">
              <button type="button" className="btn btn-secondary" onClick={() => { setEditMode(false); setEditForm(null); }}>Annuler</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Conge;
