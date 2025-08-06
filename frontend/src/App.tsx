import React from 'react';
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import DashboardAdmin from "./pages/dashboard/admin";
import DashboardResponsable from "./pages/dashboard/responsable";
import ListeUtilisateurs from "./pages/utilisateurs/ListeUtilisateurs";
import AjouterUtilisateur from "./pages/utilisateurs/AjouterUtilisateur"
import ModifierUtilisateur from "./pages/utilisateurs/ModifierUtilisateur"
import ListeEcoles from "./pages/ecoles/ListeEcoles";
import AjouterEcole from "./pages/ecoles/AjouterEcole";
import ModifierEcole from "./pages/ecoles/ModifierEcole";
import { useState, useEffect } from "react";
import ListeAffectations from "./pages/affectations/ListeAffectations";
import AjouterAffectation from "./pages/affectations/AjouterAffectation";
import ModifierAffectation from "./pages/affectations/ModifierAffectation";
import ListeStagiaires from "./pages/Stagiaires/ListeStagiaires";
import AjouterStagiaire from "./pages/Stagiaires/AjouterStagiaires";
import ModifierStagiaire from "./pages/Stagiaires/ModifierStagiaire";
import ChoixDocument from "./pages/documents/ChoixDocument";
import ListeConvocations from "./pages/documents/Convocations/ListeConvocations";
import ListeAttestations from "./pages/documents/attestations/ListeAttestations";
import ListeRemuneration from "./pages/documents/remunerations/ListeRemuneration";
import DetailStagiaire from "./pages/Stagiaires/DetailStagiaire";


function App() {
    const [currentUser, setCurrentUser] = useState(null);

      useEffect(() => {
        const storedUser = localStorage.getItem("utilisateur");
        if (storedUser) {
          setCurrentUser(JSON.parse(storedUser));
        }
      }, []);
  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/dashboard/admin" element={<DashboardAdmin />} />
        <Route path="/dashboard/responsable" element={<DashboardResponsable />} />
        <Route path="/utilisateurs/ListeUtilisateurs" element={<ListeUtilisateurs />} />
        <Route path="/dashboard/utilisateurs/ajouter" element={<AjouterUtilisateur />} />
        <Route path="/dashboard/utilisateurs/modifier/:id" element={<ModifierUtilisateur />} />
        <Route path="/ecoles/ListeEcoles" element={<ListeEcoles />} />
        <Route path="/ecoles/AjouterEcole" element={<AjouterEcole />} />
        <Route path="/ecoles/ModifierEcole/:idEcole" element={<ModifierEcole />} />
        <Route path="/affectations/ListeAffectations" element={<ListeAffectations/>} />
        <Route path="/affectations/AjouterAffectation" element={<AjouterAffectation/>} />
        <Route path="/affectations/ModifierAffectation/:idAffectation" element={<ModifierAffectation/>} />
        <Route path="/Stagiaires/AjouterStagiaire" element={<AjouterStagiaire/>} />
        <Route path="/dashboard/stagiaires" element={<ListeStagiaires />} />
        <Route path="/dashboard/stagiaires/ajouter" element={<AjouterStagiaire />} />
        <Route path="/dashboard/stagiaires/modifier/:id" element={<ModifierStagiaire />} />
        <Route path="/documents/ChoixDocument" element={<ChoixDocument currentUser={currentUser} />} />
        <Route path="/documents/convocations" element={<ListeConvocations  />} />
        <Route path="/documents/attestations" element={<ListeAttestations  />} />
        <Route path="/documents/remunerations" element={<ListeRemuneration  />} />
        <Route path="/dashboard/stagiaires/detail/:id" element={<DetailStagiaire />} />



      </Routes>
    </div>
  );
}

export default App;
