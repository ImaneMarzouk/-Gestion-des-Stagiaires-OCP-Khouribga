"use client"

import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Label } from "../../components/ui/label"
import { Alert, AlertDescription } from "../../components/ui/alert"
import Layout from "../../components/Layout"
import { Edit, Briefcase, Building, ArrowLeft, CheckCircle, AlertCircle, Save } from "lucide-react"

export default function ModifierAffectation() {
  const { idAffectation } = useParams() // Récupère l'ID de l'affectation depuis l'URL
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    nomAffectation: "",
    idEntite: "", // ID de l'entité associée
  })
  const [originalData, setOriginalData] = useState({}) // Pour détecter les changements
  const [entites, setEntites] = useState([]) // Liste des entités disponibles
  const [loading, setLoading] = useState(true) // Pour le chargement initial des données
  const [submitting, setSubmitting] = useState(false) // Pour la soumission du formulaire
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [currentUser, setCurrentUser] = useState(() => {
    return JSON.parse(localStorage.getItem("currentUser") || "{}")
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 1. Récupérer la liste des entités
        const entitesResponse = await fetch("http://localhost:8080/api/entites")
        if (!entitesResponse.ok) {
          throw new Error("Erreur lors du chargement des entités.")
        }
        const entitesData = await entitesResponse.json()
        setEntites(entitesData)

        // 2. Récupérer les informations de l'affectation
        const affectationResponse = await fetch(`http://localhost:8080/api/affectations/${idAffectation}`)
        if (!affectationResponse.ok) {
          throw new Error("Affectation non trouvée.")
        }
        const affectationData = await affectationResponse.json()

        const initialFormData = {
          nomAffectation: affectationData.nomAffectation,
          idEntite: affectationData.entite ? affectationData.entite.idEntite.toString() : "", // Assurez-vous que l'ID est une chaîne
        }

        setFormData(initialFormData)
        setOriginalData(initialFormData) // Stocke les données originales pour la comparaison
        setLoading(false)
      } catch (err) {
        setError(err.message)
        setLoading(false)
      }
    }

    fetchData()
  }, [idAffectation]) // Déclenche le fetch quand l'ID change

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (error) setError(null) // Réinitialiser l'erreur lors de la saisie
  }

  const validateForm = () => {
    if (!formData.nomAffectation.trim()) return "Le nom de l'affectation est requis."
    if (!formData.idEntite) return "L'entité est requise."
    return null
  }

  const hasChanges = () => {
    return formData.nomAffectation !== originalData.nomAffectation || formData.idEntite !== originalData.idEntite
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    if (!hasChanges()) {
      setError("Aucune modification détectée.")
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch(`http://localhost:8080/api/affectations/${idAffectation}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nomAffectation: formData.nomAffectation,
          idEntite: Number.parseInt(formData.idEntite), // Convertir en nombre
        }),
      })

      if (!response.ok) {
        const errorData = await response.text()
        throw new Error(errorData || "Erreur lors de la mise à jour de l'affectation.")
      }

      const result = await response.json()
      setSuccess(true)

      // Redirection après 2 secondes
      setTimeout(() => {
        navigate("/dashboard/affectations")
      }, 2000)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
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

  if (success) {
    return (
      <Layout currentUser={currentUser}>
        <div className="max-w-2xl mx-auto">
          <Card className="shadow-lg border-0">
            <CardContent className="p-12 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Affectation modifiée avec succès !</h2>
              <p className="text-gray-600 mb-6">
                Les informations de l'affectation <strong>{formData.nomAffectation}</strong> ont été mises à jour.
              </p>
              <div className="text-sm text-gray-500">Redirection automatique vers la liste des affectations...</div>
            </CardContent>
          </Card>
        </div>
      </Layout>
    )
  }

  return (
    <Layout currentUser={currentUser}>
      <div className="space-y-6">
        {/* En-tête avec navigation */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">

            <div>
              <h1 className="text-3xl font-bold text-gray-900">Modifier l'affectation</h1>
              <p className="text-gray-600">
                Modification des informations de <span className="font-medium">{originalData.nomAffectation}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Formulaire */}
        <div className="max-w-2xl mx-auto">
          <Card className="shadow-lg border-0">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Edit className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-xl text-gray-900">Informations de l'affectation</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Modifiez les champs nécessaires</p>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-8">
              {error && (
                <Alert variant="destructive" className="mb-6">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Nom de l'affectation */}
                <div className="space-y-2">
                  <Label htmlFor="nomAffectation" className="text-sm font-medium text-gray-700">
                    Nom de l'affectation *
                  </Label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      id="nomAffectation"
                      name="nomAffectation"
                      placeholder="Nom de l'affectation"
                      value={formData.nomAffectation}
                      onChange={handleChange}
                      className="pl-10 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                {/* Entité associée */}
                <div className="space-y-2">
                  <Label htmlFor="idEntite" className="text-sm font-medium text-gray-700">
                    Entité associée *
                  </Label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <select
                      id="idEntite"
                      name="idEntite"
                      value={formData.idEntite}
                      onChange={handleChange}
                      className="w-full pl-10 h-12 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-blue-500 bg-white text-gray-900"
                      required
                    >
                      <option value="">-- Choisir une entité --</option>
                      {entites.map((entite) => (
                        <option key={entite.idEntite} value={entite.idEntite}>
                          {entite.nomEntite}
                        </option>
                      ))}
                    </select>
                  </div>
                  {entites.length === 0 && !loading && (
                    <p className="text-sm text-red-500">Aucune entité disponible. Veuillez en créer une.</p>
                  )}
                </div>

                {/* Indicateur de modifications */}
                {hasChanges() && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <div className="flex items-start space-x-2">
                      <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
                      <span className="text-sm text-amber-800 font-medium">Modifications détectées</span>
                    </div>
                  </div>
                )}

                {/* Boutons */}
                <div className="flex space-x-4 pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/affectations/ListeAffectations")}
                    className="flex-1 h-12"
                  >
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting || !hasChanges()}
                    className="flex-1 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold shadow-lg disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Mise à jour...
                      </>
                    ) : (
                      <>
                        <Save className="h-0 w-4 mr-2" />
                        Mettre à jour
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  )
}
