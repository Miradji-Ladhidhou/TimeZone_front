const API_ROUTES = {
  // Authentification
  AUTH: {
    LOGIN: "/auth/login",               // Connexion
    ME: "/auth/me",                     // Récupérer l'utilisateur connecté
    CHANGE_PASSWORD: "/auth/change-password", // Changement de mot de passe
    RESET_PASSWORD: "/auth/reset-password",   // Réinitialisation mot de passe (admin)
  },

  // Utilisateurs
  UTILISATEURS: {
    GET_ALL: "/utilisateurs",                  // Liste de tous les utilisateurs
    GET_BY_ID: (id) => `/utilisateurs/${id}`,  // Détail utilisateur par ID
    CREATE: "/utilisateurs",                   // Création utilisateur
    UPDATE: (id) => `/utilisateurs/${id}`,    // Mise à jour utilisateur
    DELETE: (id) => `/utilisateurs/${id}`,    // Suppression utilisateur
    UPDATE_ME: "/utilisateurs/me",              // Mise à jour de ses propres infos
  },

  // Congés
  CONGES: {
    GET_ALL: "/conges",                        // Liste de tous les congés
    CREATE: "/conges",                         // Création d’un congé
    GET_MES: "/conges/mes-conges",             // Liste des congés de l’employé connecté
    GET_ALERTES: "/conges/alertes",            // Alertes pour manager/admin
    GET_BY_ID: (id) => `/conges/${id}`,        // Récupérer un congé par ID
    UPDATE: (id) => `/conges/${id}`,           // Mise à jour d’un congé
    DELETE: (id) => `/conges/${id}`,           // Suppression d’un congé
    GET_SOLDE: (userId) => `/conges/soldes/${userId}`, // Solde des congés pour un utilisateur
    EXPORT_PDF: "/conges/export-pdf",          // Exportation des congés en PDF
  },

  // Dates bloquées
  DATES_BLOQUEES: {
    GET_ALL: "/dates-bloquees",                // Liste des dates bloquées
    CREATE: "/dates-bloquees",                 // Création d’une date bloquée
    GET_BY_ID: (id) => `/dates-bloquees/${id}`,// Récupérer une date bloquée par ID
    UPDATE: (id) => `/dates-bloquees/${id}`,  // Mise à jour d’une date bloquée
    DELETE: (id) => `/dates-bloquees/${id}`,  // Suppression d’une date bloquée
  },

  // Demandes entreprise
  DEMANDES_ENTREPRISE: {
    CREATE: "/demandes-entreprise",            // Envoyer une demande de création de compte entreprise
  },

  // Entreprises
  ENTREPRISES: {
    CREATE: "/entreprises",                     // Création entreprise (POST)
    GET_ALL: "/entreprises",                    // Liste entreprises (GET)
    GET_ONE: (id) => `/entreprises/${id}`,     // Détail entreprise par ID
    UPDATE: (id) => `/entreprises/${id}`,      // Mise à jour entreprise (PUT)
    DELETE: (id) => `/entreprises/${id}`,      // Suppression entreprise (DELETE)
  },

  // Horaires de travail
  HORAIRES: {
    CREATE: "/horaires",                        // Création d’un horaire (POST)
    GET_ALL: "/horaires",                       // Liste des horaires (GET)
    GET_ONE: (id) => `/horaires/${id}`,        // Détail d’un horaire par ID
    UPDATE: (id) => `/horaires/${id}`,         // Mise à jour d’un horaire
    DELETE: (id) => `/horaires/${id}`,         // Suppression d’un horaire
  },

  // Jours fériés
  JOURS_FERIES: {
    GET_ALL: "/jours-feries",                   // Liste de tous les jours fériés
    CREATE: "/jours-feries",                    // Création d’un jour férié
    GET_ONE: (id) => `/jours-feries/${id}`,    // Détail d’un jour férié par ID
    UPDATE: (id) => `/jours-feries/${id}`,     // Mise à jour d’un jour férié
    DELETE: (id) => `/jours-feries/${id}`,     // Suppression d’un jour férié
  },

  // Logs d’action
  LOGS: {
    CREATE: "/logs",                            // Création d’un log
    GET_ALL: "/logs",                           // Liste de tous les logs
    GET_ONE: (id) => `/logs/${id}`,            // Détail d’un log par ID
  },

  // Notifications
  NOTIFICATIONS: {
    CREATE: "/notifications",                   // Création d’une notification
    GET_BY_USER: (userId) => `/notifications/${userId}`, // Notifications d’un utilisateur
    MARK_AS_READ: (id) => `/notifications/${id}/read`,   // Marquer notification comme lue
  },

  // Pointages
  POINTAGES: {
    GET_ALL: "/pointages",                       // Liste de tous les pointages
    CREATE: "/pointages",                        // Création d’un pointage
    GET_BY_ID: (id) => `/pointages/${id}`,      // Récupérer un pointage par ID
    UPDATE: (id) => `/pointages/${id}`,         // Mise à jour d’un pointage
    DELETE: (id) => `/pointages/${id}`,         // Suppression d’un pointage
  },

  // Règles heures supplémentaires
  REGLES_HEURES_SUPP: {
    GET_ALL: "/regles-heures-supp",             // Liste de toutes les règles
    CREATE: "/regles-heures-supp",              // Création d’une règle
    GET_BY_ID: (id) => `/regles-heures-supp/${id}`, // Détail d’une règle par ID
    UPDATE: (id) => `/regles-heures-supp/${id}`,    // Mise à jour d’une règle
    DELETE: (id) => `/regles-heures-supp/${id}`,    // Suppression d’une règle
  },

  // Solde congé
  SOLDE_CONGE: {
    GET_ME: "/solde/me",                         // Solde de l’utilisateur connecté
    UPDATE: "/solde",                            // Mise à jour solde (admin)
    DELETE: (utilisateurId, typeConge) => `/solde/${utilisateurId}/${typeConge}`, // Supprimer un type de congé
  },
};

export default API_ROUTES;
