"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Badge } from "../../components/ui/badge"
import { Alert, AlertDescription } from "../../components/ui/alert"
import Layout from "../../components/Layout"
import DeleteConfirmModal from "../../components/DeleteConfirmModal"
import { Search, Edit, Trash2, Plus, School, MapPin, Building2, CheckCircle, AlertCircle } from "lucide-react"
import { useNavigate } from "react-router-dom"

export default function ListeEcoles() {
  const navigate = useNavigate()
  const [ecoles, setEcoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentUser, setCurrentUser] = useState(() => {
    const storedUser = localStorage.getItem("currentUser")
    return storedUser ? JSON.parse(storedUser) : null
  })

  // États pour la modal de suppression
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    ecole: null,
    loading: false,
  })

  // États pour les notifications
  const [notification, setNotification] = useState({
    show: false,
    type: "success",
    message: "",
  })

  useEffect(() => {
    fetchEcoles()
  }, [])

  const fetchEcoles = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/ecoles")
      const data = await response.json()
      setEcoles(data)
      setLoading(false)
    } catch (err) {
      console.error("Erreur lors du chargement", err)
      setLoading(false)
      showNotification("error", "Erreur lors du chargement des écoles")
    }
  }

  const showNotification = (type, message) => {
    setNotification({ show: true, type, message })
    setTimeout(() => {
      setNotification({ show: false, type: "success", message: "" })
    }, 5000)
  }

  const filteredEcoles = ecoles.filter(
    (ecole) =>
      ecole.nomEcole.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ecole.ville.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Obtenir les villes uniques pour les statistiques
  const villesUniques = [...new Set(ecoles.map((ecole) => ecole.ville))].length

  const handleDeleteClick = (ecole) => {
    setDeleteModal({
      isOpen: true,
      ecole: ecole,
      loading: false,
    })
  }

  const handleDeleteConfirm = async () => {
    setDeleteModal((prev) => ({ ...prev, loading: true }))

    try {
      const response = await fetch(`http://localhost:8080/api/ecoles/${deleteModal.ecole.idEcole}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Échec de la suppression")
      }

      // Mettre à jour la liste des écoles
      setEcoles(ecoles.filter((e) => e.idEcole !== deleteModal.ecole.idEcole))

      // Fermer la modal
      setDeleteModal({ isOpen: false, ecole: null, loading: false })

      // Afficher notification de succès
      showNotification("success", `L'école ${deleteModal.ecole.nomEcole} a été supprimée avec succès`)
    } catch (err) {
      console.error("Erreur lors de la suppression:", err)
      showNotification("error", "Erreur lors de la suppression de l'école")
      setDeleteModal((prev) => ({ ...prev, loading: false }))
    }
  }

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, ecole: null, loading: false })
  }

  // Les permissions sont gérées directement dans le JSX pour la visibilité des boutons.
  // La logique métier de l'API doit toujours vérifier les permissions côté serveur.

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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestion des Écoles</h1>
            <p className="text-gray-600">Gérez les établissements partenaires du système OCP Khouribga</p>
          </div>
          <Button
            onClick={() => navigate("/ecoles/AjouterEcole")}
            className="bg-emerald-600 hover:bg-emerald-700 shadow-lg"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nouvelle école
          </Button>
        </div>

        {/* Statistiques rapides */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-l-4 border-l-emerald-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-900">{ecoles.length}</p>
                  <p className="text-sm text-gray-600">Total écoles</p>
                </div>
                <div className="p-3 bg-emerald-100 rounded-full">
                  <School className="h-6 w-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-900">{villesUniques}</p>
                  <p className="text-sm text-gray-600">Villes couvertes</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <MapPin className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {ecoles.filter((e) => e.ville === "Khouribga").length}
                  </p>
                  <p className="text-sm text-gray-600">Écoles locales</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Building2 className="h-6 w-6 text-purple-600" />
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
                placeholder="Rechercher par nom d'école ou ville..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-12 text-base"
              />
            </div>
          </CardContent>
        </Card>

        {/* Tableau des écoles */}
        <Card className="shadow-sm">
          <CardHeader className="bg-gray-50 border-b">
            <CardTitle className="text-lg">Liste des Écoles ({filteredEcoles.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      École
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ville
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
                  {filteredEcoles.map((ecole) => (
                    <tr key={ecole.idEcole} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-12 w-12">
                            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-sm">
                              <School className="h-6 w-6 text-white" />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-semibold text-gray-900">{ecole.nomEcole}</div>
                            <div className="text-sm text-gray-500">ID: {ecole.idEcole}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                          <div className="text-sm text-gray-900">{ecole.ville}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge
                          className={`${
                            ecole.ville === "Khouribga"
                              ? "bg-green-100 text-green-800 border-green-200"
                              : "bg-blue-100 text-blue-800 border-blue-200"
                          } border font-medium`}
                        >
                          {ecole.ville === "Khouribga" ? "Local" : "Partenaire"}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-3">
                          {/* Bouton Modifier */}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="hover:bg-emerald-50 hover:text-emerald-600 p-2"
                            onClick={() => navigate(`/ecoles/ModifierEcole/${ecole.idEcole}`)}
                            title="Modifier l'école"
                          >
                            <Edit className="h-5 w-5" />
                          </Button>

                          {/* Bouton Supprimer - toujours visible */}
                          <Button
                            size="sm"
                            className="bg-red-500 hover:bg-red-600 text-white p-2 group relative" // Bouton rouge solide
                            onClick={() => handleDeleteClick(ecole)} // Toujours cliquable
                            title="Supprimer l'école"
                          >
                            <Trash2 className="h-5 w-5 transition-all duration-200" />
                            {/* L'icône X survolée est retirée pour un bouton solide */}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredEcoles.length === 0 && (
              <div className="text-center py-12">
                <School className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <div className="text-gray-500 text-lg font-medium">Aucune école trouvée</div>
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
          userName={deleteModal.ecole ? deleteModal.ecole.nomEcole : ""}
          loading={deleteModal.loading}
          type="ecole"
        />
      </div>

    </Layout>
  )
}
