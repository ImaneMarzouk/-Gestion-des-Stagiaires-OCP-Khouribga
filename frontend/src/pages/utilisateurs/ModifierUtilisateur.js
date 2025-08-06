"use client"

import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Label } from "../../components/ui/label"
import { Alert, AlertDescription } from "../../components/ui/alert"
import Layout from "../../components/Layout"
import { Edit, User, Mail, Lock, Shield, ArrowLeft, CheckCircle, AlertCircle, Eye, EyeOff, Save } from "lucide-react"

export default function ModifierUtilisateur() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    email: "",
    motDePasse: "",
    typeUtilisateur: "RESPONSABLE",
  })

  const [originalData, setOriginalData] = useState({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [currentUser, setCurrentUser] = useState(() => {
    return JSON.parse(localStorage.getItem("user") || "{}")
  })

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch(`http://localhost:8080/api/utilisateurs/${id}`)
        if (!response.ok) {
          throw new Error("Utilisateur non trouvé")
        }

        const data = await response.json()
        const userData = {
          nom: data.nom,
          prenom: data.prenom,
          email: data.email,
          motDePasse: "", // Ne pas préremplir le mot de passe
          typeUtilisateur: data.typeUtilisateur,
        }

        setFormData(userData)
        setOriginalData(userData)
        setLoading(false)
      } catch (err) {
        setError(err.message)
        setLoading(false)
      }
    }

    fetchUser()
  }, [id])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    // Réinitialiser les messages d'erreur quand l'utilisateur tape
    if (error) setError(null)
  }

  const validateForm = () => {
    if (!formData.nom.trim()) return "Le nom est requis"
    if (!formData.prenom.trim()) return "Le prénom est requis"
    if (!formData.email.trim()) return "L'email est requis"

    if (formData.motDePasse && formData.motDePasse.length < 6) {
      return "Le mot de passe doit contenir au moins 6 caractères"
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) return "Format d'email invalide"

    return null
  }

  const hasChanges = () => {
    return (
      formData.nom !== originalData.nom ||
      formData.prenom !== originalData.prenom ||
      formData.email !== originalData.email ||
      formData.typeUtilisateur !== originalData.typeUtilisateur ||
      formData.motDePasse.trim() !== ""
    )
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
      setError("Aucune modification détectée")
      return
    }

    setSubmitting(true)

    try {
      // Préparer les données à envoyer
      const dataToSend = { ...formData }
      if (!dataToSend.motDePasse.trim()) {
        delete dataToSend.motDePasse
      }

      const response = await fetch(`http://localhost:8080/api/utilisateurs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSend),
      })

      if (!response.ok) {
        const errorData = await response.text()
        throw new Error(errorData || "Erreur lors de la mise à jour")
      }

      const result = await response.json()
      setSuccess(true)

      // Redirection après 2 secondes
      setTimeout(() => {
        navigate("/utilisateurs/ListeUtilisateurs")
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
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Utilisateur modifié avec succès !</h2>
              <p className="text-gray-600 mb-6">
                Les informations de{" "}
                <strong>
                  {formData.prenom} {formData.nom}
                </strong>{" "}
                ont été mises à jour.
              </p>
              <div className="text-sm text-gray-500">Redirection automatique vers la liste des utilisateurs...</div>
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
              <h1 className="text-3xl font-bold text-gray-900">Modifier l'utilisateur</h1>
              <p className="text-gray-600">
                Modification des informations de{" "}
                <span className="font-medium">
                  {originalData.prenom} {originalData.nom}
                </span>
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
                  <CardTitle className="text-xl text-gray-900">Informations utilisateur</CardTitle>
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
                {/* Nom et Prénom */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="nom" className="text-sm font-medium text-gray-700">
                      Nom *
                    </Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <Input
                        id="nom"
                        name="nom"
                        placeholder="Nom de famille"
                        value={formData.nom}
                        onChange={handleChange}
                        className="pl-10 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="prenom" className="text-sm font-medium text-gray-700">
                      Prénom *
                    </Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <Input
                        id="prenom"
                        name="prenom"
                        placeholder="Prénom"
                        value={formData.prenom}
                        onChange={handleChange}
                        className="pl-10 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                    Adresse email *
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="utilisateur@ocp.ma"
                      value={formData.email}
                      onChange={handleChange}
                      className="pl-10 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>

                {/* Mot de passe */}
                <div className="space-y-2">
                  <Label htmlFor="motDePasse" className="text-sm font-medium text-gray-700">
                    Nouveau mot de passe
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      id="motDePasse"
                      name="motDePasse"
                      type={showPassword ? "text" : "password"}
                      placeholder="Laisser vide pour conserver l'actuel"
                      value={formData.motDePasse}
                      onChange={handleChange}
                      className="pl-10 pr-10 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500">
                    Laissez vide pour conserver le mot de passe actuel. Minimum 6 caractères si modifié.
                  </p>
                </div>

                {/* Type d'utilisateur */}
                <div className="space-y-2">
                  <Label htmlFor="typeUtilisateur" className="text-sm font-medium text-gray-700">
                    Type d'utilisateur *
                  </Label>
                  <div className="relative">
                    <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <select
                      id="typeUtilisateur"
                      name="typeUtilisateur"
                      value={formData.typeUtilisateur}
                      onChange={handleChange}
                      className="w-full pl-10 h-12 border border-gray-200 rounded-lg focus:border-blue-500 focus:ring-blue-500 bg-white"
                      required
                    >
                      <option value="RESPONSABLE">Responsable</option>
                      <option value="ADMIN">Administrateur</option>
                    </select>
                  </div>
                  <p className="text-xs text-gray-500">
                    {formData.typeUtilisateur === "ADMIN"
                      ? "Accès complet à toutes les fonctionnalités"
                      : "Accès limité aux fonctions de gestion courante"}
                  </p>
                </div>

                {/* Indicateur de modifications */}
                {hasChanges() && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <AlertCircle className="h-4 w-4 text-amber-600" />
                      <span className="text-sm text-amber-800 font-medium">Modifications détectées</span>
                    </div>
                  </div>
                )}

                {/* Boutons */}
                <div className="flex space-x-4 pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/utilisateurs/ListeUtilisateurs")}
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
                        <Save className="h-0 w-5 mr-5" />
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
