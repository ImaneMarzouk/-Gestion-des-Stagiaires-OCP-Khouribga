"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Label } from "../../components/ui/label"
import { Alert, AlertDescription } from "../../components/ui/alert"
import Layout from "../../components/Layout"
import { Plus, Briefcase, Building, ArrowLeft, CheckCircle, AlertCircle } from "lucide-react"

export default function AjouterAffectation() {
  const [nomAffectation, setNomAffectation] = useState("")
  const [entites, setEntites] = useState([])
  const [idEntite, setIdEntite] = useState("") // ID de l'entité existante sélectionnée
  const [mode, setMode] = useState("existant") // "existant" ou "nouveau"
  const [nouvelleEntite, setNouvelleEntite] = useState("") // Nom de la nouvelle entité
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [currentUser, setCurrentUser] = useState(() => {
    return JSON.parse(localStorage.getItem("currentUser") || "{}")
  })

  const navigate = useNavigate()

  useEffect(() => {
    const fetchEntites = async () => {
      try {
        const response = await fetch("http://localhost:8080/api/entites")
        if (!response.ok) {
          throw new Error("Erreur lors du chargement des entités.")
        }
        const data = await response.json()
        setEntites(data)
        if (data.length > 0) {
          setIdEntite(data[0].idEntite.toString()) // Sélectionne la première entité par défaut
        }
      } catch (err) {
        console.error("Erreur lors du chargement des entités :", err)
        setError("Impossible de charger les entités existantes.")
      }
    }
    fetchEntites()
  }, [])

  const validateForm = () => {
    if (!nomAffectation.trim()) return "Le nom de l'affectation est requis."
    if (mode === "existant" && !idEntite) return "Veuillez choisir une entité existante."
    if (mode === "nouveau" && !nouvelleEntite.trim()) return "Le nom de la nouvelle entité est requis."
    return null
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

    setLoading(true)
    let entiteIdToUse = idEntite
    let response

    try {
      // Si l'utilisateur choisit d'ajouter une nouvelle entité
      if (mode === "nouveau") {
        response = await fetch("http://localhost:8080/api/entites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nomEntite: nouvelleEntite }),
        })
        if (!response.ok) {
          const errorData = await response.text()
          throw new Error(errorData || "Erreur lors de la création de la nouvelle entité.")
        }
        const newEntite = await response.json()
        entiteIdToUse = newEntite.idEntite.toString()
        // Mettre à jour la liste des entités pour inclure la nouvelle
        setEntites((prev) => [...prev, newEntite])
      }

      // Ensuite, ajouter l'affectation
      response = await fetch("http://localhost:8080/api/affectations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nomAffectation, idEntite: Number.parseInt(entiteIdToUse) }),
      })
      if (!response.ok) {
        const errorData = await response.text()
        throw new Error(errorData || "Erreur lors de l'ajout de l'affectation.")
      }

      setSuccess(true)
      setNomAffectation("")
      setIdEntite(entites.length > 0 ? entites[0].idEntite.toString() : "") // Réinitialise à la première entité
      setNouvelleEntite("")

      // Redirection après 2 secondes
      setTimeout(() => {
        navigate("/affectations/ListeAffectations")
      }, 2000)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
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
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Affectation ajoutée avec succès !</h2>
              <p className="text-gray-600 mb-6">
                L'affectation <strong>{nomAffectation}</strong> a été ajoutée.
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
              <h1 className="text-3xl font-bold text-gray-900">Ajouter une Affectation</h1>
              <p className="text-gray-600">Créer une nouvelle affectation et l'associer à une entité</p>
            </div>
          </div>
        </div>

        {/* Formulaire */}
        <div className="max-w-2xl mx-auto">
          <Card className="shadow-lg border-0">
            <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <Plus className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <CardTitle className="text-xl text-gray-900">Informations de l'affectation</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">Remplissez tous les champs requis</p>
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
                      placeholder="Ex: Service RH, Département IT"
                      value={nomAffectation}
                      onChange={(e) => setNomAffectation(e.target.value)}
                      className="pl-10 h-12 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                      required
                    />
                  </div>
                </div>

                {/* Mode de sélection d'entité */}
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">Mode de sélection d'entité *</Label>
                  <div className="flex items-center space-x-6">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        value="existant"
                        checked={mode === "existant"}
                        onChange={() => setMode("existant")}
                        className="form-radio h-4 w-4 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-gray-700">Entité existante</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        value="nouveau"
                        checked={mode === "nouveau"}
                        onChange={() => setMode("nouveau")}
                        className="form-radio h-4 w-4 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-gray-700">Nouvelle entité</span>
                    </label>
                  </div>
                </div>

                {/* Champs conditionnels */}
                {mode === "existant" ? (
                  <div className="space-y-2">
                    <Label htmlFor="idEntite" className="text-sm font-medium text-gray-700">
                      Choisir une entité *
                    </Label>
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <select
                        id="idEntite"
                        name="idEntite"
                        value={idEntite}
                        onChange={(e) => setIdEntite(e.target.value)}
                        className="w-full pl-10 h-12 border border-gray-200 rounded-lg focus:border-emerald-500 focus:ring-emerald-500 bg-white text-gray-900"
                        required
                      >
                        <option value="">-- Choisir --</option>
                        {entites.map((entite) => (
                          <option key={entite.idEntite} value={entite.idEntite}>
                            {entite.nomEntite}
                          </option>
                        ))}
                      </select>
                    </div>
                    {entites.length === 0 && !loading && (
                      <p className="text-sm text-red-500">Aucune entité disponible. Veuillez en créer une nouvelle.</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="nouvelleEntite" className="text-sm font-medium text-gray-700">
                      Nom de la nouvelle entité *
                    </Label>
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <Input
                        id="nouvelleEntite"
                        name="nouvelleEntite"
                        placeholder="Ex: Direction Générale"
                        value={nouvelleEntite}
                        onChange={(e) => setNouvelleEntite(e.target.value)}
                        className="pl-10 h-12 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                        required
                      />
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
                    disabled={loading}
                    className="flex-1 h-12 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold shadow-lg"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Ajout...
                      </>
                    ) : (
                      <>
                        <Plus className="h-0 w-4 mr-2" />
                        Ajouter l'affectation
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
