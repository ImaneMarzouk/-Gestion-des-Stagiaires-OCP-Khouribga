import React, { useState, useEffect, useMemo } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import Layout from "../../components/Layout"
import StatCard from "../../components/StatCard"
import {
  Calendar,
  Award,
  CreditCard,
  FileText,
  Users,
  BarChart3,
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle
} from "lucide-react"

const ChoixDocument = ({ currentUser }) => {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [convocations, setConvocations] = useState([])
  const [attestations, setAttestations] = useState([])
  const [attestationsRemuneration, setAttestationsRemuneration] = useState([])
  const [stagiaires, setStagiaires] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("utilisateur"))
    setUser(userData)
    fetchAllData()
  }, [])

  const fetchAllData = async () => {
    try {
      const [convocationsRes, attestationsRes, stagiairesRes] = await Promise.all([
        fetch("http://localhost:8080/api/convocations").then(res => res.json()).catch(() => []),
        fetch("http://localhost:8080/api/attestations/").then(res => res.json()).catch(() => []),
        fetch("http://localhost:8080/api/stagiaires").then(res => res.json()).catch(() => [])
      ])

      setConvocations(convocationsRes)
      setAttestations(attestationsRes)
      setStagiaires(stagiairesRes)

      // Simuler les attestations de rémunération (adaptez selon votre API)
      setAttestationsRemuneration(attestationsRes.slice(0, Math.floor(attestationsRes.length * 0.7)+1))
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("utilisateur")
    navigate("/")
  }

  // Calcul des statistiques dynamiques
  const dynamicStats = useMemo(() => {
    const totalDocuments = convocations.length + attestations.length + attestationsRemuneration.length
    const stagiairesActifs = stagiaires.filter(s => s.statut === 'ACTIF' || s.statut === 'EN_COURS').length

    // Documents créés ce mois
    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()

    const documentsCeMois = [
      ...convocations.filter(c => {
        if (!c.dateCreation) return false
        const date = new Date(c.dateCreation)
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear
      }),
      ...attestations.filter(a => {
        if (!a.dateCreation) return false
        const date = new Date(a.dateCreation)
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear
      })
    ].length

    return {
      totalDocuments,
      stagiairesActifs,
      documentsCeMois
    }
  }, [convocations, attestations, attestationsRemuneration, stagiaires])

  // Calcul des compteurs pour chaque type de document
  const documentCounts = useMemo(() => {
    const convocationsCount = convocations.length
    const attestationsCount = attestations.length
    const remunerationCount = attestationsRemuneration.length

    return {
      convocations: convocationsCount,
      attestations: attestationsCount,
      remuneration: remunerationCount
    }
  }, [convocations, attestations, attestationsRemuneration])

  const documentTypes = [
    {
      id: "convocations",
      title: "Convocations",
      description: "Gérer les convocations pour les stagiaires",
      icon: Calendar,
      color: "bg-blue-500",
      hoverColor: "hover:bg-blue-600",
      bgColor: "bg-blue-50",
      iconColor: "text-blue-600",
      route: "/documents/convocations",
      count: documentCounts.convocations
    },
    {
      id: "attestations",
      title: "Attestations de stage",
      description: "Créer les attestations de fin de stage",
      icon: Award,
      color: "bg-emerald-500",
      hoverColor: "hover:bg-emerald-600",
      bgColor: "bg-emerald-50",
      iconColor: "text-emerald-600",
      route: "/documents/attestations",
      count: documentCounts.attestations
    },
    {
      id: "remuneration",
      title: "Attestations de rémunération",
      description: "Gérer les attestations de rémunération",
      icon: CreditCard,
      color: "bg-purple-500",
      hoverColor: "hover:bg-purple-600",
      bgColor: "bg-purple-50",
      iconColor: "text-purple-600",
      route: "/documents/remunerations",
      count: documentCounts.remuneration
    }
  ]



  // Statistiques détaillées pour la section supérieure
  const detailedStats = useMemo(() => {
    const convocationsAujourdhui = convocations.filter(c => {
      if (!c.dateCreation) return false
      const today = new Date().toDateString()
      const convDate = new Date(c.dateCreation).toDateString()
      return today === convDate
    }).length

    const attestationsTelecharges = attestations.filter(a => a.nombreTelechargements > 0).length

    const stagiairesTotal = stagiaires.length
    const documentsTotal = dynamicStats.totalDocuments

    return {
      totalStagiaires: stagiairesTotal,
      totalDocuments: documentsTotal,
      convocationsAujourdhui,
      attestationsTelecharges
    }
  }, [convocations, attestations, stagiaires, dynamicStats.totalDocuments])

  return (
    <Layout >
      <div className="p-8">
        {/* En-tête */}
        <div className="mb-8">
          <div className="text-center space-y-4">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-emerald-500 rounded-full shadow-lg mb-4">
              <FileText className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Gestion des Documents</h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Gérez efficacement tous les documents liés aux stages : convocations, attestations et certificats.
            </p>
          </div>
        </div>

        {/* Statistiques principales dynamiques */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Stagiaires"
            value={detailedStats.totalStagiaires}
            icon={Users}
            color="text-blue-600"
            bgColor="bg-blue-100"
          />
          <StatCard
            title="Total Documents"
            value={detailedStats.totalDocuments}
            icon={FileText}
            color="text-emerald-600"
            bgColor="bg-emerald-100"
          />
          <StatCard
            title="Convocations Aujourd'hui"
            value={detailedStats.convocationsAujourdhui}
            icon={Clock}
            color="text-amber-600"
            bgColor="bg-amber-100"
          />
          <StatCard
            title="Attestations Téléchargées"
            value={detailedStats.attestationsTelecharges}
            icon={CheckCircle}
            color="text-purple-600"
            bgColor="bg-purple-100"
          />
        </div>



        {/* Types de documents */}
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold text-gray-900 text-center">Types de Documents</h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {documentTypes.map((docType) => (
              <Card
                key={docType.id}
                className="group hover:shadow-xl transition-all duration-300 border-0 shadow-sm bg-white overflow-hidden"
              >
                <CardContent className="p-0">
                  {/* Header avec icône */}
                  <div className={`${docType.bgColor} p-6 relative overflow-hidden`}>
                    <div className="absolute top-0 right-0 w-32 h-32 -mr-16 -mt-16 opacity-10">
                      <div className={`w-full h-full ${docType.color} rounded-full`}></div>
                    </div>
                    <div className="relative z-10 flex items-center justify-between">
                      <div className={`p-4 rounded-xl bg-white shadow-sm`}>
                        <docType.icon className={`h-8 w-8 ${docType.iconColor}`} />
                      </div>
                      <div className="text-right">
                        <div className={`text-2xl font-bold ${docType.iconColor}`}>
                          {loading ? (
                            <div className="animate-pulse bg-gray-200 h-8 w-8 rounded ml-auto"></div>
                          ) : (
                            docType.count
                          )}
                        </div>
                        <div className="text-sm text-gray-500">documents</div>
                      </div>
                    </div>
                  </div>

                  {/* Contenu */}
                  <div className="p-6 space-y-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        {docType.title}
                      </h3>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        {docType.description}
                      </p>
                    </div>

                    <Button
                      onClick={() => navigate(docType.route)}
                      className={`w-full ${docType.color} ${docType.hoverColor} text-white group-hover:shadow-lg transition-all duration-300`}
                      disabled={loading}
                    >
                      <span>Accéder</span>
                      <ArrowRight className="ml-2 h-0 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

      </div>
    </Layout>
  )
}

export default ChoixDocument