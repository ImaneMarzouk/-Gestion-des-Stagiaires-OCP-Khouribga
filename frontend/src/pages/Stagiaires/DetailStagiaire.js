"use client"

import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { Button } from "../../components/ui/button" // Import Button for the back button
import Layout from "../../components/Layout" // Assuming Layout is in this path
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  CalendarDays,
  DollarSign,
  FileText,
  School,
  Briefcase,
  Shield,
  AlertCircle,
} from "lucide-react"

export default function DetailStagiaire() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [stagiaire, setStagiaire] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentUser, setCurrentUser] = useState(() => {
    // Retrieve currentUser from localStorage, similar to other components
    return JSON.parse(localStorage.getItem("currentUser") || "{}")
  })

  useEffect(() => {
    const fetchStagiaireDetails = async () => {
      try {
        setLoading(true)
        const response = await fetch(`http://localhost:8080/api/stagiaires/${id}`)
        if (!response.ok) {
          throw new Error("Stagiaire non trouvé.")
        }
        const data = await response.json()
        setStagiaire(data)
      } catch (err) {
        console.error("Erreur lors du chargement des détails du stagiaire :", err)
        setError(err.message || "Impossible de charger les détails du stagiaire.")
      } finally {
        setLoading(false)
      }
    }
    fetchStagiaireDetails()
  }, [id])

  if (loading) {
    return (
      <Layout currentUser={currentUser}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
      </Layout>
    )
  }

  if (error) {
    return (
      <Layout currentUser={currentUser}>
        <div className="max-w-2xl mx-auto p-6">
          <Card className="shadow-lg border-0">
            <CardHeader className="bg-red-50 border-b">
              <CardTitle className="text-xl text-red-800">Erreur</CardTitle>
            </CardHeader>
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="h-8 w-8 text-red-600" />
              </div>
              <p className="text-red-700">{error}</p>
              <Button onClick={() => navigate(-1)} className="mt-6">
                <ArrowLeft className="w-4 h-4 mr-2" /> Retour
              </Button>
            </CardContent>
          </Card>
        </div>
      </Layout>
    )
  }

  if (!stagiaire) {
    return (
      <Layout currentUser={currentUser}>
        <p className="text-center p-4">Aucune donnée de stagiaire disponible.</p>
      </Layout>
    )
  }

  return (
    <Layout currentUser={currentUser}>
      <div className="space-y-6 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">

            <div>
              <h1 className="text-3xl font-bold text-gray-900">Détails du stagiaire</h1>
              <p className="text-gray-600">
                Informations complètes sur {stagiaire.prenom} {stagiaire.nom}
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto">
          <Card className="shadow-lg border-0">
            <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <User className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <CardTitle className="text-xl text-gray-900">Informations personnelles</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Détails de base du stagiaire</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-700">
              <div className="space-y-2">
                <p className="font-medium text-gray-900 flex items-center">
                  <User className="w-4 h-4 mr-2 text-gray-500" />
                  Nom complet :
                </p>
                <p className="ml-6">
                  {stagiaire.prenom} {stagiaire.nom}
                </p>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-gray-900 flex items-center">
                  <FileText className="w-4 h-4 mr-2 text-gray-500" />
                  CIN :
                </p>
                <p className="ml-6">{stagiaire.cin}</p>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-gray-900 flex items-center">
                  <Mail className="w-4 h-4 mr-2 text-gray-500" />
                  Email :
                </p>
                <p className="ml-6">{stagiaire.email || "Non renseigné"}</p>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-gray-900 flex items-center">
                  <Phone className="w-4 h-4 mr-2 text-gray-500" />
                  Téléphone :
                </p>
                <p className="ml-6">{stagiaire.numeroTelephone || "Non renseigné"}</p>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-gray-900 flex items-center">
                  <User className="w-4 h-4 mr-2 text-gray-500" />
                  Sexe :
                </p>
                <p className="ml-6">{stagiaire.sexe === "M" ? "Masculin" : "Féminin"}</p>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-gray-900 flex items-center">
                  <FileText className="w-4 h-4 mr-2 text-gray-500" />
                  Symbole Entité :
                </p>
                <p className="ml-6">{stagiaire.symboleEntite || "Non renseigné"}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg border-0 mt-6">
            <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <CalendarDays className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <CardTitle className="text-xl text-gray-900">Informations de stage</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Détails spécifiques au stage</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-700">
              <div className="space-y-2">
                <p className="font-medium text-gray-900 flex items-center">
                  <CalendarDays className="w-4 h-4 mr-2 text-gray-500" />
                  Date début stage :
                </p>
                <p className="ml-6">{stagiaire.dateDebutStage}</p>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-gray-900 flex items-center">
                  <CalendarDays className="w-4 h-4 mr-2 text-gray-500" />
                  Date fin stage :
                </p>
                <p className="ml-6">{stagiaire.dateFinStage}</p>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-gray-900 flex items-center">
                  <FileText className="w-4 h-4 mr-2 text-gray-500" />
                  Statut du stage :
                </p>
                <p className="ml-6">
                  {stagiaire.statutStage === "pas_commence" && "Pas commencé"}
                  {stagiaire.statutStage === "en_cours" && "En cours"}
                  {stagiaire.statutStage === "termine" && "Terminé"}
                </p>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-gray-900 flex items-center">
                  <User className="w-4 h-4 mr-2 text-gray-500" />
                  Parrain de stage :
                </p>
                <p className="ml-6">{stagiaire.parrainStage || "Non renseigné"}</p>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-gray-900 flex items-center">
                  <DollarSign className="w-4 h-4 mr-2 text-gray-500" />
                  Rémunération :
                </p>
                <p className="ml-6">{stagiaire.remuneration ? "Oui" : "Non"}</p>
              </div>
              {stagiaire.remuneration && (
                <div className="space-y-2">
                  <p className="font-medium text-gray-900 flex items-center">
                    <DollarSign className="w-4 h-4 mr-2 text-gray-500" />
                    Montant mensuel :
                  </p>
                  <p className="ml-6">{stagiaire.montantMensuel ? `${stagiaire.montantMensuel} MAD` : "N/A"}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-lg border-0 mt-6">
            <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <School className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <CardTitle className="text-xl text-gray-900">Informations académiques et d'affectation</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Détails sur l'école et l'affectation</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-700">
              <div className="space-y-2">
                <p className="font-medium text-gray-900 flex items-center">
                  <School className="w-4 h-4 mr-2 text-gray-500" />
                  École :
                </p>
                <p className="ml-6">
                  {stagiaire.ecole?.nomEcole} ({stagiaire.ecole?.ville})
                </p>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-gray-900 flex items-center">
                  <FileText className="w-4 h-4 mr-2 text-gray-500" />
                  Année d'étude :
                </p>
                <p className="ml-6">{stagiaire.anneeEtude}</p>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-gray-900 flex items-center">
                  <FileText className="w-4 h-4 mr-2 text-gray-500" />
                  Spécialité :
                </p>
                <p className="ml-6">{stagiaire.specialite}</p>
              </div>
              <div className="space-y-2">
                <p className="font-medium text-gray-900 flex items-center">
                  <Briefcase className="w-4 h-4 mr-2 text-gray-500" />
                  Affectation (Service) :
                </p>
                <p className="ml-6">{stagiaire.affectation?.nomAffectation}</p>
              </div>

            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  )
}
