import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../../../lib/axiosInstance";
import Layout from "../../../components/Layout";
import StatCard from "../../../components/StatCard";
import OCP_LOGO from '../../../assets/ocp.png';

import {
  Card, CardHeader, CardTitle, CardContent
} from "../../../components/ui/card";
import {
  Table, TableHeader, TableRow, TableCell, TableBody, TableHead
} from "../../../components/ui/table";
import {
  FileText,
  Download,
  Search,
  Filter,
  Users,
  DollarSign,
  TrendingUp,
  Calendar,
  CheckSquare,
  RefreshCw,
  Building2
} from "lucide-react";
import jsPDF from "jspdf";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

// Logo OCP en base64 (vous devrez remplacer par le vrai logo encodé)
const OCP_LOGO_BASE64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="; // Placeholder

export default function ListeRemuneration() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [remunerations, setRemunerations] = useState([]);
  const [selectedRemunerations, setSelectedRemunerations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPeriode, setFilterPeriode] = useState("tous");
  const [filtreTelecharges, setFiltreTelecharges] = useState("tous");
  const [filterEcole, setFilterEcole] = useState("");
  const [filterVille, setFilterVille] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Statistiques dynamiques
  const stats = useMemo(() => {
    const total = remunerations.length;
    const montantTotal = remunerations.reduce((sum, r) => sum + (r.montantTotal || 0), 0);
    const telecharges = remunerations.filter(r => r.nombreTelechargements > 0).length;
    const nonTelecharges = total - telecharges;
    const totalTelechargements = remunerations.reduce((sum, r) => sum + (r.nombreTelechargements || 0), 0);
    const stagiairesUniques = new Set(remunerations.map(r => r.stagiaire?.cin).filter(Boolean)).size;
    const ecolesUniques = new Set(remunerations.map(r => r.stagiaire?.ecole?.nomEcole).filter(Boolean)).size;

    return {
      total,
      montantTotal,
      telecharges,
      nonTelecharges,
      totalTelechargements,
      stagiaires: stagiairesUniques,
      ecoles: ecolesUniques
    };
  }, [remunerations]);

  // Liste des écoles pour le filtre
  const listeEcoles = useMemo(() => {
    const setEcoles = new Set();
    remunerations.forEach(r => {
      if (r.stagiaire?.ecole?.nomEcole) setEcoles.add(r.stagiaire.ecole.nomEcole);
    });
    return Array.from(setEcoles).sort();
  }, [remunerations]);

  // Liste des villes pour le filtre
  const listeVilles = useMemo(() => {
    const setVilles = new Set();
    remunerations.forEach(r => {
      if (r.stagiaire?.ecole?.ville) setVilles.add(r.stagiaire.ecole.ville);
    });
    return Array.from(setVilles).sort();
  }, [remunerations]);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("utilisateur"));
    setCurrentUser(user);
    fetchRemunerations();
  }, []);

  const fetchRemunerations = async () => {
    try {
      setLoading(true);
      const response = await axios.get("/api/remunerations");
      setRemunerations(response.data);
    } catch (error) {
      console.error("Erreur lors du chargement des rémunérations", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchRemunerations();
    setRefreshing(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("utilisateur");
    navigate("/");
  };

  const generateRemunerationPDF = (remuneration) => {
      if (!remuneration || !remuneration.stagiaire) return;

      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;
      const stagiaire = remuneration.stagiaire;

      // =============== LOGO OCP ===============
      try {
          doc.addImage(OCP_LOGO, 'PNG', 15, 15, 40, 20);
      } catch (error) {
          // Fallback si le logo n'est pas disponible
          doc.setFontSize(16);
          doc.setFont("helvetica", "bold");
          doc.setTextColor(0, 128, 0);
          doc.text("OCP", 15, 35);
      }

      // =============== EN-TÊTE SOUS LE LOGO ===============
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(0, 0, 0);
      doc.text("Strategic Business Unit – Mining", 15, 40);
      doc.text("Khouribga Integrated Platform", 15, 45);
      doc.text("Direction Capital Humain", 15, 50);

      // =============== DATE (HAUT DROITE) ===============
      const currentDate = new Date().toLocaleDateString('fr-FR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
      });
      doc.text(`Khouribga, le ${currentDate}`, pageWidth - 15, 60, { align: 'right' });

      // =============== RÉFÉRENCE ===============
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("MIK/H/M", 15, 70);

      // =============== SAISIE ===============
      let yPos = 79;

      doc.setFontSize(13);
      doc.setFont("helvetica", "normal");
      doc.text("SAISIE :", 25, yPos);

      // =============== TITRE PRINCIPAL ===============
      yPos += 10;
      doc.setFontSize(13);
      doc.setFont("helvetica", "bold");
      const idRemuneration = remuneration.id || Math.floor(Math.random() * 1000);
      const titre = `MANDAT DE PAIEMENT N° :${idRemuneration}`;
      const titreWidth = doc.getTextWidth(titre);
      const titreX = (pageWidth - titreWidth) / 2;
      doc.text(titre, titreX, yPos);
      // Ligne de soulignement du titre
      doc.setLineWidth(0.5);
      doc.line(titreX, 90.5, titreX + titreWidth, 90.5);

      // =============== OBJET ===============
      yPos += 25;
      doc.setFontSize(12);
      // Écriture de "OBJET"
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      const objetX = 20;
      const objetY = yPos; // مثلاً 110
      doc.text("OBJET", objetX, objetY);

      // Calcul de la largeur ديال "OBJET"
      const titreWidth1 = doc.getTextWidth("OBJET");

      // رسم السطر تحت OBJET (مثلاً 2 وحدات أسفل)
      const lineY = objetY +0.5;
      doc.setLineWidth(0.5);
      doc.line(objetX, lineY, objetX + titreWidth1, lineY);

      doc.setFont("helvetica", "bold");
      doc.text(": Indemnité de Stage", 35, yPos);

      // =============== BÉNÉFICIAIRE ===============
      yPos += 15;
      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");

      // Déterminer le titre selon le sexe
      let titrePersonne = "M.";
      if (stagiaire.sexe === 'F' || stagiaire.sexe?.toString().toUpperCase() === 'F') {
          titrePersonne = "Mme";
      }

      const nomComplet = `${stagiaire.nom || ''} ${stagiaire.prenom || ''}`.trim();
      const beneficiaireText = `Nous vous prions de procéder au paiement du mandat ci-après à ${titrePersonne} ${nomComplet} CNIE : ${stagiaire.cin || 'N/A'} et ce par mise à disposition`;

      doc.text(beneficiaireText, 15, yPos, {
        maxWidth: pageWidth - 30,
        lineHeightFactor: 1.6, // ← زيد نقص باش تلقى المسافة اللي عجباك
      });

      // =============== TABLEAU ===============
      yPos += 15;
      const tableX = 20;
      const tableY = yPos;
      const tableWidth = pageWidth - 40;
      const rowHeight = 10;
      const colWidths = [70, 30, 30, 40]; // Largeurs des colonnes

      // En-têtes du tableau
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");

      // Dessiner les bordures du tableau
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.3);

      // Ligne horizontale du haut
      doc.line(tableX, tableY, tableX + tableWidth, tableY);

      // En-têtes
      let currentX = tableX;

      // DÉTAIL
      doc.rect(currentX, tableY, colWidths[0], rowHeight);
      doc.text("DÉTAIL", currentX + 30, tableY + 6);
      currentX += colWidths[0];


      // IMPUTATION
      doc.rect(currentX, tableY, colWidths[1], rowHeight);
      doc.text("IMPUTATION", currentX + 5, tableY + 6);
      currentX += colWidths[1];

      // RETENUES
      doc.rect(currentX, tableY, colWidths[2], rowHeight);
      doc.text("RETENUES", currentX + 5, tableY + 6);
      currentX += colWidths[2];

      // PAIEMENTS
      doc.rect(currentX, tableY, colWidths[3], rowHeight);
      doc.text("PAIEMENTS", currentX + 5, tableY + 6);

      // Ligne "Net à payer"
      const montantTotal = remuneration.montantTotal || 0;
      yPos += rowHeight;
      currentX = tableX;

      doc.setFont("helvetica", "bold");
      doc.rect(currentX, yPos, colWidths[0], rowHeight);
      doc.text("Indemnité de Stage", currentX + 5, yPos + 6);
      currentX += colWidths[0];

      doc.rect(currentX, yPos, colWidths[1], rowHeight);
      currentX += colWidths[1];

      doc.rect(currentX, yPos, colWidths[2], rowHeight);
      currentX += colWidths[2];

      // Montant Net (نفس المبلغ هنا كمثال، يمكن يتبدل)
      doc.rect(currentX, yPos, colWidths[3], rowHeight);
      doc.text(`${montantTotal}`, currentX + 5, yPos + 6);

      // Ligne "Total"
      yPos += rowHeight;
      currentX = tableX;

      doc.setFont("helvetica", "bold");
      doc.rect(currentX, yPos, colWidths[0], rowHeight);
      doc.text("Total", currentX + 5, yPos + 6);
      currentX += colWidths[0];

      // Cases vides pour imputation et retenues
      doc.rect(currentX, yPos, colWidths[1], rowHeight);
      currentX += colWidths[1];
      doc.rect(currentX, yPos, colWidths[2], rowHeight);
      currentX += colWidths[2];

      // Montant total
      doc.rect(currentX, yPos, colWidths[3], rowHeight);
      doc.text(`${montantTotal}`, currentX + 5, yPos + 6);

      // Ligne "Net à payer"
      yPos += rowHeight;
      doc.rect(tableX, yPos, tableWidth - colWidths[3], rowHeight);
      doc.text("Net à payer", tableX + 65, yPos + 6);

      doc.rect(tableX + tableWidth - colWidths[3], yPos, colWidths[3], rowHeight);
      doc.text(`${montantTotal}`, tableX + tableWidth - colWidths[3] + 5, yPos + 6);

      // =============== MONTANT EN LETTRES ===============
      yPos += 20;
      doc.setFont("helvetica", "normal");

      const nombreEnLettres = (n) => {
        const unités = ["", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf"];
        const dixVingt = ["dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
        const dizaines = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante"];

        if (n < 10) return unités[n];
        if (n < 20) return dixVingt[n - 10];
        if (n < 70) {
          const d = Math.floor(n / 10);
          const u = n % 10;
          return dizaines[d] + (u === 1 ? "-et-un" : (u > 0 ? "-" + unités[u] : ""));
        }
        if (n < 80) {
          const u = n % 20;
          return "soixante" + (u > 0 ? "-" + nombreEnLettres(u) : "");
        }
        if (n < 100) {
          const u = n % 20;
          return "quatre-vingt" + (u > 0 ? "-" + nombreEnLettres(u) : "");
        }
        if (n < 1000) {
          const h = Math.floor(n / 100);
          const rest = n % 100;
          return (h > 1 ? unités[h] + "-cent" : "cent") + (rest > 0 ? "-" + nombreEnLettres(rest) : "");
        }
        if (n < 10000) {
          const th = Math.floor(n / 1000);
          const rest = n % 1000;
          return (th > 1 ? unités[th] + "-mille" : "mille") + (rest > 0 ? "-" + nombreEnLettres(rest) : "");
        }

        return n.toString();
      };
      const montantEnLettres = nombreEnLettres(montantTotal);
      doc.text(`Le présent mandat est certifié et arrêté à la somme de : ${montantEnLettres} dirhams`, 15, yPos);


      // =============== SIGNATURES ===============
      yPos += 20;

      // Colonne gauche - Responsable Support RH
      doc.setFont("helvetica", "bold");

      doc.text("Conforme à l'engagement", 21, yPos);
      doc.text("Le Responsable Support RH", 20, yPos + 5);

      // Colonne droite - Bon à Payer
      doc.setFont("helvetica", "bold");
      doc.text("Bon à Payer", pageWidth - 60, yPos-0.5);
      doc.text("Par délégation du Président Directeur", pageWidth - 80, yPos + 4.5);
      doc.text("Général,", pageWidth - 57, yPos + 8.5);
      // =============== SAUVEGARDE ===============
      const nomFichier = `Mandat_Paiement_${stagiaire.cin || idRemuneration}_${currentDate.replace(/\//g, '-')}.pdf`;
      doc.save(nomFichier);

      // =============== MISE À JOUR DU COMPTEUR ===============
      if (remuneration.id) {
          axios.post(`/api/remunerations/increment/${remuneration.id}`)
              .then(() => {
                  console.log("Téléchargement enregistré avec succès");
                  if (typeof fetchRemunerations === 'function') {
                      fetchRemunerations();
                  }
              })
              .catch((error) => {
                  console.error("Erreur lors de l'incrémentation des téléchargements:", error);
              });
      }

      return doc;
  };

  const generateMultiplePDF = (selectedList) => {
    if (selectedList.length === 0) return;

    const doc = new jsPDF();

    selectedList.forEach((remuneration, index) => {
      if (index > 0) doc.addPage();

      const stagiaire = remuneration.stagiaire;
      if (!stagiaire) return;

      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;

      // =============== LOGO OCP ===============
            try {
                doc.addImage(OCP_LOGO, 'PNG', 15, 15, 40, 20);
            } catch (error) {
                // Fallback si le logo n'est pas disponible
                doc.setFontSize(16);
                doc.setFont("helvetica", "bold");
                doc.setTextColor(0, 128, 0);
                doc.text("OCP", 15, 35);
            }

            // =============== EN-TÊTE SOUS LE LOGO ===============
            doc.setFontSize(10);
            doc.setFont("helvetica", "bold");
            doc.setTextColor(0, 0, 0);
            doc.text("Strategic Business Unit – Mining", 15, 40);
            doc.text("Khouribga Integrated Platform", 15, 45);
            doc.text("Direction Capital Humain", 15, 50);

            // =============== DATE (HAUT DROITE) ===============
            const currentDate = new Date().toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
            doc.text(`Khouribga, le ${currentDate}`, pageWidth - 15, 60, { align: 'right' });

            // =============== RÉFÉRENCE ===============
            doc.setFontSize(11);
            doc.setFont("helvetica", "bold");
            doc.text("MIK/H/M", 15, 70);

            // =============== SAISIE ===============
            let yPos = 79;

            doc.setFontSize(13);
            doc.setFont("helvetica", "normal");
            doc.text("SAISIE :", 25, yPos);

            // =============== TITRE PRINCIPAL ===============
            yPos += 10;
            doc.setFontSize(13);
            doc.setFont("helvetica", "bold");
            const idRemuneration = remuneration.id || Math.floor(Math.random() * 1000);
            const titre = `MANDAT DE PAIEMENT N° :${idRemuneration}`;
            const titreWidth = doc.getTextWidth(titre);
            const titreX = (pageWidth - titreWidth) / 2;
            doc.text(titre, titreX, yPos);
            // Ligne de soulignement du titre
            doc.setLineWidth(0.5);
            doc.line(titreX, 90.5, titreX + titreWidth, 90.5);

            // =============== OBJET ===============
            yPos += 25;
            doc.setFontSize(12);
            // Écriture de "OBJET"
            doc.setFont("helvetica", "bold");
            doc.setFontSize(12);
            const objetX = 20;
            const objetY = yPos; // مثلاً 110
            doc.text("OBJET", objetX, objetY);

            // Calcul de la largeur ديال "OBJET"
            const titreWidth1 = doc.getTextWidth("OBJET");

            // رسم السطر تحت OBJET (مثلاً 2 وحدات أسفل)
            const lineY = objetY +0.5;
            doc.setLineWidth(0.5);
            doc.line(objetX, lineY, objetX + titreWidth1, lineY);

            doc.setFont("helvetica", "bold");
            doc.text(": Indemnité de Stage", 35, yPos);

            // =============== BÉNÉFICIAIRE ===============
            yPos += 15;
            doc.setFontSize(12);
            doc.setFont("helvetica", "normal");

            // Déterminer le titre selon le sexe
            let titrePersonne = "M.";
            if (stagiaire.sexe === 'F' || stagiaire.sexe?.toString().toUpperCase() === 'F') {
                titrePersonne = "Mme";
            }

            const nomComplet = `${stagiaire.nom || ''} ${stagiaire.prenom || ''}`.trim();
            const beneficiaireText = `Nous vous prions de procéder au paiement du mandat ci-après à ${titrePersonne} ${nomComplet} CNIE : ${stagiaire.cin || 'N/A'} et ce par mise à disposition`;

            doc.text(beneficiaireText, 15, yPos, {
              maxWidth: pageWidth - 30,
              lineHeightFactor: 1.6, // ← زيد نقص باش تلقى المسافة اللي عجباك
            });

            // =============== TABLEAU ===============
            yPos += 15;
            const tableX = 20;
            const tableY = yPos;
            const tableWidth = pageWidth - 40;
            const rowHeight = 10;
            const colWidths = [70, 30, 30, 40]; // Largeurs des colonnes

            // En-têtes du tableau
            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");

            // Dessiner les bordures du tableau
            doc.setDrawColor(0, 0, 0);
            doc.setLineWidth(0.3);

            // Ligne horizontale du haut
            doc.line(tableX, tableY, tableX + tableWidth, tableY);

            // En-têtes
            let currentX = tableX;

            // DÉTAIL
            doc.rect(currentX, tableY, colWidths[0], rowHeight);
            doc.text("DÉTAIL", currentX + 30, tableY + 6);
            currentX += colWidths[0];


            // IMPUTATION
            doc.rect(currentX, tableY, colWidths[1], rowHeight);
            doc.text("IMPUTATION", currentX + 5, tableY + 6);
            currentX += colWidths[1];

            // RETENUES
            doc.rect(currentX, tableY, colWidths[2], rowHeight);
            doc.text("RETENUES", currentX + 5, tableY + 6);
            currentX += colWidths[2];

            // PAIEMENTS
            doc.rect(currentX, tableY, colWidths[3], rowHeight);
            doc.text("PAIEMENTS", currentX + 5, tableY + 6);

            // Ligne "Net à payer"
            const montantTotal = remuneration.montantTotal || 0;
            yPos += rowHeight;
            currentX = tableX;

            doc.setFont("helvetica", "bold");
            doc.rect(currentX, yPos, colWidths[0], rowHeight);
            doc.text("Indemnité de Stage", currentX + 5, yPos + 6);
            currentX += colWidths[0];

            doc.rect(currentX, yPos, colWidths[1], rowHeight);
            currentX += colWidths[1];

            doc.rect(currentX, yPos, colWidths[2], rowHeight);
            currentX += colWidths[2];

            // Montant Net (نفس المبلغ هنا كمثال، يمكن يتبدل)
            doc.rect(currentX, yPos, colWidths[3], rowHeight);
            doc.text(`${montantTotal}`, currentX + 5, yPos + 6);

            // Ligne "Total"
            yPos += rowHeight;
            currentX = tableX;

            doc.setFont("helvetica", "bold");
            doc.rect(currentX, yPos, colWidths[0], rowHeight);
            doc.text("Total", currentX + 5, yPos + 6);
            currentX += colWidths[0];

            // Cases vides pour imputation et retenues
            doc.rect(currentX, yPos, colWidths[1], rowHeight);
            currentX += colWidths[1];
            doc.rect(currentX, yPos, colWidths[2], rowHeight);
            currentX += colWidths[2];

            // Montant total
            doc.rect(currentX, yPos, colWidths[3], rowHeight);
            doc.text(`${montantTotal}`, currentX + 5, yPos + 6);

            // Ligne "Net à payer"
            yPos += rowHeight;
            doc.rect(tableX, yPos, tableWidth - colWidths[3], rowHeight);
            doc.text("Net à payer", tableX + 65, yPos + 6);

            doc.rect(tableX + tableWidth - colWidths[3], yPos, colWidths[3], rowHeight);
            doc.text(`${montantTotal}`, tableX + tableWidth - colWidths[3] + 5, yPos + 6);

            // =============== MONTANT EN LETTRES ===============
            yPos += 20;
            doc.setFont("helvetica", "normal");

            const nombreEnLettres = (n) => {
              const unités = ["", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf"];
              const dixVingt = ["dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
              const dizaines = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante"];

              if (n < 10) return unités[n];
              if (n < 20) return dixVingt[n - 10];
              if (n < 70) {
                const d = Math.floor(n / 10);
                const u = n % 10;
                return dizaines[d] + (u === 1 ? "-et-un" : (u > 0 ? "-" + unités[u] : ""));
              }
              if (n < 80) {
                const u = n % 20;
                return "soixante" + (u > 0 ? "-" + nombreEnLettres(u) : "");
              }
              if (n < 100) {
                const u = n % 20;
                return "quatre-vingt" + (u > 0 ? "-" + nombreEnLettres(u) : "");
              }
              if (n < 1000) {
                const h = Math.floor(n / 100);
                const rest = n % 100;
                return (h > 1 ? unités[h] + "-cent" : "cent") + (rest > 0 ? "-" + nombreEnLettres(rest) : "");
              }
              if (n < 10000) {
                const th = Math.floor(n / 1000);
                const rest = n % 1000;
                return (th > 1 ? unités[th] + "-mille" : "mille") + (rest > 0 ? "-" + nombreEnLettres(rest) : "");
              }

              return n.toString();
            };
            const montantEnLettres = nombreEnLettres(montantTotal);
            doc.text(`Le présent mandat est certifié et arrêté à la somme de : ${montantEnLettres} dirhams`, 15, yPos);


            // =============== SIGNATURES ===============
            yPos += 20;

            // Colonne gauche - Responsable Support RH

            doc.setFont("helvetica", "bold");
            doc.text("Conforme à l'engagement", 21, yPos);
            doc.text("Le Responsable Support RH", 20, yPos + 5);

            // Colonne droite - Bon à Payer
            doc.setFont("helvetica", "bold");
            doc.text("Bon à Payer", pageWidth - 60, yPos-0.5);
            doc.text("Par délégation du Président Directeur", pageWidth - 80, yPos + 4.5);
            doc.text("Général,", pageWidth - 57, yPos + 8.5);
            // =============== SAUVEGARDE ===============
            const nomFichier = `Mandat_Paiement_${stagiaire.cin || idRemuneration}_${currentDate.replace(/\//g, '-')}.pdf`;

      axios.post(`/api/remunerations/incrementer-telechargement/${remuneration.id}`)
        .catch(() => console.error("Erreur incrémentation téléchargement"));
    });

    doc.save(`Attestations_Remuneration_Multiples.pdf`);
    setTimeout(() => fetchRemunerations(), 1000);
  };

  const filteredRemunerations = useMemo(() => {
    let filtered = remunerations;

    // Filtre par statut de téléchargement
    if (filtreTelecharges === "telecharges") {
      filtered = filtered.filter(r => r.nombreTelechargements > 0);
    } else if (filtreTelecharges === "non-telecharges") {
      filtered = filtered.filter(r => r.nombreTelechargements === 0);
    }

    // Filtre par école
    if (filterEcole) {
      filtered = filtered.filter(r =>
        r.stagiaire?.ecole?.nomEcole === filterEcole
      );
    }

    // Filtre par ville
    if (filterVille) {
      filtered = filtered.filter(r =>
        r.stagiaire?.ecole?.ville === filterVille
      );
    }

    // Filtre par période
    if (filterPeriode === "aujourdhui") {
      const today = new Date().toDateString();
      filtered = filtered.filter(r => {
        if (!r.dateCreation) return false;
        return new Date(r.dateCreation).toDateString() === today;
      });
    } else if (filterPeriode === "semaine") {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      filtered = filtered.filter(r => {
        if (!r.dateCreation) return false;
        return new Date(r.dateCreation) >= weekAgo;
      });
    } else if (filterPeriode === "mois") {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      filtered = filtered.filter(r => {
        if (!r.dateCreation) return false;
        return new Date(r.dateCreation) >= monthAgo;
      });
    }

    // Filtre par recherche
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(remuneration => {
        const stagiaire = remuneration.stagiaire;
        return (
          stagiaire?.nom?.toLowerCase().includes(search) ||
          stagiaire?.prenom?.toLowerCase().includes(search) ||
          stagiaire?.cin?.toLowerCase().includes(search)
        );
      });
    }

    return filtered;
  }, [remunerations, filtreTelecharges, filterEcole, filterVille, filterPeriode, searchTerm]);

  const toggleSelection = (remuneration) => {
    setSelectedRemunerations((prev) =>
      prev.includes(remuneration)
        ? prev.filter((r) => r !== remuneration)
        : [...prev, remuneration]
    );
  };

  const handleSelectAll = () => {
    if (selectedRemunerations.length === filteredRemunerations.length) {
      setSelectedRemunerations([]);
    } else {
      setSelectedRemunerations(filteredRemunerations);
    }
  };

  return (
    <Layout >
      <div className="p-8">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Attestations de Rémunération</h1>
              <p className="text-gray-600">
                Gestion et génération des attestations de rémunération de stage
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                Actualiser
              </button>
            </div>
          </div>
        </div>

        {/* Statistiques dynamiques */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Rémunérations"
            value={stats.total}
            icon={FileText}
            color="text-blue-600"
            bgColor="bg-blue-100"
          />
          <StatCard
            title="Montant Total"
            value={`${stats.montantTotal.toLocaleString()} MAD`}
            icon={DollarSign}
            color="text-green-600"
            bgColor="bg-green-100"
          />
          <StatCard
            title="Téléchargements"
            value={stats.totalTelechargements}
            icon={TrendingUp}
            color="text-purple-600"
            bgColor="bg-purple-100"
          />
          <StatCard
            title="Stagiaires"
            value={stats.stagiaires}
            icon={Users}
            color="text-indigo-600"
            bgColor="bg-indigo-100"
          />
        </div>

        {/* Filtres et recherche */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5" />
              Recherche et Filtres
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Recherche par nom, prénom ou CIN..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="sm:w-64 relative">
                <Download className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                  value={filtreTelecharges}
                  onChange={(e) => setFiltreTelecharges(e.target.value)}
                >
                  <option value="tous">Tous les téléchargements</option>
                  <option value="telecharges">Déjà téléchargées</option>
                  <option value="non-telecharges">Non téléchargées</option>
                </select>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="sm:w-64 relative">
                <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                  value={filterEcole}
                  onChange={(e) => setFilterEcole(e.target.value)}
                >
                  <option value="">Toutes les écoles</option>
                  {listeEcoles.map((ecole) => (
                    <option key={ecole} value={ecole}>{ecole}</option>
                  ))}
                </select>
              </div>
              <div className="sm:w-64 relative">
                <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                  value={filterVille}
                  onChange={(e) => setFilterVille(e.target.value)}
                >
                  <option value="">Toutes les villes</option>
                  {listeVilles.map((ville) => (
                    <option key={ville} value={ville}>{ville}</option>
                  ))}
                </select>
              </div>
              <div className="sm:w-64 relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                  value={filterPeriode}
                  onChange={(e) => setFilterPeriode(e.target.value)}
                >
                  <option value="tous">Toutes les périodes</option>
                  <option value="aujourdhui">Aujourd'hui</option>
                  <option value="semaine">Cette semaine</option>
                  <option value="mois">Ce mois</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tableau des rémunérations */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Liste des Rémunérations ({filteredRemunerations.length})
              </CardTitle>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">
                  <CheckSquare className="w-4 h-4 inline mr-1" />
                  {selectedRemunerations.length} sélectionnée(s)
                </span>
                <button
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={async () => {
                    try {
                      // 1. Incrementer les téléchargements pour chaque stagiaire sélectionné
                      for (const remuneration of selectedRemunerations) {
                        await axios.post(`/api/remunerations/increment/${remuneration.stagiaire.idStagiaire}`);
                      }
                      // 2. Générer le PDF multiple
                      generateMultiplePDF(selectedRemunerations);
                      // 3. Rafraîchir les données (facultatif)
                      await fetchRemunerations();
                    } catch (error) {
                      console.error("Erreur lors du téléchargement groupé", error);
                    }
                  }}

                  disabled={selectedRemunerations.length === 0}
                >
                  <Download className="w-4 h-4" />
                  Télécharger sélection
                </button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Chargement des rémunérations...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="w-12">
                        <input
                          type="checkbox"
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          checked={
                            selectedRemunerations.length === filteredRemunerations.length &&
                            filteredRemunerations.length > 0
                          }
                          onChange={handleSelectAll}
                        />
                      </TableHead>
                      <TableHead className="font-semibold">CIN</TableHead>
                      <TableHead className="font-semibold">Nom</TableHead>
                      <TableHead className="font-semibold">Prénom</TableHead>
                      <TableHead className="font-semibold">École</TableHead>
                      <TableHead className="font-semibold">Ville</TableHead>
                      <TableHead className="font-semibold">Montant Total</TableHead>
                      <TableHead className="font-semibold">Téléchargements</TableHead>
                      <TableHead className="font-semibold">Date Création</TableHead>
                      <TableHead className="font-semibold text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRemunerations.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} className="text-center py-12">
                          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-500 text-lg">Aucune rémunération trouvée</p>
                          <p className="text-gray-400 text-sm">Essayez de modifier vos critères de recherche</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredRemunerations.map((remuneration, index) => {
                        const stagiaire = remuneration.stagiaire;

                        return (
                          <TableRow
                            key={remuneration.id}
                            className={`hover:bg-gray-50 transition-colors ${
                              index % 2 === 0 ? 'bg-white' : 'bg-gray-25'
                            }`}
                          >
                            <TableCell>
                              <input
                                type="checkbox"
                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                checked={selectedRemunerations.includes(remuneration)}
                                onChange={() => toggleSelection(remuneration)}
                              />
                            </TableCell>
                            <TableCell className="font-medium">{stagiaire?.cin || 'N/A'}</TableCell>
                            <TableCell>{stagiaire?.nom || 'N/A'}</TableCell>
                            <TableCell>{stagiaire?.prenom || 'N/A'}</TableCell>
                            <TableCell className="text-gray-600">
                              {stagiaire?.ecole?.nomEcole || "N/A"}
                            </TableCell>
                            <TableCell className="text-gray-600">
                              {stagiaire?.ecole?.ville || "N/A"}
                            </TableCell>
                            <TableCell className="font-medium text-green-600">
                              {remuneration.montantTotal?.toLocaleString() || 0} MAD
                            </TableCell>
                            <TableCell>
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                remuneration.nombreTelechargements > 0
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {remuneration.nombreTelechargements || 0}
                              </span>
                            </TableCell>
                            <TableCell className="text-gray-600">
                              {remuneration.dateCreation ? (
                                <div>
                                  <div className="font-medium">
                                    {format(new Date(remuneration.dateCreation), "dd/MM/yyyy")}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {format(new Date(remuneration.dateCreation), "HH:mm")}
                                  </div>
                                </div>
                              ) : (
                                'N/A'
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="flex justify-center gap-2">
                                <button
                                  onClick={async () => {
                                    try {
                                      await axios.post(`/api/remunerations/increment/${remuneration.stagiaire.idStagiaire}`);
                                      generateRemunerationPDF(remuneration);
                                      await fetchRemunerations();
                                    } catch (error) {
                                      console.error("Erreur lors de l'incrémentation", error);
                                    }
                                  }}

                                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg flex items-center gap-2 transition-colors"
                                >
                                  <Download className="w-4 h-4" />
                                  PDF
                                </button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}