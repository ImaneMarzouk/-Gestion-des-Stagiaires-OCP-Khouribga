import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Layout from "../../../components/Layout";
import StatCard from "../../../components/StatCard";
import {
  Card, CardHeader, CardTitle, CardContent
} from "../../../components/ui/card";
import {
  Table, TableHeader, TableRow, TableCell, TableBody, TableHead
} from "../../../components/ui/table";
import OCP_LOGO from '../../../assets/ocp.png';
import {
  FileText,
  Download,
  Search,
  Filter,
  Calendar,
  Users,
  Building2,
  TrendingUp,
  CheckSquare,
  RefreshCw
} from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";

function ListeConvocations() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [convocations, setConvocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterEcole, setFilterEcole] = useState("");
  const [filterVille, setFilterVille] = useState("");
  const [filterPeriode, setFilterPeriode] = useState("tous");
  const [filtreTelecharges, setFiltreTelecharges] = useState("tous");
  const [selectedConvocations, setSelectedConvocations] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("utilisateur"));
    setCurrentUser(user);
    fetchConvocations();
  }, []);

  const fetchConvocations = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:8080/api/convocations");
      setConvocations(response.data);
    } catch (error) {
      console.error("Erreur lors du chargement des convocations:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchConvocations();
    setRefreshing(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("utilisateur");
    navigate("/");
  };

  // Statistiques dynamiques calculées à partir des données réelles
  const stats = useMemo(() => {
    const totalConvocations = convocations.length;
    const ecolesUniques = new Set(convocations.map(c => c.stagiaire?.ecole?.nomEcole).filter(Boolean)).size;
    const villesUniques = new Set(convocations.map(c => c.stagiaire?.ecole?.ville).filter(Boolean)).size;
    const convocationsAujourdhui = convocations.filter(c => {
      if (!c.dateCreation) return false;
      const today = new Date().toDateString();
      const convDate = new Date(c.dateCreation).toDateString();
      return today === convDate;
    }).length;
    const stagiairesUniques = new Set(convocations.map(c => c.stagiaire?.cin).filter(Boolean)).size;
    const totalTelechargements = convocations.reduce((sum, c) => sum + (c.nombreTelechargements || 0), 0);
    const convocationsTelecharges = convocations.filter(c => c.nombreTelechargements > 0).length;

    return {
      total: totalConvocations,
      ecoles: ecolesUniques,
      villes: villesUniques,
      aujourdhui: convocationsAujourdhui,
      stagiaires: stagiairesUniques,
      telechargements: totalTelechargements,
      telecharges: convocationsTelecharges
    };
  }, [convocations]);

  // Liste des écoles pour le filtre
  const listeEcoles = useMemo(() => {
    const setEcoles = new Set();
    convocations.forEach(c => {
      if (c.stagiaire?.ecole?.nomEcole) setEcoles.add(c.stagiaire.ecole.nomEcole);
    });
    return Array.from(setEcoles).sort();
  }, [convocations]);

  // Liste des villes pour le filtre
  const listeVilles = useMemo(() => {
    const setVilles = new Set();
    convocations.forEach(c => {
      if (c.stagiaire?.ecole?.ville) setVilles.add(c.stagiaire.ecole.ville);
    });
    return Array.from(setVilles).sort();
  }, [convocations]);

  // Filtrage des convocations
  const filteredConvocations = useMemo(() => {
    let filtered = convocations;

    // Filtre par recherche (nom, prénom, CIN)
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(conv => {
        const nomComplet = `${conv.stagiaire?.nom || ''} ${conv.stagiaire?.prenom || ''}`.toLowerCase();
        const cin = (conv.stagiaire?.cin || '').toLowerCase();
        return nomComplet.includes(search) || cin.includes(search);
      });
    }

    // Filtre par école
    if (filterEcole) {
      filtered = filtered.filter(conv =>
        conv.stagiaire?.ecole?.nomEcole === filterEcole
      );
    }

    // Filtre par ville
    if (filterVille) {
      filtered = filtered.filter(conv =>
        conv.stagiaire?.ecole?.ville === filterVille
      );
    }

    // Filtre par période
    if (filterPeriode === "aujourdhui") {
      const today = new Date().toDateString();
      filtered = filtered.filter(c => {
        if (!c.dateCreation) return false;
        return new Date(c.dateCreation).toDateString() === today;
      });
    } else if (filterPeriode === "semaine") {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      filtered = filtered.filter(c => {
        if (!c.dateCreation) return false;
        return new Date(c.dateCreation) >= weekAgo;
      });
    } else if (filterPeriode === "mois") {
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      filtered = filtered.filter(c => {
        if (!c.dateCreation) return false;
        return new Date(c.dateCreation) >= monthAgo;
      });
    }

    // Filtre par téléchargements
    if (filtreTelecharges === "telecharges") {
      filtered = filtered.filter(c => c.nombreTelechargements > 0);
    } else if (filtreTelecharges === "non-telecharges") {
      filtered = filtered.filter(c => c.nombreTelechargements === 0);
    }

    return filtered;
  }, [convocations, searchTerm, filterEcole, filterVille, filterPeriode, filtreTelecharges]);

  const handleDownload = async (convocation) => {
    try {
      // Générer et télécharger le PDF côté frontend
      await generateConvocationPDF(convocation);
      // Notifier le backend pour incrémenter le compteur
      await axios.post(`http://localhost:8080/api/convocations/${convocation.id}/telecharger`);
      // Rafraîchir les données
      await fetchConvocations();
    } catch (error) {
      console.error("Erreur lors du téléchargement:", error);
      alert("Erreur lors du téléchargement de la convocation");
    }
  };

  const generateConvocationPDF = async (convocation) => {
      const jsPDF = (await import('jspdf')).default;
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;
      const stagiaire = convocation.stagiaire;

      // =============== LOGO OCP ===============
      try {
          doc.addImage(OCP_LOGO, 'PNG', 20, 10, 40, 20);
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
      doc.text("Strategic Business Unit – Mining", 20, 34);
      doc.text("Khouribga Integrated Platform", 20, 38);
      doc.text("Direction Capital Humain", 20, 42);

      // =============== DATE ET LIEU (HAUT DROITE) ===============
      const currentDate = new Date().toLocaleDateString('fr-FR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
      });
      doc.text(`Khouribga, le ${currentDate}`, pageWidth - 30, 50, { align: 'right' });

      // =============== RÉFÉRENCE ===============
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      const idStagiaire = stagiaire?.idStagiaire || Math.floor(Math.random() * 1000);
      doc.text(`MIK/H N°${idStagiaire}`, 20, 60);

      // =============== DESTINATAIRE (DROITE) ===============

      let yPos = 70;

      // Déterminer le titre selon le sexe
      let titrePersonne = "Monsieur";
      if (stagiaire?.sexe === 'F' || stagiaire?.sexe?.toString().toUpperCase() === 'F') {
          titrePersonne = "Mademoiselle";
      }

      const nomComplet = `${stagiaire?.prenom || ''} ${stagiaire?.nom || ''}`.trim();
      doc.text(`${titrePersonne} ${nomComplet.toUpperCase()}`, pageWidth - 25, yPos, { align: 'right' });
      yPos += 8;

      doc.text(`N° CNI : ${stagiaire?.cin || 'N/A'}`, pageWidth - 35, yPos, { align: 'right' });
      yPos += 8;

      const nomEcole = stagiaire?.ecole?.nomEcole || 'École non définie';
      const text = `S/c de ${nomEcole}`;

      const maxWidth = 80; // العرض الأقصى بالميليمتر (حسب حجم الصفحة)
      const rightMargin = 10;
      const startX = pageWidth - maxWidth - rightMargin + 70;

      doc.text(text, startX, yPos, {
        maxWidth: maxWidth,
        align: 'right'
      });

      yPos += 8; // يمكنك تغييرها حسب عدد الأسطر إذا بغيت تزيد أكثر


      const villeEcole = stagiaire?.ecole?.ville || 'Ville non définie';
      doc.text(`${villeEcole}`, pageWidth -40, yPos, { align: 'right' });

      // =============== SALUTATION ===============
      doc.setFont("helvetica", "normal");
      yPos += 10;
      doc.text(`${titrePersonne},`, 20, yPos);

      // =============== CORPS DU TEXTE ===============
      yPos += 10;

      const ligne1 = `Suite à votre demande, nous avons l'honneur de vous faire part de notre accord pour l'organisation  `;
      const ligne2 = `d'un stage ouvrier au sein du Groupe OCP.`;

      const left = 30; // نقطة بداية النص من اليسار
      const rightMargin1 = 10;
      const textWidth = pageWidth - left - rightMargin1;


      doc.text(ligne1, left, yPos, { maxWidth: textWidth });
      yPos += 8;
      doc.text(ligne2, left-10, yPos, { maxWidth: textWidth });
      yPos += 10;


      // =============== DÉTAILS DU STAGE ===============
      const formatDate = (date) => {
          if (!date) return 'Date non définie';
          const d = new Date(date);
          return d.toLocaleDateString('fr-FR', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric'
          });
      };

      const dateDebut = formatDate(stagiaire?.dateDebutStage);
      const dateFin = formatDate(stagiaire?.dateFinStage);

      // Année d'étude et spécialité
      doc.setFont("helvetica", "bold");
      doc.text("Année d'étude et spécialité", 40, yPos);
      doc.setFont("helvetica", "normal");
      const anneeEtSpecialite = `${stagiaire?.anneeEtude || 'Année non définie'}, ${stagiaire?.specialite || 'Spécialité non définie'}.`;
      doc.text(`: ${anneeEtSpecialite}`, 100, yPos);
      yPos += 8;

      // Période de stage
      doc.setFont("helvetica", "bold");
      doc.text("Période de stage", 40, yPos);
      doc.setFont("helvetica", "normal");
      doc.text(`: du ${dateDebut} au ${dateFin}`, 100, yPos);
      yPos += 8;

      // Direction d'accueil
      doc.setFont("helvetica", "bold");
      doc.text("Direction d'accueil", 40, yPos);
      doc.setFont("helvetica", "normal");
      doc.text(`: Direction de Site de Khouribga.`, 100, yPos);
      yPos += 8;

      // Entité d'accueil
      doc.setFont("helvetica", "bold");
      doc.text("Entité d'accueil", 40, yPos);

      doc.setFont("helvetica", "normal");

      // استخراج القيم
      const nomEntite = stagiaire?.affectation?.entite?.nomEntite || 'Entité non définie';
      const NomAffectation = stagiaire?.affectation?.nomAffectation || 'Affectation non définie';
      const symboleEntite = stagiaire?.symboleEntite || '';

      // تركيب النص الكامل
      const details = `: ${nomEntite}, ${NomAffectation} ${symboleEntite}`;

      // عرض التفاصيل
      doc.text(details, 100, yPos);

      yPos += 8;



      // Parrain de stage
      doc.setFont("helvetica", "bold");
      doc.text("Parrain de stage", 40, yPos);
      doc.setFont("helvetica", "normal");
      const parrainStage = stagiaire?.parrainStage || 'Parrain non défini';
      doc.text(`: M.${parrainStage}.`, 100, yPos);
      yPos += 8;

      // =============== CONDITIONS GÉNÉRALES ===============

      doc.setFont("helvetica", "bold");
      doc.text("Conditions générales", 40, yPos);
      yPos += 10;

      // Hébergement et restauration
      doc.setFont("helvetica", "normal");
      doc.text("- Hébergement et restauration", 45, yPos);
      doc.text(": à la charge des stagiaires.", 100, yPos);
      yPos += 8;

      // Assurance
      doc.text("- Assurance", 45, yPos);
      const assuranceText = `: Les stagiaires doivent être assurés par leurs soins ou leur école contre les risques encourus durant leur séjour au sein du Groupe OCP (accident de travail, de trajet, maladie,...).`;

      // Texte d'assurance sur plusieurs lignes
      const assuranceLines = doc.splitTextToSize(assuranceText, pageWidth - 115);
      doc.text(assuranceLines, 100, yPos);
      yPos += assuranceLines.length * 6;

      // =============== FORMULE DE POLITESSE ===============
      yPos += 3;
      const ligneFin = `Veuillez agréer, ${titrePersonne}, l'expression de nos sentiments distingués.`;
      doc.text(ligneFin, 20, yPos, { maxWidth: pageWidth - 40 });

      // =============== SIGNATURE ===============
      yPos += 15;
      doc.setFont("helvetica", "bold");
      doc.text("Le Directeur Capital Humain", pageWidth - 40, yPos, { align: 'right' });
      yPos += 4;
      doc.text("Site de Khouribga", pageWidth - 48, yPos, { align: 'right' });

      // =============== PIED DE PAGE ===============
      const footerY = pageHeight - 30;
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");

      doc.text("OCP S.A", 20, footerY);

      const footerLine1 = "Société anonyme au capital de 8 287 500 000 DH- Registre du commerce de Casablanca n° 40327 – Identifiant Fiscal n° 02220794– Patente n° 36000670";
      doc.text(footerLine1, 20, footerY + 5);

      const footerLine2 = "2-4, rue Al Abtal, Hay Erraha, 20 200 Casablanca - Maroc– Téléphone/standard : + 212 (0) 5 22 23 20 25/+ 212 (0) 5 22 92 30 00/+ 212 (0) 5 22 92 40 00";
      doc.text(footerLine2, 20, footerY + 10);

      doc.text("www.ocpgroup.ma", 20, footerY + 15);

      // =============== SAUVEGARDE ===============
      const nomFichier = `Convocation_${stagiaire?.cin || idStagiaire}_${currentDate.replace(/\//g, '-')}.pdf`;
      doc.save(nomFichier);

      return doc;
  };

  const handleSelectConvocation = (convocation) => {
    setSelectedConvocations(prev =>
      prev.find(c => c.id === convocation.id)
        ? prev.filter(c => c.id !== convocation.id)
        : [...prev, convocation]
    );
  };

  const handleSelectAll = () => {
    const allIds = filteredConvocations;
    if (selectedConvocations.length === allIds.length) {
      setSelectedConvocations([]);
    } else {
      setSelectedConvocations(allIds);
    }
  };

  const downloadSelected = async () => {
    if (selectedConvocations.length === 0) {
      alert("Veuillez sélectionner au moins une convocation.");
      return;
    }

    try {
      const jsPDF = (await import("jspdf")).default;
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;

      for (let i = 0; i < selectedConvocations.length; i++) {
        const convocation = selectedConvocations[i];
        const stagiaire = convocation.stagiaire;

        if (i > 0) doc.addPage();

        // =============== LOGO OCP ===============
        try {
          doc.addImage(OCP_LOGO, "PNG", 20, 10, 40, 20);
        } catch (error) {
          doc.setFontSize(16);
          doc.setFont("helvetica", "bold");
          doc.setTextColor(0, 128, 0);
          doc.text("OCP", 15, 35);
        }

        // En-tête
        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(0, 0, 0);
        doc.text("Strategic Business Unit – Mining", 20, 34);
        doc.text("Khouribga Integrated Platform", 20, 38);
        doc.text("Direction Capital Humain", 20, 42);

        const currentDate = new Date().toLocaleDateString("fr-FR", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        });
        doc.text(`Khouribga, le ${currentDate}`, pageWidth - 30, 50, { align: "right" });

        doc.setFontSize(11);
        doc.setFont("helvetica", "bold");
        const idStagiaire = stagiaire?.idStagiaire || Math.floor(Math.random() * 1000);
        doc.text(`MIK/H N°${idStagiaire}`, 20, 60);

        // DESTINATAIRE
        let yPos = 70;
        let titrePersonne = "Monsieur";
        if (stagiaire?.sexe?.toUpperCase() === "F") titrePersonne = "Mademoiselle";

        const nomComplet = `${stagiaire?.prenom || ""} ${stagiaire?.nom || ""}`.trim();
        doc.text(`${titrePersonne} ${nomComplet.toUpperCase()}`, pageWidth - 25, yPos, { align: "right" });
        yPos += 8;
        doc.text(`N° CNI : ${stagiaire?.cin || "N/A"}`, pageWidth - 35, yPos, { align: "right" });
        yPos += 8;

        const nomEcole = stagiaire?.ecole?.nomEcole || "École non définie";
        const text = `S/c de ${nomEcole}`;
        const maxWidth = 80;
        const rightMargin = 10;
        const startX = pageWidth - maxWidth - rightMargin + 70;
        doc.text(text, startX, yPos, { maxWidth: maxWidth, align: "right" });
        yPos += 8;
        doc.text(`${stagiaire?.ecole?.ville || "Ville non définie"}`, pageWidth - 40, yPos, { align: "right" });

        // SALUTATION
        doc.setFont("helvetica", "normal");
        yPos += 10;
        doc.text(`${titrePersonne},`, 20, yPos);

        yPos += 10;
        doc.text(`Suite à votre demande, nous avons l'honneur de vous faire part de notre accord pour l'organisation d'un`, 30, yPos, { maxWidth: pageWidth - 40 });
        yPos += 8;
        doc.text(`stage ouvrier au sein du Groupe OCP.`, 20, yPos);

        yPos += 10;

        const formatDate = (date) => {
          if (!date) return "Date non définie";
          const d = new Date(date);
          return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" });
        };

        const dateDebut = formatDate(stagiaire?.dateDebutStage);
        const dateFin = formatDate(stagiaire?.dateFinStage);

        doc.setFont("helvetica", "bold");
        doc.text("Année d'étude et spécialité", 40, yPos);
        doc.setFont("helvetica", "normal");
        doc.text(`: ${stagiaire?.anneeEtude || "?"}, ${stagiaire?.specialite || "?"}`, 100, yPos);
        yPos += 8;

        doc.setFont("helvetica", "bold");
        doc.text("Période de stage", 40, yPos);
        doc.setFont("helvetica", "normal");
        doc.text(`: du ${dateDebut} au ${dateFin}`, 100, yPos);
        yPos += 8;

        doc.setFont("helvetica", "bold");
        doc.text("Direction d'accueil", 40, yPos);
        doc.setFont("helvetica", "normal");
        doc.text(": Direction de Site de Khouribga.", 100, yPos);
        yPos += 8;

        // Entité d'accueil
              doc.setFont("helvetica", "bold");
              doc.text("Entité d'accueil", 40, yPos);
              doc.setFont("helvetica", "normal");
              const nomEntite = stagiaire?.affectation?.entite?.nomEntite || 'Entité non définie';
              const NomAffectation = stagiaire?.affectation?.nomAffectation || 'Affectation non définie';
              const symboleEntite = stagiaire?.symboleEntite || '';
              const details = `: ${nomEntite}, ${NomAffectation} ${symboleEntite}`;
              doc.text(details, 100, yPos);

              yPos += 8;

        doc.setFont("helvetica", "bold");
        doc.text("Parrain de stage", 40, yPos);
        doc.setFont("helvetica", "normal");
        doc.text(`:  M.${stagiaire?.parrainStage || "Parrain non défini"}.`, 100, yPos);
        yPos += 8;

        doc.setFont("helvetica", "bold");
        doc.text("Conditions générales", 40, yPos);
        yPos += 10;

        doc.setFont("helvetica", "normal");
        doc.text("- Hébergement et restauration", 45, yPos);
        doc.text(": à la charge des stagiaires.", 100, yPos);
        yPos += 8;

        doc.text("- Assurance", 45, yPos);
        const assuranceText = `: Les stagiaires doivent être assurés par leurs soins ou leur école contre les risques encourus durant leur séjour au sein du Groupe OCP (accident de travail, de trajet, maladie,...).`;
        const assuranceLines = doc.splitTextToSize(assuranceText, pageWidth - 115);
        doc.text(assuranceLines, 100, yPos);
        yPos += assuranceLines.length * 6;

        yPos += 3;
        doc.text(`Veuillez agréer, ${titrePersonne}, l'expression de nos sentiments distingués.`, 20, yPos, { maxWidth: pageWidth - 40 });
        yPos += 15;

        doc.setFont("helvetica", "bold");
        doc.text("Le Directeur Capital Humain", pageWidth - 40, yPos, { align: "right" });
        yPos += 4;
        doc.text("Site de Khouribga", pageWidth - 48, yPos, { align: "right" });

        const footerY = pageHeight - 30;
        doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
        doc.text("OCP S.A", 20, footerY);
        doc.text("Société anonyme au capital de 8 287 500 000 DH- Registre du commerce de Casablanca n° 40327 – Identifiant Fiscal n° 02220794– Patente n° 36000670", 20, footerY + 5);
        doc.text("2-4, rue Al Abtal, Hay Erraha, 20 200 Casablanca - Maroc– Téléphone/standard : +212 (0)522232025 / 923000 / 924000", 20, footerY + 10);
        doc.text("www.ocpgroup.ma", 20, footerY + 15);

        // تسجيل التحميل
        await axios.post(`http://localhost:8080/api/convocations/${convocation.id}/telecharger`);
      }

      doc.save(`Convocations_Selectionnees_${new Date().toISOString().split("T")[0]}.pdf`);
      setSelectedConvocations([]);
      await fetchConvocations();
    } catch (error) {
      console.error("Erreur lors du téléchargement multiple:", error);
      alert("Erreur lors du téléchargement du fichier.");
    }
  };


  const downloadAllConvocations = async () => {
    try {
      setSelectedConvocations(filteredConvocations);
      await downloadSelected();
    } catch (error) {
      alert("Erreur lors du téléchargement du fichier.");
      console.error(error);
    }
  };

  return (
    <Layout >
      <div className="p-8">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Convocations</h1>
              <p className="text-gray-600">
                Gestion et téléchargement des convocations générées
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

        {/* Cartes de statistiques améliorées */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <StatCard
            title="Total Convocations"
            value={stats.total}
            icon={FileText}
            color="text-blue-600"
            bgColor="bg-blue-100"
          />
          <StatCard
            title="Stagiaires"
            value={stats.stagiaires}
            icon={Users}
            color="text-emerald-600"
            bgColor="bg-emerald-100"
          />
          <StatCard
            title="Écoles"
            value={stats.ecoles}
            icon={Building2}
            color="text-purple-600"
            bgColor="bg-purple-100"
          />
          <StatCard
            title="Aujourd'hui"
            value={stats.aujourdhui}
            icon={Calendar}
            color="text-amber-600"
            bgColor="bg-amber-100"
          />
          <StatCard
            title="Total téléchargements"
            value={stats.telechargements}
            icon={TrendingUp}
            color="text-indigo-600"
            bgColor="bg-indigo-100"
          />
        </div>

        {/* Barre de recherche et filtres améliorée */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5" />
              Recherche et Filtres
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-4 mb-4">
              {/* Recherche */}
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

              {/* Filtre par téléchargement */}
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

              {/* Filtre par école */}
              <div className="sm:w-64 relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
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
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              {/* Filtre par ville */}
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

              {/* Filtre par période */}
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

        {/* Tableau des convocations */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Liste des Convocations ({filteredConvocations.length})
              </CardTitle>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">
                  <CheckSquare className="w-4 h-4 inline mr-1" />
                  {selectedConvocations.length} sélectionnée(s)
                </span>
                <button
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={downloadSelected}
                  disabled={selectedConvocations.length === 0}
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
                <p className="mt-4 text-gray-600">Chargement des convocations...</p>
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
                            selectedConvocations.length === filteredConvocations.length &&
                            filteredConvocations.length > 0
                          }
                          onChange={handleSelectAll}
                        />
                      </TableHead>
                      <TableHead className="font-semibold">Stagiaire</TableHead>
                      <TableHead className="font-semibold">CIN</TableHead>
                      <TableHead className="font-semibold">École</TableHead>
                      <TableHead className="font-semibold">Ville</TableHead>
                      <TableHead className="font-semibold">Date création</TableHead>
                      <TableHead className="font-semibold">Téléchargements</TableHead>
                      <TableHead className="font-semibold text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredConvocations.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-12">
                          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-500 text-lg">Aucune convocation trouvée</p>
                          <p className="text-gray-400 text-sm">Essayez de modifier vos critères de recherche</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredConvocations.map((conv, index) => (
                        <TableRow
                          key={conv.id || conv.idConvocation}
                          className={`hover:bg-gray-50 transition-colors ${
                            index % 2 === 0 ? 'bg-white' : 'bg-gray-25'
                          }`}
                        >
                          <TableCell>
                            <input
                              type="checkbox"
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                              checked={selectedConvocations.some(c => c.id === conv.id)}
                              onChange={() => handleSelectConvocation(conv)}
                            />
                          </TableCell>
                          <TableCell className="font-medium">
                            {conv.stagiaire?.nom || 'N/A'} {conv.stagiaire?.prenom || ''}
                          </TableCell>
                          <TableCell className="text-gray-600">
                            {conv.stagiaire?.cin || 'N/A'}
                          </TableCell>
                          <TableCell className="text-gray-600">
                            {conv.stagiaire?.ecole?.nomEcole || "N/A"}
                          </TableCell>
                          <TableCell className="text-gray-600">
                            {conv.stagiaire?.ecole?.ville || "N/A"}
                          </TableCell>
                          <TableCell className="text-gray-600">
                            {conv.dateCreation ? (
                              <div>
                                <div className="font-medium">
                                  {format(new Date(conv.dateCreation), "dd/MM/yyyy")}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {format(new Date(conv.dateCreation), "HH:mm")}
                                </div>
                              </div>
                            ) : (
                              'N/A'
                            )}
                          </TableCell>
                          <TableCell>
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                              (conv.nombreTelechargements || 0) > 0
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              <Download className="w-3 h-3 mr-1" />
                              {conv.nombreTelechargements || 0}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <button
                              onClick={() => handleDownload(conv)}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 mx-auto transition-colors"
                            >
                              <Download className="w-4 h-4" />
                              PDF
                            </button>
                          </TableCell>
                        </TableRow>
                      ))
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

export default ListeConvocations;