import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../../../lib/axiosInstance";
import Layout from "../../../components/Layout";
import StatCard from "../../../components/StatCard";
import ModalVerification from "../../../components/ModalVerification";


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
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  Eye,
  CheckSquare
} from "lucide-react";
import jsPDF from "jspdf";
import OCP_LOGO from '../../../assets/ocp.png';

// Logo OCP en base64 (vous devrez remplacer par le vrai logo encodé)
const OCP_LOGO_BASE64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="; // Placeholder

export default function ListeAttestations() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [attestations, setAttestations] = useState([]);
  const [selectedAttestation, setSelectedAttestation] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAttestations, setSelectedAttestations] = useState([]);
  const [filtreTelecharges, setFiltreTelecharges] = useState("tous");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  // Statistiques dynamiques
  const stats = useMemo(() => {
    const total = attestations.length;
    const telecharges = attestations.filter(a => a.nombreTelechargements > 0).length;
    const nonTelecharges = total - telecharges;
    const documentsComplets = attestations.filter(a => {
      return a.convocationReçue && a.rapportReçu && a.fichePresenceReçue &&
             a.copieCINReçue && a.appreciationReçue;
    }).length;
    const documentsIncomplets = attestations.filter(a => {
       return !(
         a.convocationReçue && a.rapportReçu && a.fichePresenceReçue &&
         a.copieCINReçue && a.appreciationReçue
       );
     }).length;

    return {
      total,
      telecharges,
      nonTelecharges,
      documentsComplets,
      documentsIncomplets
    };
  }, [attestations]);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("utilisateur"));
    setCurrentUser(user);
    fetchAttestations();
  }, []);

  const fetchAttestations = async () => {
    try {
      const response = await axios.get("/api/attestations/");
      setAttestations(response.data);
    } catch (error) {
      console.error("Erreur lors du chargement des attestations", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("utilisateur");
    navigate("/");
  };

  const openVerificationModal = (attestation) => {
    setSelectedAttestation(attestation);
    setModalOpen(true);
  };

  const closeModal = () => {
    setSelectedAttestation(null);
    setModalOpen(false);
  };
  const generateAttestationPDF = (stagiaire) => {
      if (!stagiaire) return;

      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      const pageHeight = doc.internal.pageSize.height;

      // =============== EN-TÊTE AVEC LOGO OCP ===============
      // Logo OCP (chemin relatif vers votre projet)
      try {
          // Vous devrez convertir votre logo ../../../assets/ocp.png en base64
          // ou utiliser une URL accessible
          doc.addImage(OCP_LOGO, 'PNG', 15, 15, 40, 20);
      } catch (error) {
          // Fallback si le logo n'est pas disponible
          doc.setFontSize(16);
          doc.setFont("helvetica", "bold");
          doc.setTextColor(0, 128, 0); // Couleur verte pour OCP
          doc.text("OCP", 15, 35);
      }

      // Informations d'en-tête(selon l'image)
      // Sous le logo OCP
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(0, 0, 0);
      doc.text("Strategic Business Unit – Mining", 15, 39);
      doc.text("Khouribga Integrated Platform", 15, 43);
      doc.text("Direction Capital Humain", 15, 47);

      // =============== RÉFÉRENCE ===============
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      const reference = `MIK/H/S`;
      doc.text(reference, 15, 64);

      // =============== TITRE PRINCIPAL ===============
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      const titre = "ATTESTATION DE STAGE";
      const titreWidth = doc.getTextWidth(titre);
      const titreX = (pageWidth - titreWidth) / 2;
      doc.text(titre, titreX, 90);

      // Ligne de soulignement du titre
      doc.setLineWidth(0.5);
      doc.line(titreX, 91, titreX + titreWidth, 91);

      // =============== CONTENU PRINCIPAL ===============
      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");

      let yPosition = 110;
      const lineHeight = 7;


      // Déterminer le titre selon le sexe du stagiaire
      let titrePersonne = "Monsieur";

      if (stagiaire.sexe === 'F' || stagiaire.sexe?.toString().toUpperCase() === 'F') {
            titrePersonne = "Mademoiselle";
      }

      // Nom complet du stagiaire
      const nomComplet = `${stagiaire.prenom || ''} ${stagiaire.nom || ''}`.trim();

      // Nom de l'école (utiliser la relation avec l'entité Ecole)
      const nomEcole = stagiaire.ecole ? stagiaire.ecole.nomEcole : "Indéfini";
      const villeEcole = stagiaire.ecole ? stagiaire.ecole.ville : "Indéfini";

      // =============== DÉTAILS DU STAGE ===============
      // Formatage des dates selon le format français
      const formatDate = (date) => {
          if (!date) return '';
          const d = new Date(date);
          return d.toLocaleDateString('fr-FR', {
              day: '2-digit',
              month: '2-digit',
              year: 'numeric'
          });
      };

      const dateDebut = formatDate(stagiaire.dateDebutStage) || '';
      const dateFin = formatDate(stagiaire.dateFinStage) || '';
      const typestage = formatDate(stagiaire.typeDeStage) || '';
      const ligne1 = `${titrePersonne} ${nomComplet}, étudiant à ${nomEcole}- ${villeEcole}, a effectué un stage de ${typestage} à la Direction de Site de Khouribga, OCP.SA-Khouribga, et ce, comme suit :`;

       const ligne2 = `  -  Stage en présentiel pendant la période allant du ${dateDebut} au ${dateFin}.`;

       const pageWidth2 = doc.internal.pageSize.getWidth();
       const marginLeft = 20;
       const marginRight = 20;
       const usableWidth = pageWidth2 - marginLeft - marginRight;
       const lineHeightFactor = 1.9;

       doc.text(ligne1, marginLeft, yPosition, {
         maxWidth: usableWidth,
         align: "left",
         lineHeightFactor: lineHeightFactor,
       });

       const ligne1Height = doc.getTextDimensions(ligne1, {
         maxWidth: usableWidth,
         lineHeightFactor: lineHeightFactor,
       }).h;

       yPosition += ligne1Height + 10; // أو lineHeight * 2 مثلاً

       doc.text(ligne2, marginLeft, yPosition, {
         maxWidth: usableWidth,
         align: "left",
         lineHeightFactor: lineHeightFactor,
       });

       yPosition += 10; // أضف مسافة للسطر الموالي

      // =============== FORMULE FINALE ===============
      const formuleFinale = `Fait à la demande de l'intéressé, pour servir et valoir ce que de droit.`;
      doc.text(formuleFinale, marginLeft, yPosition);
      yPosition += lineHeight * 3;

      // =============== SIGNATURE ET DATE ===============
      const currentDate = new Date().toLocaleDateString('fr-FR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
      });

      // Position de la signature (côté droit selon l'image)
      const signatureX = pageWidth - 100;

      // Date et lieu
      doc.setFont("helvetica", "bold");
      doc.text(`Site de Khouribga, le ${currentDate}`, signatureX, yPosition);
      yPosition += lineHeight * 1;

      // Titre du signataire
      doc.setFont("helvetica", "bold");
      doc.text(`Le Directeur Capital Humain`, signatureX, yPosition);
      yPosition += lineHeight* 0.7;
      doc.text(`Khouribga,`, signatureX + 20, yPosition);
      yPosition += lineHeight * 6;

      // =============== ZONE DE SIGNATURE ===============
      // Rectangle pour la signature manuscrite (plus petit selon l'image)
      doc.setDrawColor(0, 0, 0);
      doc.setLineWidth(0.5);
      // Pas de rectangle visible dans l'image, juste l'espace pour la signature

      // Placeholder pour l'ID d'attestation (selon l'image)
      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      const idStagiaire = stagiaire.idStagiaire || "N/A";
      doc.text(`${idStagiaire}`, marginLeft, yPosition + 15);




      // =============== PIED DE PAGE ===============
      const piedY = pageHeight - 50;

      // Informations légales OCP (selon l'image)
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(0, 0, 0);

      const piedLigne1 = "Société anonyme au capital de 8.287.500.000 DH- Registre de commerce de Casablanca n° 40327 -Identifiant Fiscal n° 02220794- Patente n° 36000670";
      doc.text(piedLigne1, marginLeft, piedY);

      const piedLigne2 = "2-4, rue Al Abtal, Hay Erraha, 20 200 Casablanca,Maroc- Téléphone/standard : +212(0) 5 22 23 20 25/+212(0) 5 22 92 30 00/+212(0) 5 22 92 40 00";
      doc.text(piedLigne2, marginLeft, piedY + 6);

      const piedLigne4 = "www.ocpgroup.ma";
      doc.text(piedLigne4, marginLeft, piedY + 12);

      // =============== SAUVEGARDE ===============
      const nomFichier = `Attestation_Stage_${stagiaire.cin || nomComplet.replace(/\s+/g, '_')}_${currentDate.replace(/\//g, '-')}.pdf`;
      doc.save(nomFichier);

      // =============== MISE À JOUR DU COMPTEUR ===============
      // Incrémenter le compteur de téléchargements
      if (stagiaire.idStagiaire) {
          axios.post(`/api/attestations/incrementer-telechargement/${stagiaire.idStagiaire}`)
              .then(() => {
                  console.log("Téléchargement enregistré avec succès");
                  if (typeof fetchAttestations === 'function') {
                      fetchAttestations();
                  }
              })
              .catch((error) => {
                  console.error("Erreur lors de l'incrémentation des téléchargements:", error);
              });
      }

      return doc;
  };

  const filteredAttestations = useMemo(() => {
    let filtered = attestations;

    // Filtre par statut de téléchargement
    if (filtreTelecharges === "telecharges") {
      filtered = filtered.filter(a => a.nombreTelechargements > 0);
    } else if (filtreTelecharges === "non-telecharges") {
      filtered = filtered.filter(a => a.nombreTelechargements === 0);
    }

    // Filtre par recherche
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(attestation => {
        const stagiaire = attestation.stagiaire;
        return (
          stagiaire.nom.toLowerCase().includes(search) ||
          stagiaire.prenom.toLowerCase().includes(search) ||
          stagiaire.cin.toLowerCase().includes(search)
        );
      });
    }

    return filtered;
  }, [attestations, filtreTelecharges, searchTerm]);

  const toggleSelection = (attestation) => {
    setSelectedAttestations((prev) =>
      prev.includes(attestation)
        ? prev.filter((a) => a !== attestation)
        : [...prev, attestation]
    );
  };

  const handleSelectAll = () => {
    if (selectedAttestations.length === filteredAttestations.length) {
      setSelectedAttestations([]);
    } else {
      setSelectedAttestations(filteredAttestations);
    }
  };
  const generateMultiplePDF = (selectedList) => {
      if (selectedList.length === 0) return;

      // Filtrage des attestations valides
      const validList = selectedList.filter((attestation) => {
          const allDocsReceived =
              attestation.convocationReçue &&
              attestation.rapportReçu &&
              attestation.fichePresenceReçue &&
              attestation.copieCINReçue &&
              attestation.appreciationReçue;

          const attestationExiste = attestation.id !== null;
          return allDocsReceived && attestationExiste;
      });

      if (validList.length === 0) {
          alert("Aucune attestation complète à générer.");
          return;
      }

      const doc = new jsPDF();

      validList.forEach((attestation, index) => {
          const stagiaire = attestation.stagiaire;
          if (index > 0) doc.addPage();

          const pageWidth = doc.internal.pageSize.width;
          const pageHeight = doc.internal.pageSize.height;
          // =============== EN-TÊTE AVEC LOGO OCP ===============
                // Logo OCP (chemin relatif vers votre projet)
                try {
                    // Vous devrez convertir votre logo ../../../assets/ocp.png en base64
                    // ou utiliser une URL accessible
                    doc.addImage(OCP_LOGO, 'PNG', 15, 15, 40, 20);
                } catch (error) {
                    // Fallback si le logo n'est pas disponible
                    doc.setFontSize(16);
                    doc.setFont("helvetica", "bold");
                    doc.setTextColor(0, 128, 0); // Couleur verte pour OCP
                    doc.text("OCP", 15, 35);
                }

                // Informations d'en-tête(selon l'image)
                // Sous le logo OCP
                doc.setFontSize(10);
                doc.setFont("helvetica", "bold");
                doc.setTextColor(0, 0, 0);
                doc.text("Strategic Business Unit – Mining", 15, 39);
                doc.text("Khouribga Integrated Platform", 15, 43);
                doc.text("Direction Capital Humain", 15, 47);

                // =============== RÉFÉRENCE ===============
                doc.setFontSize(11);
                doc.setFont("helvetica", "bold");
                const reference = `MIK/H/S`;
                doc.text(reference, 15, 64);

                // =============== TITRE PRINCIPAL ===============
                doc.setFontSize(14);
                doc.setFont("helvetica", "bold");
                const titre = "ATTESTATION DE STAGE";
                const titreWidth = doc.getTextWidth(titre);
                const titreX = (pageWidth - titreWidth) / 2;
                doc.text(titre, titreX, 90);

                // Ligne de soulignement du titre
                doc.setLineWidth(0.5);
                doc.line(titreX, 91, titreX + titreWidth, 91);

                // =============== CONTENU PRINCIPAL ===============
                doc.setFontSize(12);
                doc.setFont("helvetica", "normal");

                let yPosition = 110;
                const lineHeight = 7;


                // Déterminer le titre selon le sexe du stagiaire
                let titrePersonne = "Monsieur";

                if (stagiaire.sexe === 'F' || stagiaire.sexe?.toString().toUpperCase() === 'F') {
                      titrePersonne = "Mademoiselle";
                }

                // Nom complet du stagiaire
                const nomComplet = `${stagiaire.prenom || ''} ${stagiaire.nom || ''}`.trim();

                // Nom de l'école (utiliser la relation avec l'entité Ecole)
                const nomEcole = stagiaire.ecole ? stagiaire.ecole.nomEcole : "Indéfini";
                const villeEcole = stagiaire.ecole ? stagiaire.ecole.ville : "Indéfini";

                // =============== DÉTAILS DU STAGE ===============
                // Formatage des dates selon le format français
                const formatDate = (date) => {
                    if (!date) return '';
                    const d = new Date(date);
                    return d.toLocaleDateString('fr-FR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                    });
                };

                const dateDebut = formatDate(stagiaire.dateDebutStage) || '';
                const dateFin = formatDate(stagiaire.dateFinStage) || '';
                const typestage = formatDate(stagiaire.typeDeStage) || '';

                const ligne1 = `${titrePersonne} ${nomComplet}, étudiant à ${nomEcole}- ${villeEcole}, a effectué un stage de ${typestage} à la Direction de Site de Khouribga, OCP.SA-Khouribga, et ce, comme suit :`;

                 const ligne2 = `  -  Stage en présentiel pendant la période allant du ${dateDebut} au ${dateFin}.`;

                 const pageWidth2 = doc.internal.pageSize.getWidth();
                 const marginLeft = 20;
                 const marginRight = 20;
                 const usableWidth = pageWidth2 - marginLeft - marginRight;
                 const lineHeightFactor = 1.9;

                 doc.text(ligne1, marginLeft, yPosition, {
                   maxWidth: usableWidth,
                   align: "left",
                   lineHeightFactor: lineHeightFactor,
                 });

                 const ligne1Height = doc.getTextDimensions(ligne1, {
                   maxWidth: usableWidth,
                   lineHeightFactor: lineHeightFactor,
                 }).h;

                 yPosition += ligne1Height + 10; // أو lineHeight * 2 مثلاً

                 doc.text(ligne2, marginLeft, yPosition, {
                   maxWidth: usableWidth,
                   align: "left",
                   lineHeightFactor: lineHeightFactor,
                 });

                 yPosition += 10; // أضف مسافة للسطر الموالي

                // =============== FORMULE FINALE ===============
                const formuleFinale = `Fait à la demande de l'intéressé, pour servir et valoir ce que de droit.`;
                doc.text(formuleFinale, marginLeft, yPosition);
                yPosition += lineHeight * 3;

                // =============== SIGNATURE ET DATE ===============
                const currentDate = new Date().toLocaleDateString('fr-FR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric'
                });

                // Position de la signature (côté droit selon l'image)
                const signatureX = pageWidth - 100;

                // Date et lieu
                doc.setFont("helvetica", "bold");
                doc.text(`Site de Khouribga, le ${currentDate}`, signatureX, yPosition);
                yPosition += lineHeight * 1;

                // Titre du signataire
                doc.setFont("helvetica", "bold");
                doc.text(`Le Directeur Capital Humain`, signatureX, yPosition);
                yPosition += lineHeight* 0.7;
                doc.text(`Khouribga,`, signatureX + 20, yPosition);
                yPosition += lineHeight * 6;

                // =============== ZONE DE SIGNATURE ===============
                // Rectangle pour la signature manuscrite (plus petit selon l'image)
                doc.setDrawColor(0, 0, 0);
                doc.setLineWidth(0.5);
                // Pas de rectangle visible dans l'image, juste l'espace pour la signature

                // Placeholder pour l'ID d'attestation (selon l'image)
                doc.setFontSize(11);
                doc.setFont("helvetica", "normal");
                const idStagiaire = stagiaire.idStagiaire || "N/A";
                doc.text(`${idStagiaire}`, marginLeft, yPosition + 15);




                // =============== PIED DE PAGE ===============
                const piedY = pageHeight - 50;

                // Informations légales OCP (selon l'image)
                doc.setFontSize(7);
                doc.setFont("helvetica", "normal");
                doc.setTextColor(0, 0, 0);

                const piedLigne1 = "Société anonyme au capital de 8.287.500.000 DH- Registre de commerce de Casablanca n° 40327 -Identifiant Fiscal n° 02220794- Patente n° 36000670";
                doc.text(piedLigne1, marginLeft, piedY);

                const piedLigne2 = "2-4, rue Al Abtal, Hay Erraha, 20 200 Casablanca,Maroc- Téléphone/standard : +212(0) 5 22 23 20 25/+212(0) 5 22 92 30 00/+212(0) 5 22 92 40 00";
                doc.text(piedLigne2, marginLeft, piedY + 6);

                const piedLigne4 = "www.ocpgroup.ma";
                doc.text(piedLigne4, marginLeft, piedY + 12);




          // Incrémenter le compteur
          axios.post(`/api/attestations/incrementer-telechargement/${stagiaire.idStagiaire}`)
              .catch(() => console.error("Erreur incrémentation téléchargement"));
      });

      doc.save(`Attestations_Multiples_${new Date().toLocaleDateString('fr-FR').replace(/\//g, '-')}.pdf`);
      setTimeout(() => fetchAttestations(), 1000);
  };

  return (
    <Layout >
      <div className="p-8">
        {/* En-tête */}
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Attestations de Stage</h1>
              <p className="text-gray-600">
                Gestion et génération des attestations de fin de stage
              </p>
            </div>
          </div>
        </div>

        {/* Statistiques dynamiques */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Attestations"
            value={stats.total}
            icon={FileText}
            color="text-blue-600"
            bgColor="bg-blue-100"
          />

          <StatCard
            title="Non téléchargées"
            value={stats.nonTelecharges}
            icon={AlertCircle}
            color="text-amber-600"
            bgColor="bg-amber-100"
          />
          <StatCard
            title="Documents complets"
            value={stats.documentsComplets}
            icon={CheckCircle}
            color="text-purple-600"
            bgColor="bg-purple-100"
          />
          <StatCard
            title="Documents Incomplets"
            value={stats.documentsIncomplets}
            icon={AlertTriangle}
            color="text-purple-600"
            bgColor="bg-purple-100"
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
            <div className="flex flex-col sm:flex-row gap-4">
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
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <select
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                  value={filtreTelecharges}
                  onChange={(e) => setFiltreTelecharges(e.target.value)}
                >
                  <option value="tous">Toutes les attestations</option>
                  <option value="telecharges">Déjà téléchargées</option>
                  <option value="non-telecharges">Non téléchargées</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tableau des attestations */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Liste des Attestations ({filteredAttestations.length})
              </CardTitle>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">
                  <CheckSquare className="w-4 h-4 inline mr-1" />
                  {selectedAttestations.length} sélectionnée(s)
                </span>
                <button
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => generateMultiplePDF(selectedAttestations)}
                  disabled={selectedAttestations.length === 0}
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
                <p className="mt-4 text-gray-600">Chargement des attestations...</p>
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
                            selectedAttestations.length === filteredAttestations.length &&
                            filteredAttestations.length > 0
                          }
                          onChange={handleSelectAll}
                        />
                      </TableHead>
                      <TableHead className="font-semibold">CIN</TableHead>
                      <TableHead className="font-semibold">Nom</TableHead>
                      <TableHead className="font-semibold">Prénom</TableHead>
                      <TableHead className="font-semibold">Téléchargements</TableHead>
                      <TableHead className="font-semibold">Statut Documents</TableHead>
                      <TableHead className="font-semibold text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAttestations.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-12">
                          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-500 text-lg">Aucune attestation trouvée</p>
                          <p className="text-gray-400 text-sm">Essayez de modifier vos critères de recherche</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredAttestations.map((attestation, index) => {
                        const stagiaire = attestation.stagiaire;
                        const allDocsReceived = attestation.convocationReçue &&
                          attestation.rapportReçu &&
                          attestation.fichePresenceReçue &&
                          attestation.copieCINReçue &&
                          attestation.appreciationReçue;

                        const attestationExiste = attestation.id !== null;

                        return (
                          <TableRow
                            key={attestation.id}
                            className={`hover:bg-gray-50 transition-colors ${
                              index % 2 === 0 ? 'bg-white' : 'bg-gray-25'
                            }`}
                          >
                            <TableCell>
                              <input
                                type="checkbox"
                                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                checked={selectedAttestations.includes(attestation)}
                                onChange={() => toggleSelection(attestation)}
                              />
                            </TableCell>
                            <TableCell className="font-medium">{stagiaire.cin}</TableCell>
                            <TableCell>{stagiaire.nom}</TableCell>
                            <TableCell>{stagiaire.prenom}</TableCell>
                            <TableCell>
                              <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                attestation.nombreTelechargements > 0
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {attestation.nombreTelechargements}
                              </span>
                            </TableCell>
                            <TableCell>
                              {allDocsReceived ? (
                                <span className="inline-flex items-center gap-1 text-green-600">
                                  <CheckCircle className="w-4 h-4" />
                                  Complet
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-amber-600">
                                  <AlertCircle className="w-4 h-4" />
                                  Incomplet
                                </span>
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="flex justify-center gap-2">
                                {attestationExiste && allDocsReceived ? (
                                  <button
                                    onClick={() => generateAttestationPDF(stagiaire)}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg flex items-center gap-2 transition-colors"
                                  >
                                    <Download className="w-4 h-4" />
                                    PDF
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => openVerificationModal(attestation)}
                                    className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-2 rounded-lg flex items-center gap-2 transition-colors"
                                  >
                                    <Eye className="w-4 h-4" />
                                    Vérifier
                                  </button>
                                )}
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

        {/* Modal de vérification */}
        {modalOpen && selectedAttestation && (
          <ModalVerification
            stagiaire={selectedAttestation.stagiaire}
            onClose={closeModal}
            onUpdate={fetchAttestations}
          />
        )}
      </div>
    </Layout>
  );
}