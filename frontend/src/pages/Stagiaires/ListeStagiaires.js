"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Badge } from "../../components/ui/badge"
import { Alert, AlertDescription } from "../../components/ui/alert"
import Layout from "../../components/Layout"
import DeleteConfirmModal from "../../components/DeleteConfirmModal"
import {
  Eye ,
  Search,
  Edit,
  Trash2,
  UserPlus,
  GraduationCap,
  Building2,
  Briefcase,
  CheckCircle,
  AlertCircle,
  CalendarDays,
} from "lucide-react"
import { useNavigate } from "react-router-dom"

export default function ListeStagiaires() {
  const navigate = useNavigate()
  const [stagiaires, setStagiaires] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all") // New state for status filter
  const [currentUser, setCurrentUser] = useState(() => {
    const storedUser = localStorage.getItem("currentUser")
    return storedUser ? JSON.parse(storedUser) : null
  })

  // États pour la modal de suppression
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    stagiaire: null,
    loading: false,
  })

  // États pour les notifications
  const [notification, setNotification] = useState({
    show: false,
    type: "success",
    message: "",
  })

  useEffect(() => {
    fetchStagiaires()
  }, [])

  const fetchStagiaires = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/stagiaires")
      const data = await response.json()
      setStagiaires(data)
      setLoading(false)
    } catch (err) {
      console.error("Erreur lors du chargement des stagiaires :", err)
      setLoading(false)
      showNotification("error", "Erreur lors du chargement des stagiaires.")
    }
  }

  const showNotification = (type, message) => {
    setNotification({ show: true, type, message })
    setTimeout(() => {
      setNotification({ show: false, type: "success", message: "" })
    }, 5000)
  }

  const filteredStagiaires = stagiaires.filter((stagiaire) => {
    const matchesSearchTerm =
      stagiaire.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      stagiaire.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      stagiaire.cin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      stagiaire.ecole?.nomEcole.toLowerCase().includes(searchTerm.toLowerCase()) ||
      stagiaire.affectation?.nomAffectation.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatusFilter = statusFilter === "all" || stagiaire.statutStage === statusFilter

    return matchesSearchTerm && matchesStatusFilter
  })

  const getStatusColor = (status) => {
    switch (status) {
      case "pas_commence":
        return "bg-amber-100 text-amber-800 border-amber-200"
      case "en_cours":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "termine":
        return "bg-green-100 text-green-800 border-green-200"
      default:
        return "bg-gray-100 text-gray-800 border-gray-200"
    }
  }

  const handleDeleteClick = (stagiaire) => {
    setDeleteModal({
      isOpen: true,
      stagiaire: stagiaire,
      loading: false,
    })
  }

  const handleDeleteConfirm = async () => {
    setDeleteModal((prev) => ({ ...prev, loading: true }))

    try {
      const response = await fetch(`http://localhost:8080/api/stagiaires/${deleteModal.stagiaire.idStagiaire}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Échec de la suppression du stagiaire.")
      }

      setStagiaires(stagiaires.filter((s) => s.idStagiaire !== deleteModal.stagiaire.idStagiaire))

      setDeleteModal({ isOpen: false, stagiaire: null, loading: false })

      showNotification(
        "success",
        `Le stagiaire ${deleteModal.stagiaire.prenom} ${deleteModal.stagiaire.nom} a été supprimé avec succès.`,
      )
    } catch (err) {
      console.error("Erreur lors de la suppression:", err)
      showNotification("error", "Erreur lors de la suppression du stagiaire.")
      setDeleteModal((prev) => ({ ...prev, loading: false }))
    }
  }

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, stagiaire: null, loading: false })
  }

  if (loading) {
    return (
      <Layout currentUser={currentUser}>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout currentUser={currentUser}>
      <div className="space-y-6">
        {/* Notification */}
        {notification.show && (
          <Alert variant={notification.type === "error" ? "destructive" : "default"} className="mb-6">
            {notification.type === "success" ? (
              <CheckCircle className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <AlertDescription>{notification.message}</AlertDescription>
          </Alert>
        )}

        {/* En-tête */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestion des Stagiaires</h1>
            <p className="text-gray-600">Gérez les informations et le suivi des stagiaires OCP Khouribga.</p>
          </div>
          <Button
            onClick={() => navigate("/dashboard/stagiaires/ajouter")}
            className="bg-emerald-600 hover:bg-emerald-700 shadow-lg"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Nouveau stagiaire
          </Button>
        </div>

        {/* Statistiques rapides */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-l-4 border-l-emerald-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stagiaires.length}</p>
                  <p className="text-sm text-gray-600">Total stagiaires</p>
                </div>
                <div className="p-3 bg-emerald-100 rounded-full">
                  <GraduationCap className="h-6 w-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {stagiaires.filter((s) => s.statutStage === "en_cours").length}
                  </p>
                  <p className="text-sm text-gray-600">Stagiaires en cours</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <CalendarDays className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {stagiaires.filter((s) => s.statutStage === "termine").length}
                  </p>
                  <p className="text-sm text-gray-600">Stagiaires terminés</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <CheckCircle className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Barre de recherche et filtre de statut */}
        <Card className="shadow-sm">
          <CardContent className="p-6 flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                placeholder="Rechercher par nom, prénom, CIN, école ou affectation..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-12 text-base w-full"
              />
            </div>
            <div className="relative md:w-1/4">
              <select
                id="statusFilter"
                name="statusFilter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full pl-3 pr-10 h-12 border border-gray-200 rounded-lg focus:border-emerald-500 focus:ring-emerald-500 bg-white text-gray-900 appearance-none"
              >
                <option value="all">Tous les statuts</option>
                <option value="pas_commence">Pas commencé</option>
                <option value="en_cours">En cours</option>
                <option value="termine">Terminé</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tableau des stagiaires */}
        <Card className="shadow-sm">
          <CardHeader className="bg-gray-50 border-b">
            <CardTitle className="text-lg">Liste des Stagiaires ({filteredStagiaires.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Stagiaire
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      CIN
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      École
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Affectation
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredStagiaires.map((stagiaire) => (
                    <tr key={stagiaire.idStagiaire} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-12 w-12">
                            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-sm">
                              <span className="text-sm font-semibold text-white">
                                {stagiaire.prenom?.[0]}
                                {stagiaire.nom?.[0]}
                              </span>
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-semibold text-gray-900">
                              {stagiaire.prenom} {stagiaire.nom}
                            </div>
                            <div className="text-sm text-gray-500">ID: {stagiaire.idStagiaire}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{stagiaire.cin}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Building2 className="h-4 w-4 text-gray-400 mr-2" />
                          <div className="text-sm text-gray-900">
                            {stagiaire.ecole ? `${stagiaire.ecole.nomEcole} (${stagiaire.ecole.ville})` : "N/A"}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Briefcase className="h-4 w-4 text-gray-400 mr-2" />
                          <div className="text-sm text-gray-900">{stagiaire.affectation?.nomAffectation || "N/A"}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge className={`${getStatusColor(stagiaire.statutStage)} border font-medium`}>
                          {stagiaire.statutStage === "pas_commence" && "Pas commencé"}
                          {stagiaire.statutStage === "en_cours" && "En cours"}
                          {stagiaire.statutStage === "termine" && "Terminé"}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-3">
                           {/* Bouton Détails */}
                           <Button
                             variant="ghost"
                             size="sm"
                             className="hover:bg-blue-50 hover:text-blue-600 p-2"
                             onClick={() => navigate(`/dashboard/stagiaires/detail/${stagiaire.idStagiaire}`)}
                             title="Détails du stagiaire"
                           >
                             <Eye className="h-5 w-5" />
                           </Button>

                          {/* Bouton Modifier */}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="hover:bg-emerald-50 hover:text-emerald-600 p-2"
                            onClick={() => navigate(`/dashboard/stagiaires/modifier/${stagiaire.idStagiaire}`)}
                            title="Modifier le stagiaire"
                          >
                            <Edit className="h-5 w-5" />
                          </Button>

                          {/* Bouton Supprimer */}
                          <Button
                            size="sm"
                            className="bg-red-500 hover:bg-red-600 text-white p-2 group relative"
                            onClick={() => handleDeleteClick(stagiaire)}
                            title="Supprimer le stagiaire"
                          >
                            <Trash2 className="h-5 w-5 transition-all duration-200" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredStagiaires.length === 0 && (
              <div className="text-center py-12">
                <GraduationCap className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <div className="text-gray-500 text-lg font-medium">Aucun stagiaire trouvé</div>
                <div className="text-gray-400 text-sm">Essayez de modifier vos critères de recherche</div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Modal de confirmation de suppression */}
        <DeleteConfirmModal
          isOpen={deleteModal.isOpen}
          onClose={handleDeleteCancel}
          onConfirm={handleDeleteConfirm}
          userName={deleteModal.stagiaire ? `${deleteModal.stagiaire.prenom} ${deleteModal.stagiaire.nom}` : ""}
          loading={deleteModal.loading}
          type="stagiaire"
        />
      </div>
    </Layout>
  )
}
