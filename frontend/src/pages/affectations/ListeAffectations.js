"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Alert, AlertDescription } from "../../components/ui/alert"
import Layout from "../../components/Layout"
import DeleteConfirmModal from "../../components/DeleteConfirmModal"
import {
  Search,
  Edit,
  Trash2,
  Plus,
  Briefcase,
  Building,
  CheckCircle,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react"
import { useNavigate } from "react-router-dom"

export default function ListeAffectations() {
  const navigate = useNavigate()
  const [data, setData] = useState({}) // Affectations groupées par entité
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentUser, setCurrentUser] = useState(() => {
    const storedUser = localStorage.getItem("currentUser")
    return storedUser ? JSON.parse(storedUser) : null
  })

  // États pour la modal de suppression
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    affectation: null,
    loading: false,
  })

  // États pour les notifications
  const [notification, setNotification] = useState({
    show: false,
    type: "success",
    message: "",
  })

  // État pour gérer l'ouverture/fermeture des groupes d'entités
  const [openEntities, setOpenEntities] = useState({})

  useEffect(() => {
    fetchAffectations()
  }, [])

  const fetchAffectations = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/affectations/grouped")
      const fetchedData = await response.json()
      setData(fetchedData)
      // Initialiser tous les groupes comme ouverts par défaut
      const initialOpenState = Object.keys(fetchedData).reduce((acc, key) => {
        acc[key] = true
        return acc
      }, {})
      setOpenEntities(initialOpenState)
      setLoading(false)
    } catch (err) {
      console.error("Erreur lors du chargement des affectations :", err)
      setLoading(false)
      showNotification("error", "Erreur lors du chargement des affectations.")
    }
  }

  const showNotification = (type, message) => {
    setNotification({ show: true, type, message })
    setTimeout(() => {
      setNotification({ show: false, type: "success", message: "" })
    }, 5000)
  }

  // Filtrer les affectations groupées
  const filteredData = Object.entries(data).reduce((acc, [entite, affectations]) => {
    const lowerCaseSearchTerm = searchTerm.toLowerCase()
    const filteredAffectations = affectations.filter(
      (aff) =>
        aff.nomAffectation.toLowerCase().includes(lowerCaseSearchTerm) ||
        entite.toLowerCase().includes(lowerCaseSearchTerm),
    )
    if (filteredAffectations.length > 0) {
      acc[entite] = filteredAffectations
    }
    return acc
  }, {})

  // Calcul des statistiques
  const totalAffectations = Object.values(data).flat().length
  const totalEntities = Object.keys(data).length

  const handleAjouterAffectation = () => {
    navigate("/affectations/AjouterAffectation") // Assurez-vous que cette route existe
  }

  const handleEditClick = (idAffectation) => {
    navigate(`/affectations/ModifierAffectation/${idAffectation}`) // Assurez-vous que cette route existe
  }

  const handleDeleteClick = (affectation) => {
    setDeleteModal({
      isOpen: true,
      affectation: affectation,
      loading: false,
    })
  }

  const handleDeleteConfirm = async () => {
    setDeleteModal((prev) => ({ ...prev, loading: true }))

    try {
      const response = await fetch(`http://localhost:8080/api/affectations/${deleteModal.affectation.idAffectation}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Échec de la suppression de l'affectation.")
      }

      // Re-fetch les données pour mettre à jour la liste après suppression
      await fetchAffectations()

      // Fermer la modal
      setDeleteModal({ isOpen: false, affectation: null, loading: false })

      // Afficher notification de succès
      showNotification(
        "success",
        `L'affectation "${deleteModal.affectation.nomAffectation}" a été supprimée avec succès.`,
      )
    } catch (err) {
      console.error("Erreur lors de la suppression :", err)
      showNotification("error", "Erreur lors de la suppression de l'affectation.")
      setDeleteModal((prev) => ({ ...prev, loading: false }))
    }
  }

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, affectation: null, loading: false })
  }

  const toggleEntityGroup = (entiteName) => {
    setOpenEntities((prev) => ({
      ...prev,
      [entiteName]: !prev[entiteName],
    }))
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestion des Affectations</h1>
            <p className="text-gray-600">Organisez et gérez les affectations par entité.</p>
          </div>
          <Button onClick={handleAjouterAffectation} className="bg-emerald-600 hover:bg-emerald-700 shadow-lg">
            <Plus className="h-4 w-4 mr-2" />
            Nouvelle Affectation
          </Button>
        </div>

        {/* Statistiques rapides */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-l-4 border-l-emerald-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-900">{totalAffectations}</p>
                  <p className="text-sm text-gray-600">Total Affectations</p>
                </div>
                <div className="p-3 bg-emerald-100 rounded-full">
                  <Briefcase className="h-6 w-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-900">{totalEntities}</p>
                  <p className="text-sm text-gray-600">Entités distinctes</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Building className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Barre de recherche */}
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                placeholder="Rechercher par nom d'affectation ou entité..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-12 text-base"
              />
            </div>
          </CardContent>
        </Card>

        {/* Liste des affectations par entité */}
        <div className="space-y-6">
          {Object.keys(filteredData).length > 0 ? (
            Object.entries(filteredData).map(([entite, affectations]) => (
              <Card key={entite} className="shadow-sm">
                <CardHeader className="bg-gray-50 border-b flex flex-row items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Building className="h-5 w-5 text-gray-600" />
                    {entite} ({affectations.length})
                  </CardTitle>
                  <Button variant="ghost" size="sm" onClick={() => toggleEntityGroup(entite)}>
                    {openEntities[entite] ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                  </Button>
                </CardHeader>
                {openEntities[entite] && (
                  <CardContent className="p-0">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-white">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Affectation
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {affectations.map((aff) => (
                            <tr key={aff.idAffectation} className="hover:bg-gray-50 transition-colors">
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="flex items-center">
                                  <div className="flex-shrink-0 h-10 w-10">
                                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center shadow-sm">
                                      <Briefcase className="h-5 w-5 text-white" />
                                    </div>
                                  </div>
                                  <div className="ml-4">
                                    <div className="text-sm font-semibold text-gray-900">{aff.nomAffectation}</div>
                                    <div className="text-xs text-gray-500">ID: {aff.idAffectation}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex space-x-3">
                                  {/* Bouton Modifier */}
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="hover:bg-emerald-50 hover:text-emerald-600 p-2"
                                    onClick={() => handleEditClick(aff.idAffectation)}
                                    title="Modifier l'affectation"
                                  >
                                    <Edit className="h-5 w-5" />
                                  </Button>

                                  {/* Bouton Supprimer */}
                                  <Button
                                    size="sm"
                                    className="bg-red-500 hover:bg-red-600 text-white p-2 group relative"
                                    onClick={() => handleDeleteClick(aff)}
                                    title="Supprimer l'affectation"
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
                  </CardContent>
                )}
              </Card>
            ))
          ) : (
            <div className="text-center py-12">
              <Briefcase className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <div className="text-gray-500 text-lg font-medium">Aucune affectation trouvée</div>
              <div className="text-gray-400 text-sm">Essayez de modifier vos critères de recherche</div>
            </div>
          )}
        </div>

        {/* Modal de confirmation de suppression */}
        <DeleteConfirmModal
          isOpen={deleteModal.isOpen}
          onClose={handleDeleteCancel}
          onConfirm={handleDeleteConfirm}
          userName={deleteModal.affectation ? deleteModal.affectation.nomAffectation : ""}
          loading={deleteModal.loading}
          type="affectation" // Nouveau type pour la modal
        />
      </div>
    </Layout>
  )
}
