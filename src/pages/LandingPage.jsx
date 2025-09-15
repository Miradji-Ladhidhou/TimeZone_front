import React, { useState } from "react";
import { Container, Row, Col, Button, Card, Form, Alert } from "react-bootstrap";
import API_ROUTES from "../apiRoutes";

const LandingPage = () => {
  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    entreprise: "",
    numeroSiret: "",
    adresseEntreprise: "",
    pays: "",
    message: ""
  });

  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validation simple
    if (!/^\d{14}$/.test(formData.numeroSiret)) {
      setError("Numéro SIRET invalide (14 chiffres).");
      return;
    }

    if (!/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(formData.email)) {
      setError("Email invalide.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(API_ROUTES.DEMANDE_COMPTE.CREATE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Erreur lors de l'envoi");

      setSubmitted(true);
      setFormData({
        nom: "",
        prenom: "",
        email: "",
        entreprise: "",
        numeroSiret: "",
        adresseEntreprise: "",
        pays: "",
        message: ""
      });
    } catch (err) {
      console.error(err);
      setError("Impossible d’envoyer la demande, réessayez plus tard.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-primary text-white text-center py-5">
        <Container>
          <h1 className="fw-bold display-5 d-md-none">TimeZone SaaS</h1>
          <h1 className="fw-bold display-3 d-none d-md-block">TimeZone SaaS</h1>
          <p className="lead mt-3">
            Gérez facilement <strong>congés</strong>, <strong>jours fériés</strong> et <strong>horaires</strong> de vos équipes.
          </p>
          <div className="d-flex flex-column flex-sm-row justify-content-center mt-3">
            <Button href="/login" variant="outline-light" size="lg" className="w-100 w-sm-auto mb-2 mb-sm-0 me-sm-3">
              🔑 Connexion
            </Button>
            <Button href="#demande" variant="light" size="lg" className="w-100 w-sm-auto">
              📩 Pas de compte ? Faire une demande
            </Button>
          </div>
        </Container>
      </section>

      {/* Features Section */}
      <section className="py-5">
        <Container>
          <h2 className="text-center mb-5 fw-bold">Fonctionnalités principales</h2>
          <Row className="g-4">
            <Col xs={12} md={4}>
              <Card className="h-100 shadow-sm border-0 text-center text-md-start">
                <Card.Body>
                  <Card.Title className="fw-bold">📅 Gestion des congés</Card.Title>
                  <Card.Text>
                    Créez, validez et suivez les demandes via un <strong>calendrier interactif</strong>.
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={12} md={4}>
              <Card className="h-100 shadow-sm border-0 text-center text-md-start">
                <Card.Body>
                  <Card.Title className="fw-bold">🎉 Jours fériés & dates bloquées</Card.Title>
                  <Card.Text>
                    Configurez facilement les <strong>jours fériés</strong> et bloquez certaines dates.
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={12} md={4}>
              <Card className="h-100 shadow-sm border-0 text-center text-md-start">
                <Card.Body>
                  <Card.Title className="fw-bold">📊 Tableau de bord</Card.Title>
                  <Card.Text>
                    Visualisez en temps réel les <strong>statistiques clés</strong> de votre équipe.
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Guide Section */}
      <section className="bg-light py-5">
        <Container>
          <h2 className="text-center mb-5 fw-bold">Comment ça marche ?</h2>
          <Row className="g-4 text-center text-md-start">
            <Col xs={12} md={4}>
              <Card className="h-100 shadow-sm border-0">
                <Card.Body>
                  <Card.Title className="fw-bold">1️⃣ Vous faites une demande</Card.Title>
                  <Card.Text>
                    Remplissez simplement le <strong>formulaire en ligne</strong>.
                    Nous créons votre espace entreprise et configurons votre accès.
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={12} md={4}>
              <Card className="h-100 shadow-sm border-0">
                <Card.Body>
                  <Card.Title className="fw-bold">2️⃣ Vous configurez votre équipe</Card.Title>
                  <Card.Text>
                    Depuis votre tableau de bord, vous <strong>ajoutez vos collaborateurs</strong>
                    et définissez vos règles (jours fériés, types de congés, etc.).
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={12} md={4}>
              <Card className="h-100 shadow-sm border-0">
                <Card.Body>
                  <Card.Title className="fw-bold">3️⃣ Chacun utilise l’application</Card.Title>
                  <Card.Text>
                    Vos salariés accèdent à leur compte pour <strong>poser des congés</strong>,
                    suivre leurs soldes et recevoir des validations en temps réel.
                  </Card.Text>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </section>

      {/* Demande de compte */}
      <section id="demande" className="py-5">
        <Container>
          <h2 className="text-center mb-4 fw-bold">Demande de création de compte</h2>
          <p className="text-center mb-4">
            Remplissez le formulaire ci-dessous. Votre demande sera transmise à notre équipe.
          </p>

          {submitted ? (
            <Alert variant="success" className="text-center">
              ✅ Votre demande a bien été envoyée. Nous vous contacterons rapidement.
            </Alert>
          ) : (
            <>
              {error && <Alert variant="danger" className="text-center">{error}</Alert>}
              <Form onSubmit={handleSubmit} className="mx-auto" style={{ maxWidth: "600px" }}>
                <Row className="mb-3">
                  <Col xs={12} md={6}>
                    <Form.Group controlId="nom">
                      <Form.Label>Nom</Form.Label>
                      <Form.Control type="text" name="nom" value={formData.nom} onChange={handleChange} required />
                    </Form.Group>
                  </Col>
                  <Col xs={12} md={6}>
                    <Form.Group controlId="prenom">
                      <Form.Label>Prénom</Form.Label>
                      <Form.Control type="text" name="prenom" value={formData.prenom} onChange={handleChange} required />
                    </Form.Group>
                  </Col>
                </Row>
                <Form.Group controlId="email" className="mb-3">
                  <Form.Label>Email professionnel</Form.Label>
                  <Form.Control type="email" name="email" value={formData.email} onChange={handleChange} required />
                </Form.Group>
                <Form.Group controlId="entreprise" className="mb-3">
                  <Form.Label>Nom de l’entreprise</Form.Label>
                  <Form.Control type="text" name="entreprise" value={formData.entreprise} onChange={handleChange} required />
                </Form.Group>
                <Form.Group controlId="numeroSiret" className="mb-3">
                  <Form.Label>Numéro SIRET</Form.Label>
                  <Form.Control type="text" name="numeroSiret" value={formData.numeroSiret} onChange={handleChange} required />
                </Form.Group>
                <Form.Group controlId="adresseEntreprise" className="mb-3">
                  <Form.Label>Adresse de l’entreprise</Form.Label>
                  <Form.Control type="text" name="adresseEntreprise" value={formData.adresseEntreprise} onChange={handleChange} required />
                </Form.Group>
                <Form.Group controlId="pays" className="mb-3">
                  <Form.Label>Pays</Form.Label>
                  <Form.Control type="text" name="pays" value={formData.pays} onChange={handleChange} required />
                </Form.Group>
                <Form.Group controlId="message" className="mb-4">
                  <Form.Label>Message (optionnel)</Form.Label>
                  <Form.Control as="textarea" rows={3} name="message" value={formData.message} onChange={handleChange} />
                </Form.Group>
                <div className="text-center">
                  <Button type="submit" variant="primary" size="lg" className="w-100 w-sm-auto" disabled={loading}>
                    {loading ? "Envoi..." : "📩 Envoyer la demande"}
                  </Button>
                </div>
              </Form>
            </>
          )}
        </Container>
      </section>

      {/* Footer */}
      <footer className="bg-dark text-white py-4">
        <Container>
          <Row className="text-center text-md-start">
            <Col xs={12} md={6}>
              <p className="mb-0">&copy; {new Date().getFullYear()} TimeZone SaaS</p>
              <small>Tous droits réservés.</small>
            </Col>
            <Col xs={12} md={6} className="mt-3 mt-md-0 text-center text-md-end">
              <a href="/login" className="text-white me-3 d-block d-md-inline">Connexion</a>
              <a href="#demande" className="text-white d-block d-md-inline">Demande de compte</a>
            </Col>
          </Row>
        </Container>
      </footer>
    </div>
  );
};

export default LandingPage;
