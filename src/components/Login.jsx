import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../axiosConfig";
import API_ROUTES from "../apiRoutes";
import { useAuth } from "../contexts/AuthContext";
import "bootstrap/dist/css/bootstrap.min.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState(null);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur(null);
    setLoading(true);

    try {
      // Login pour récupérer le token
      const res = await api.post(API_ROUTES.AUTH.LOGIN, { email, motDePasse });
      const token = res.data.token;

      // Stocker le token
      localStorage.setItem("token", token);

      // Récupérer les infos utilisateur
      const userRes = await api.get(API_ROUTES.AUTH.ME, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const user = userRes.data;
      localStorage.setItem("user", JSON.stringify(user));

      // Mettre à jour le contexte
      login(user);

      // Redirection
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setErreur(err.response?.data?.error || "Identifiants invalides");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div className="card shadow-lg p-4" style={{ width: "400px" }}>
        <h3 className="text-center mb-4">Connexion</h3>
        {erreur && <div className="alert alert-danger text-center">{erreur}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Mot de passe</label>
            <input
              type="password"
              className="form-control"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-100" disabled={loading}>
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
