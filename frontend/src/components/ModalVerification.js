import React, { useState, useEffect } from "react";
import axios from "../lib/axiosInstance";

export default function ModalVerification({ stagiaire, onClose, onUpdate }) {
  const [docs, setDocs] = useState({
    convocationReçue: false,
    rapportReçu: false,
    fichePresenceReçue: false,
    copieCINReçue: false,
    appreciationReçue: false,
  });
  const [attestationExists, setAttestationExists] = useState(false);

  useEffect(() => {
    if (!stagiaire) return;

    axios
      .get(`http://localhost:8080/api/attestations/${stagiaire.idStagiaire}`)
      .then((res) => {
        if (res.data) {
          setDocs({
            convocationReçue: res.data.convocationReçue,
            rapportReçu: res.data.rapportReçu,
            fichePresenceReçue: res.data.fichePresenceReçue,
            copieCINReçue: res.data.copieCINReçue,
            appreciationReçue: res.data.appreciationReçue,
          });
          setAttestationExists(true);
        }
      })
      .catch(() => {
        setAttestationExists(false);
      });
  }, [stagiaire]);

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setDocs((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const saveDocumentsStatus = () => {
    axios
      .post(
        `http://localhost:8080/api/attestations/verifier/${stagiaire.idStagiaire}`,
        docs
      )
      .then(() => {
        if (onUpdate) onUpdate();
        onClose();
      })
      .catch(() => alert("Erreur lors de la sauvegarde"));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4 text-gray-800">
          Vérification des documents
        </h2>
        <p className="mb-4 text-sm text-gray-600">
          Pour <span className="font-medium">{stagiaire.nom} {stagiaire.prenom}</span>
        </p>

        <div className="space-y-3">
          <Checkbox
            name="convocationReçue"
            label="Convocation de stage"
            checked={docs.convocationReçue}
            onChange={handleCheckboxChange}
          />
          <Checkbox
            name="rapportReçu"
            label="Rapport de stage"
            checked={docs.rapportReçu}
            onChange={handleCheckboxChange}
          />
          <Checkbox
            name="fichePresenceReçue"
            label="Fiche de présence"
            checked={docs.fichePresenceReçue}
            onChange={handleCheckboxChange}
          />
          <Checkbox
            name="copieCINReçue"
            label="Copie de la CIN"
            checked={docs.copieCINReçue}
            onChange={handleCheckboxChange}
          />
          <Checkbox
            name="appreciationReçue"
            label="Fichier d’appréciation du stage"
            checked={docs.appreciationReçue}
            onChange={handleCheckboxChange}
          />
        </div>

        <div className="flex justify-end mt-6 space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 transition"
          >
            Fermer
          </button>
          <button
            onClick={saveDocumentsStatus}
            className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white font-medium transition"
          >
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  );
}

// مكون بسيط للـ Checkbox مع التنسيق
function Checkbox({ name, label, checked, onChange }) {
  return (
    <label className="flex items-center gap-3 text-sm text-gray-700">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={onChange}
        className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
      />
      {label}
    </label>
  );
}
