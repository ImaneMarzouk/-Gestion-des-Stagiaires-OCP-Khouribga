"use client"

import type React from "react"

import { Button } from "../components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import { Alert, AlertDescription } from "../components/ui/alert"
import { Users, Building2, GraduationCap, FileText, BarChart3, Calendar, AlertCircle } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router-dom";


export default function Component() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      const res = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, motDePasse: password }),
      })

      if (!res.ok) {
        setError("Email ou mot de passe incorrect")
        return
      }

      const utilisateur = await res.json()
      if (utilisateur && utilisateur.email && utilisateur.typeUtilisateur) {
        localStorage.setItem("utilisateur", JSON.stringify(utilisateur));

        if (utilisateur.typeUtilisateur === "ADMIN") {
          navigate("/dashboard/admin");
        } else if (utilisateur.typeUtilisateur === "RESPONSABLE") {
          navigate("/dashboard/responsable");
        } else {
          setError("Type d'utilisateur inconnu.");
        }
      }
 else {
        setError("Email ou mot de passe incorrect")
      }
    } catch {
      setError("Erreur serveur, veuillez réessayer plus tard.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-emerald-100 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <img
                src="https://media.knowde.com/image/upload/f_auto,q_auto/v1612384555/production/Company/19290/logo/image"
                alt="OCP Logo"
                className="h-12 w-auto"
              />
              <div className="hidden md:block">
                <h1 className="text-2xl font-bold text-emerald-800">Gestion des Stagiaires</h1>
                <p className="text-sm text-emerald-600">OCP Khouribga</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Système de Gestion Intégrée</p>
              <p className="text-xs text-gray-500">Version 1.0</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Welcome Content */}
          <div className="space-y-8">
            <div className="space-y-6">
              <div className="inline-flex items-center px-4 py-2 bg-emerald-100 text-emerald-800 rounded-full text-sm font-medium">
                <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></span>
                Plateforme Digitale OCP
              </div>
              <h1 className="text-5xl font-bold text-gray-900 leading-tight">
                Système de
                <span className="text-emerald-600 block">Gestion des Stagiaires</span>
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed">
                Une solution complète pour automatiser, centraliser et fiabiliser la gestion des stagiaires au sein du
                Groupe OCP Khouribga.
              </p>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow-sm border border-emerald-100">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <Users className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Gestion Utilisateurs</h3>
                  <p className="text-sm text-gray-600">Rôles & Permissions</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow-sm border border-emerald-100">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <Building2 className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Entités & Services</h3>
                  <p className="text-sm text-gray-600">Organisation complète</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow-sm border border-emerald-100">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <GraduationCap className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Écoles Partenaires</h3>
                  <p className="text-sm text-gray-600">Établissements</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-4 bg-white rounded-lg shadow-sm border border-emerald-100">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <FileText className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Documents</h3>
                  <p className="text-sm text-gray-600">Génération auto</p>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="flex items-center space-x-8 pt-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-emerald-600">100%</div>
                <div className="text-sm text-gray-600">Automatisé</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-emerald-600">24/7</div>
                <div className="text-sm text-gray-600">Disponible</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-emerald-600">Sécurisé</div>
                <div className="text-sm text-gray-600">Données</div>
              </div>
            </div>
          </div>






          {/* Right Side - Login Card */}
          <div className="flex justify-center lg:justify-end">
            <Card className="w-full max-w-md shadow-2xl border-0 bg-white/90 backdrop-blur-sm">
              <CardHeader className="space-y-4 pb-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="h-8 w-8 text-white" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-900">Connexion</CardTitle>
                  <CardDescription className="text-gray-600">Accédez à votre espace de gestion</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <form onSubmit={handleLogin} className="space-y-6">
                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                        Adresse email
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="votre.email@ocp.ma"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="h-12 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                        Mot de passe
                      </Label>
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="h-12 border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
                    disabled={isLoading}
                  >
                    {isLoading ? "Connexion..." : "Se connecter"}
                  </Button>
                </form>


                <div className="pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-center space-x-2 text-xs text-gray-500">

                    <span className="font-semibold text-emerald-600">OCP-Direction de Site de Khouribga</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>









        {/* Bottom Features Section */}
        <div className="mt-20 pt-12 border-t border-emerald-100">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Fonctionnalités Avancées</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Découvrez toutes les fonctionnalités qui font de notre plateforme un outil indispensable pour la gestion
              des stagiaires.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6 bg-white rounded-xl shadow-sm border border-emerald-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="h-6 w-6 text-emerald-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Tableau de Bord</h3>
              <p className="text-gray-600">
                Statistiques en temps réel avec visualisations graphiques et alertes intelligentes.
              </p>
            </div>
            <div className="text-center p-6 bg-white rounded-xl shadow-sm border border-emerald-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Calendar className="h-6 w-6 text-emerald-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Calendrier Intégré</h3>
              <p className="text-gray-600">Gestion des périodes de stage avec notifications automatiques.</p>
            </div>
            <div className="text-center p-6 bg-white rounded-xl shadow-sm border border-emerald-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                <FileText className="h-6 w-6 text-emerald-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Archivage Auto</h3>
              <p className="text-gray-600">Archivage automatisé avec téléchargement d'archives ZIP complètes.</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-20">
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-4 mb-4 md:mb-0">
              <img
                src="https://media.knowde.com/image/upload/f_auto,q_auto/v1612384555/production/Company/19290/logo/image"
                alt="OCP Logo"
                className="h-8 w-auto brightness-0 invert"
              />
              <div>
                <p className="font-semibold">OCP Khouribga</p>
                <p className="text-sm text-gray-400">Système de Gestion des Stagiaires</p>
              </div>
            </div>
            <div className="text-center md:text-right">
              <p className="text-sm text-gray-400">© 2024 OCP Group. Tous droits réservés.</p>
              <p className="text-xs text-gray-500">Développé avec React.js & Spring Boot</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
