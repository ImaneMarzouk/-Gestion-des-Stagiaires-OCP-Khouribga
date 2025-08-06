"use client"

import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Label } from "../../components/ui/label"
import { Alert, AlertDescription } from "../../components/ui/alert"
import Layout from "../../components/Layout"
import {
  Edit,
  User,
  CalendarDays,
  DollarSign,
  FileText,
  School,
  Briefcase,
  CheckCircle,
  AlertCircle,
  Save,
  Shield,
  Mail,
  Phone,
} from "lucide-react"

export default function ModifierStagiaire() {
  const { id } = useParams() // Récupère l'ID du stagiaire depuis l'URL
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    cin: "",
    symboleEntite: "",
    typeDeStage: "",
    nom: "",
    prenom: "",
    email: "",
    numeroTelephone: "",
    sexe: "M",
    anneeEtude: "",
    specialite: "",
    dateDebutStage: "",
    dateFinStage: "",
    parrainStage: "",
    remuneration: false,
    montantMensuel: "",
    statutStage: "pas_commence",
    ecole: { idEcole: "" },
    affectation: { idAffectation: "" },

  })
  const [originalData, setOriginalData] = useState({}) // Pour détecter les changements
  const [ecoles, setEcoles] = useState([])
  const [affectations, setAffectations] = useState([])

  const [loading, setLoading] = useState(true) // Pour le chargement initial des données
  const [submitting, setSubmitting] = useState(false) // Pour la soumission du formulaire
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [currentUser, setCurrentUser] = useState(() => {
    return JSON.parse(localStorage.getItem("currentUser") || "{}")
  })

  // Fonction pour calculer le statut du stage
  const calculateStatutStage = (dateDebut, dateFin) => {
    if (!dateDebut || !dateFin) return "pas_commence"
    const today = new Date()
    const startDate = new Date(dateDebut)
    const endDate = new Date(dateFin)
    // Normaliser les dates pour comparer seulement les jours (sans les heures)
    today.setHours(0, 0, 0, 0)
    startDate.setHours(0, 0, 0, 0)
    endDate.setHours(0, 0, 0, 0)
    if (today < startDate) {
      return "pas_commence"
    } else if (today >= startDate && today <= endDate) {
      return "en_cours"
    } else {
      return "termine"
    }
  }

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch related data first
        const [ecolesRes, affectationsRes] = await Promise.all([
          fetch("http://localhost:8080/api/ecoles"),
          fetch("http://localhost:8080/api/affectations"),

        ])
        const ecolesData = await ecolesRes.json()
        const affectationsData = await affectationsRes.json()

        setEcoles(ecolesData)
        setAffectations(affectationsData)

        // Fetch stagiaire data
        const stagiaireResponse = await fetch(`http://localhost:8080/api/stagiaires/${id}`)
        if (!stagiaireResponse.ok) {
          throw new Error("Stagiaire non trouvé.")
        }
        const stagiaireData = await stagiaireResponse.json()
        const initialFormData = {
          cin: stagiaireData.cin,
          symboleEntite: stagiaireData.symboleEntite,
          typeDeStage: stagiaireData.typeDeStage,
          nom: stagiaireData.nom,
          prenom: stagiaireData.prenom,
          email: stagiaireData.email || "",
          numeroTelephone: stagiaireData.numeroTelephone || "",
          sexe: stagiaireData.sexe,
          anneeEtude: stagiaireData.anneeEtude,
          specialite: stagiaireData.specialite,
          dateDebutStage: stagiaireData.dateDebutStage,
          dateFinStage: stagiaireData.dateFinStage,
          parrainStage: stagiaireData.parrainStage || "",
          remuneration: stagiaireData.remuneration,
          montantMensuel: stagiaireData.montantMensuel || "",
          statutStage: stagiaireData.statutStage,
          ecole: { idEcole: stagiaireData.ecole?.idEcole?.toString() || "" },
          affectation: { idAffectation: stagiaireData.affectation?.idAffectation?.toString() || "" },

        }
        // Recalculate status based on fetched dates
        initialFormData.statutStage = calculateStatutStage(initialFormData.dateDebutStage, initialFormData.dateFinStage)
        setFormData(initialFormData)
        setOriginalData(initialFormData) // Stocke les données originales pour la comparaison
        setLoading(false)
      } catch (err) {
        console.error("Erreur lors du chargement des données :", err)
        setError(err.message)
        setLoading(false)
      }
    }
    fetchData()
  }, [id])

  // Recalculer le statut si les dates sont déjà définies ou changent
  useEffect(() => {
    if (formData.dateDebutStage && formData.dateFinStage) {
      const newStatut = calculateStatutStage(formData.dateDebutStage, formData.dateFinStage)
      if (newStatut !== formData.statutStage) {
        setFormData((prev) => ({ ...prev, statutStage: newStatut }))
      }
    }
  }, [formData.dateDebutStage, formData.dateFinStage])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    const newFormData = { ...formData }
    if (name === "ecoleId") {
      newFormData.ecole = { idEcole: value }
    } else if (name === "affectationId") {
      newFormData.affectation = { idAffectation: value }
    } else {
      newFormData[name] = type === "checkbox" ? checked : value
    }
    // Recalculer le statut si les dates de stage changent
    if (name === "dateDebutStage" || name === "dateFinStage") {
      const dateDebut = name === "dateDebutStage" ? value : newFormData.dateDebutStage
      const dateFin = name === "dateFinStage" ? value : newFormData.dateFinStage
      newFormData.statutStage = calculateStatutStage(dateDebut, dateFin)
    }
    setFormData(newFormData)
    if (error) setError(null)
  }

  const validateForm = () => {
    if (!formData.cin.trim()) return "Le CIN est requis."
    if (!formData.symboleEntite.trim()) return "symbole Entite du fichier CIN est requise."
    if (!formData.nom.trim()) return "Le nom est requis."
    if (!formData.prenom.trim()) return "Le prénom est requis."
    // Email validation
    if (formData.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(formData.email)) {
        return "L'adresse email n'est pas valide."
      }
    }
    // Phone number validation
    if (formData.numeroTelephone.trim()) {
      const phoneRegex = /^[\d\s\-+$$$$]+$/
      if (!phoneRegex.test(formData.numeroTelephone)) {
        return "Le numéro de téléphone n'est pas valide."
      }
      if (formData.numeroTelephone.replace(/\s/g, "").length < 10) {
        return "Le numéro de téléphone doit contenir au moins 10 chiffres."
      }
    }
    if (!formData.anneeEtude.trim()) return "L'année d'étude est requise."
    if (!formData.specialite.trim()) return "La spécialité est requise."
    if (!formData.dateDebutStage) return "La date de début de stage est requise."
    if (!formData.dateFinStage) return "La date de fin de stage est requise."
    if (new Date(formData.dateDebutStage) >= new Date(formData.dateFinStage))
      return "La date de fin de stage doit être après la date de début."
    if (formData.remuneration && (!formData.montantMensuel || Number.parseFloat(formData.montantMensuel) <= 0))
      return "Le montant mensuel est requis et doit être positif si rémunération activée."
    if (!formData.ecole.idEcole) return "L'école est requise."
    if (!formData.affectation.idAffectation) return "L'affectation est requise."

    return null
  }

  const hasChanges = () => {
    // Compare all fields
    return (
      formData.cin !== originalData.cin ||
      formData.symboleEntite !== originalData.symboleEntite |
      formData.typeDeStage !== originalData.typeDeStage ||
      formData.nom !== originalData.nom ||
      formData.prenom !== originalData.prenom ||
      formData.email !== originalData.email ||
      formData.numeroTelephone !== originalData.numeroTelephone ||
      formData.sexe !== originalData.sexe ||
      formData.anneeEtude !== originalData.anneeEtude ||
      formData.specialite !== originalData.specialite ||
      formData.dateDebutStage !== originalData.dateDebutStage ||
      formData.dateFinStage !== originalData.dateFinStage ||
      formData.parrainStage !== originalData.parrainStage ||
      formData.remuneration !== originalData.remuneration ||
      (formData.remuneration &&
        Number.parseFloat(formData.montantMensuel || "0") !== Number.parseFloat(originalData.montantMensuel || "0")) ||
      formData.statutStage !== originalData.statutStage ||
      formData.ecole.idEcole !== originalData.ecole?.idEcole?.toString() ||
      formData.affectation.idAffectation !== originalData.affectation?.idAffectation?.toString()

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
      setError("Aucune modification détectée.")
      return
    }
    setSubmitting(true)
    try {
      const dataToSend = {
        ...formData,
        ecole: { idEcole: Number.parseInt(formData.ecole.idEcole) },
        affectation: { idAffectation: Number.parseInt(formData.affectation.idAffectation) },
        montantMensuel: formData.remuneration ? Number.parseFloat(formData.montantMensuel) : null,
        dateDebutStage: formData.dateDebutStage,
        dateFinStage: formData.dateFinStage,
        email: formData.email.trim() || null,
        numeroTelephone: formData.numeroTelephone.trim() || null,
      }
      const response = await fetch(`http://localhost:8080/api/stagiaires/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dataToSend),
      })
      if (!response.ok) {
        const errorData = await response.text()
        throw new Error(errorData || "Erreur lors de la mise à jour du stagiaire.")
      }
      setSuccess(true)
      setTimeout(() => {
        navigate("/dashboard/stagiaires")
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
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Stagiaire modifié avec succès !</h2>
              <p className="text-gray-600 mb-6">
                Les informations de{" "}
                <strong>
                  {formData.prenom} {formData.nom}
                </strong>{" "}
                ont été mises à jour.
              </p>
              <div className="text-sm text-gray-500">Redirection automatique vers la liste des stagiaires...</div>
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
              <h1 className="text-3xl font-bold text-gray-900">Modifier le stagiaire</h1>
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
        <div className="max-w-4xl mx-auto">
          <Card className="shadow-lg border-0">
            <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <Edit className="h-6 w-6 text-emerald-600" /> {/* Changed icon to Edit */}
                </div>
                <div>
                  <CardTitle className="text-xl text-gray-900">Informations du stagiaire</CardTitle>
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
                {/* CIN */}
                <div className="space-y-2">
                  <Label htmlFor="cin" className="text-sm font-medium text-gray-700">
                    CIN *
                  </Label>
                  <div className="relative">
                    <Input
                      id="cin"
                      name="cin"
                      placeholder="Ex: AB123456"
                      value={formData.cin}
                      onChange={handleChange}
                      className="pl-3 h-12 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                      required
                    />
                  </div>
                </div>
                {/* Nom & Prénom */}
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
                        className="pl-10 h-12 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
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
                        className="pl-10 h-12 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                        required
                      />
                    </div>
                  </div>
                </div>
                {/* Email & Téléphone */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                      Email (Optionnel)
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="exemple@email.com"
                        value={formData.email}
                        onChange={handleChange}
                        className="pl-10 h-12 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="numeroTelephone" className="text-sm font-medium text-gray-700">
                      Numéro de téléphone (Optionnel)
                    </Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <Input
                        id="numeroTelephone"
                        name="numeroTelephone"
                        type="tel"
                        placeholder="Ex: +212 6 12 34 56 78"
                        value={formData.numeroTelephone}
                        onChange={handleChange}
                        className="pl-10 h-12 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                </div>
                {/* Sexe & Année d'étude */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="sexe" className="text-sm font-medium text-gray-700">
                      Sexe *
                    </Label>
                    <select
                      id="sexe"
                      name="sexe"
                      value={formData.sexe}
                      onChange={handleChange}
                      className="w-full pl-3 h-12 border border-gray-200 rounded-lg focus:border-emerald-500 focus:ring-emerald-500 bg-white text-gray-900"
                      required
                    >
                      <option value="M">Masculin</option>
                      <option value="F">Féminin</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="anneeEtude" className="text-sm font-medium text-gray-700">
                      Année d'étude *
                    </Label>
                    <Input
                      id="anneeEtude"
                      name="anneeEtude"
                      placeholder="Ex: 3ème année, Master 1"
                      value={formData.anneeEtude}
                      onChange={handleChange}
                      className="pl-3 h-12 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                      required
                    />
                  </div>
                </div>
                {/* Spécialité */}
                <div className="space-y-2">
                  <Label htmlFor="specialite" className="text-sm font-medium text-gray-700">
                    Spécialité *
                  </Label>
                  <Input
                    id="specialite"
                    name="specialite"
                    placeholder="Ex: Génie Informatique, Finance"
                    value={formData.specialite}
                    onChange={handleChange}
                    className="pl-3 h-12 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                    required
                  />
                </div>
                {/* Dates de stage */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="dateDebutStage" className="text-sm font-medium text-gray-700">
                      Date début stage *
                    </Label>
                    <div className="relative">
                      <CalendarDays className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <Input
                        id="dateDebutStage"
                        name="dateDebutStage"
                        type="date"
                        value={formData.dateDebutStage}
                        onChange={handleChange}
                        className="pl-10 h-12 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dateFinStage" className="text-sm font-medium text-gray-700">
                      Date fin stage *
                    </Label>
                    <div className="relative">
                      <CalendarDays className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <Input
                        id="dateFinStage"
                        name="dateFinStage"
                        type="date"
                        value={formData.dateFinStage}
                        onChange={handleChange}
                        className="pl-10 h-12 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                        required
                      />
                    </div>
                  </div>
                </div>
                {/* Affichage du statut calculé automatiquement */}
                {formData.dateDebutStage && formData.dateFinStage && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <div className="p-2 bg-blue-100 rounded-full">
                        <CalendarDays className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-blue-900">Statut calculé automatiquement</p>
                        <p className="text-sm text-blue-700">
                          Statut actuel :{" "}
                          <span className="font-semibold">
                            {formData.statutStage === "pas_commence" && "Pas commencé"}
                            {formData.statutStage === "en_cours" && "En cours"}
                            {formData.statutStage === "termine" && "Terminé"}
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                {/* Parrain de stage */}
                <div className="space-y-2">
                  <Label htmlFor="parrainStage" className="text-sm font-medium text-gray-700">
                    Parrain de stage (Optionnel)
                  </Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <Input
                      id="parrainStage"
                      name="parrainStage"
                      placeholder="Nom du parrain"
                      value={formData.parrainStage}
                      onChange={handleChange}
                      className="pl-10 h-12 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                    />
                  </div>
                </div>
                {/* Rémunération & Montant Mensuel */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="remuneration"
                      name="remuneration"
                      checked={formData.remuneration}
                      onChange={handleChange}
                      className="form-checkbox h-5 w-5 text-emerald-600 rounded focus:ring-emerald-500"
                    />
                    <Label htmlFor="remuneration" className="text-sm font-medium text-gray-700 cursor-pointer">
                      Stagiaire rémunéré
                    </Label>
                  </div>
                  {formData.remuneration && (
                    <div className="space-y-2">
                      <Label htmlFor="montantMensuel" className="text-sm font-medium text-gray-700">
                        Montant mensuel (MAD) *
                      </Label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <Input
                          id="montantMensuel"
                          name="montantMensuel"
                          type="number"
                          step="0.01"
                          placeholder="Ex: 2500.00"
                          value={formData.montantMensuel}
                          onChange={handleChange}
                          className="pl-10 h-12 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                          required={formData.remuneration}
                        />
                      </div>
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* École */}
                  <div className="space-y-2">
                    <Label htmlFor="ecoleId" className="text-sm font-medium text-gray-700">
                      École *
                    </Label>
                    <div className="relative">
                      <School className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <select
                        id="ecoleId"
                        name="ecoleId"
                        value={formData.ecole.idEcole}
                        onChange={handleChange}
                        className="w-full pl-10 h-12 border border-gray-200 rounded-lg focus:border-emerald-500 focus:ring-emerald-500 bg-white text-gray-900"
                        required
                      >
                        <option value="">-- Choisir une école --</option>
                        {ecoles.map((ecole) => (
                          <option key={ecole.idEcole} value={ecole.idEcole}>
                            {ecole.nomEcole} ({ecole.ville})
                          </option>
                        ))}
                      </select>
                    </div>
                    {ecoles.length === 0 && !loading && (
                      <p className="text-xs text-red-500">Aucune école disponible.</p>
                    )}
                  </div>
                  {/* Affectation */}
                  <div className="space-y-2">
                    <Label htmlFor="affectationId" className="text-sm font-medium text-gray-700">
                      Affectation (Service) *
                    </Label>
                    <div className="relative">
                      <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <select
                        id="affectationId"
                        name="affectationId"
                        value={formData.affectation.idAffectation}
                        onChange={handleChange}
                        className="w-full pl-10 h-12 border border-gray-200 rounded-lg focus:border-emerald-500 focus:ring-emerald-500 bg-white text-gray-900"
                        required
                      >
                        <option value="">-- Choisir une affectation --</option>
                        {affectations.map((aff) => (
                          <option key={aff.idAffectation} value={aff.idAffectation}>
                            {aff.nomAffectation}
                          </option>
                        ))}
                      </select>
                    </div>
                    {affectations.length === 0 && !loading && (
                      <p className="text-xs text-red-500">Aucune affectation disponible.</p>
                    )}
                  </div>
                  {/* Symbole entite */}
                  <div className="space-y-2">
                  <Label htmlFor="symboleEntite" className="text-sm font-medium text-gray-700">
                                      Symbole de l'entité *
                                    </Label>
                                    <div className="relative">
                                      <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                                      <Input
                                        id="symboleEntite"
                                        name="symboleEntite"
                                        placeholder="Entrez le symbole de l'entité"
                                        value={formData.symboleEntite}
                                        onChange={handleChange}
                                        className="pl-10 h-12 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                                        required
                                      />
                                    </div>


                  </div>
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
                {/* Type de stage */}
                                <div className="space-y-2">
                                  <Label htmlFor="typeDeStage" className="text-sm font-medium text-gray-700">
                                    Type de stage *
                                  </Label>
                                  <select
                                    id="typeDeStage"
                                    name="typeDeStage"
                                    value={formData.typeDeStage}
                                    onChange={handleChange}
                                    className="w-full pl-3 h-12 border border-gray-200 rounded-lg focus:border-emerald-500 focus:ring-emerald-500 bg-white text-gray-900"
                                    required
                                  >
                                    <option value="">-- Choisir le type de stage --</option>
                                    <option value="INITIATION">Initiation</option>
                                    <option value="OBSERVATION">Observation</option>
                                    <option value="FIN_ANNEE">Fin d'année</option>
                                    <option value="FIN_ETUDES">Fin d'études</option>
                                  </select>
                                </div>
                {/* Boutons */}
                <div className="flex space-x-4 pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate("/dashboard/stagiaires")}
                    className="flex-1 h-12"
                  >
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                    disabled={submitting || !hasChanges()}
                    className="flex-1 h-12 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold shadow-lg disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Mise à jour...
                      </>
                    ) : (
                      <>
                        <Save className="h-0 w-4 mr-2" /> {/* Corrected icon size */}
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