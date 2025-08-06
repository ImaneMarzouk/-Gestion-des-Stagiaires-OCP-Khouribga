// src/pages/dashboard/DashboardLayout.js
"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import Layout from "../../components/Layout"
import StatCard from "../../components/StatCard"
import { Users, GraduationCap, Building2, FileText, Calendar, ChevronLeft, ChevronRight } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
  import { useLocation } from "react-router-dom"
export default function DashboardLayout() {
  const navigate = useNavigate()
  const [currentUser, setCurrentUser] = useState(null)
  const [stats, setStats] = useState({
    stagiaires: 0,
    ecoles: 0,
    utilisateurs: 0,
  })
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [stagiairesByDate, setStagiairesByDate] = useState({})
  const [selectedDateStats, setSelectedDateStats] = useState({
    starting: 0,
    ending: 0,
    ongoing: 0,
  })


  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("utilisateur"))
    setCurrentUser(user)
    fetchStats()
    fetchStagiaires()
  }, [])

  const fetchStats = async () => {
    try {
      const [stagiaireRes, ecoleRes, utilisateurRes] = await Promise.all([
        fetch("http://localhost:8080/api/stagiaires"),
        fetch("http://localhost:8080/api/ecoles"),
        fetch("http://localhost:8080/api/auth/utilisateurs"),
      ])

      const stagiaires = await stagiaireRes.json()
      const ecoles = await ecoleRes.json()
      const utilisateurs = await utilisateurRes.json()


      setStats({
        stagiaires: stagiaires.length,
        ecoles: ecoles.length,
        utilisateurs: utilisateurs.length,
      })
    } catch (error) {
      console.error("Erreur lors du chargement des statistiques:", error)
      // Valeurs par défaut en cas d'erreur
      setStats({
        stagiaires: 0,
        ecoles: 0,
        documents: 0,
        utilisateurs: 0,
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchStagiaires = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/stagiaires")
      const stagiaires = await response.json()

      // Organiser les stagiaires par date
      const stagiairesByDateMap = {}

      stagiaires.forEach(stagiaire => {
        const startDate = new Date(stagiaire.dateDebutStage).toDateString()
        const endDate = new Date(stagiaire.dateFinStage).toDateString()

        // Ajouter aux dates de début
        if (!stagiairesByDateMap[startDate]) {
          stagiairesByDateMap[startDate] = { starting: [], ending: [], ongoing: [] }
        }
        stagiairesByDateMap[startDate].starting.push(stagiaire)

        // Ajouter aux dates de fin
        if (!stagiairesByDateMap[endDate]) {
          stagiairesByDateMap[endDate] = { starting: [], ending: [], ongoing: [] }
        }
        stagiairesByDateMap[endDate].ending.push(stagiaire)

        // Calculer les stagiaires en cours pour chaque date
        const start = new Date(stagiaire.dateDebutStage)
        const end = new Date(stagiaire.dateFinStage)

        // Pour chaque jour entre le début et la fin
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          const dateStr = d.toDateString()
          if (!stagiairesByDateMap[dateStr]) {
            stagiairesByDateMap[dateStr] = { starting: [], ending: [], ongoing: [] }
          }

          // Ajouter aux ongoing seulement si ce n'est pas le premier ou dernier jour
          if (d.getTime() !== start.getTime() && d.getTime() !== end.getTime()) {
            stagiairesByDateMap[dateStr].ongoing.push(stagiaire)
          }
        }
      })

      setStagiairesByDate(stagiairesByDateMap)

      // Calculer les stats pour la date sélectionnée
      calculateSelectedDateStats(selectedDate, stagiairesByDateMap)

    } catch (error) {
      console.error("Erreur lors du chargement des stagiaires:", error)
    }
  }

  const calculateSelectedDateStats = (date, stagiairesByDateMap) => {
    const dateStr = date.toDateString()
    const dayData = stagiairesByDateMap[dateStr] || { starting: [], ending: [], ongoing: [] }

    setSelectedDateStats({
      starting: dayData.starting.length,
      ending: dayData.ending.length,
      ongoing: dayData.ongoing.length,
    })
  }

  const handleDateClick = (date) => {
    setSelectedDate(date)
    calculateSelectedDateStats(date, stagiairesByDate)
  }

  const getDaysInMonth = (date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []

    // Ajouter les jours vides au début
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }

    // Ajouter tous les jours du mois
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day))
    }

    return days
  }

  const formatDate = (date) => {
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const isToday = (date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const isSelected = (date) => {
    return date.toDateString() === selectedDate.toDateString()
  }

  const hasEvents = (date) => {
    const dateStr = date.toDateString()
    const dayData = stagiairesByDate[dateStr]
    return dayData && (dayData.starting.length > 0 || dayData.ending.length > 0)
  }

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))
  }

  const handleLogout = () => {
    localStorage.removeItem("utilisateur")
    navigate("/")
  }

  return (
    <Layout currentUser={currentUser} onLogout={handleLogout}>
      <div className="p-8">
        {/* En-tête */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Tableau de Bord</h1>
          <p className="text-gray-600">
            Bienvenue {currentUser?.typeUtilisateur === "ADMIN" ? "Administrateur" : "Responsable"}
          </p>
        </div>

        {/* Cartes de statistiques */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Stagiaires"
            value={loading ? "..." : stats.stagiaires}
            icon={GraduationCap}
            color="text-emerald-600"
            bgColor="bg-emerald-100"
          />
          <StatCard
            title="Écoles"
            value={loading ? "..." : stats.ecoles}
            icon={Building2}
            color="text-blue-600"
            bgColor="bg-blue-100"
          />

          <StatCard
            title="Utilisateurs"
            value={loading ? "..." : stats.utilisateurs}
            icon={Users}
            color="text-red-600"
            bgColor="bg-red-100"
          />
        </div>

        {/* Calendrier et statistiques par date */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Calendrier */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Calendar className="h-6 w-6 text-blue-600" />
                    </div>
                    <CardTitle className="text-xl text-gray-900">
                      Calendrier des Stages
                    </CardTitle>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={previousMonth}
                      className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                    >
                      <ChevronLeft className="h-5 w-5 text-gray-600" />
                    </button>
                    <h3 className="text-lg font-semibold text-gray-900 min-w-[180px] text-center">
                      {currentMonth.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                    </h3>
                    <button
                      onClick={nextMonth}
                      className="p-2 hover:bg-blue-100 rounded-lg transition-colors"
                    >
                      <ChevronRight className="h-5 w-5 text-gray-600" />
                    </button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {/* En-têtes des jours */}
                <div className="grid grid-cols-7 gap-1 mb-4">
                  {['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'].map(day => (
                    <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                      {day}
                    </div>
                  ))}
                </div>

                {/* Grille du calendrier */}
                <div className="grid grid-cols-7 gap-1">
                  {getDaysInMonth(currentMonth).map((date, index) => (
                    <div key={index} className="aspect-square">
                      {date ? (
                        <button
                          onClick={() => handleDateClick(date)}
                          className={`
                            w-full h-full p-1 text-sm rounded-lg border transition-all duration-200
                            ${isSelected(date)
                              ? 'bg-blue-600 text-white border-blue-600 shadow-lg'
                              : isToday(date)
                              ? 'bg-blue-100 text-blue-800 border-blue-300 font-semibold'
                              : hasEvents(date)
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                            }
                          `}
                        >
                          <div className="flex flex-col items-center justify-center h-full">
                            <span>{date.getDate()}</span>
                            {hasEvents(date) && (
                              <div className="w-1 h-1 bg-emerald-500 rounded-full mt-1"></div>
                            )}
                          </div>
                        </button>
                      ) : (
                        <div></div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Statistiques pour la date sélectionnée */}
          <div className="space-y-6">
            <Card className="shadow-lg border-0">
              <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b">
                <CardTitle className="text-lg text-gray-900">
                  Statistiques du jour
                </CardTitle>
                <p className="text-sm text-gray-600">
                  {formatDate(selectedDate)}
                </p>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                  <div>
                    <p className="text-sm font-medium text-green-800">Commencent</p>
                    <p className="text-2xl font-bold text-green-600">{selectedDateStats.starting}</p>
                  </div>
                  <div className="p-3 bg-green-100 rounded-full">
                    <GraduationCap className="h-6 w-6 text-green-600" />
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div>
                    <p className="text-sm font-medium text-blue-800">En cours</p>
                    <p className="text-2xl font-bold text-blue-600">{selectedDateStats.ongoing}</p>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-full">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
                  <div>
                    <p className="text-sm font-medium text-red-800">Terminent</p>
                    <p className="text-2xl font-bold text-red-600">{selectedDateStats.ending}</p>
                  </div>
                  <div className="p-3 bg-red-100 rounded-full">
                    <FileText className="h-6 w-6 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Légende */}
            <Card className="shadow-lg border-0">
              <CardHeader>
                <CardTitle className="text-lg text-gray-900">Légende</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-blue-600 rounded"></div>
                  <span className="text-sm text-gray-700">Date sélectionnée</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-blue-100 border border-blue-300 rounded"></div>
                  <span className="text-sm text-gray-700">Aujourd'hui</span>
                </div>

              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  )
}