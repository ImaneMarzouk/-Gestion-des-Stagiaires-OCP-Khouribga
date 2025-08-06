"use client"
import { useNavigate } from "react-router-dom"
import { Users, GraduationCap, Building2, FileText, Settings, LogOut } from "lucide-react"

export default function Layout({ children, currentUser }) {
  const navigate = useNavigate()

  const menuItems = [
    { id: "stagiaires", label: "Stagiaires", icon: GraduationCap, path: "/dashboard/stagiaires" },
    { id: "ecoles", label: "Écoles", icon: Building2, path: "/ecoles/ListeEcoles" },
    { id: "documents", label: "Documents", icon: FileText, path: "/dashboard/documents" },
    { id: "entites", label: "Entités", icon: Building2, path: "/dashboard/entites" },
  ]

  const adminItems = [
    { id: "utilisateurs", label: "Utilisateurs", icon: Users, path: "/utilisateurs/ListeUtilisateurs" },
    { id: "parametres", label: "Paramètres", icon: Settings, path: "/dashboard/parametres" },
  ]

  const handleLogout = () => {
    localStorage.removeItem("user")
    navigate("/")
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg flex flex-col">
        {/* Logo et titre */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <img
              src="https://media.knowde.com/image/upload/f_auto,q_auto/v1612384555/production/Company/19290/logo/image"
              alt="OCP Logo"
              className="h-10 w-auto"
            />
            <div>
              <h2 className="text-lg font-bold text-emerald-800">OCP Khouribga</h2>
              <p className="text-xs text-emerald-600 uppercase tracking-wider">ADMINISTRATION</p>
            </div>
          </div>
        </div>

        {/* Menu principal */}
        <div className="flex-1 py-6">
          <div className="px-6 mb-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">MENU PRINCIPAL</h3>
          </div>

          <nav className="space-y-1 px-3">
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = window.location.pathname === item.path
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors ${
                    isActive
                      ? "bg-emerald-50 text-emerald-700 border-r-2 border-emerald-600"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <Icon className="h-5 w-5 mr-3" />
                  {item.label}
                </button>
              )
            })}
          </nav>

          {/* Section Admin */}
          {currentUser?.typeUtilisateur === "ADMIN" && (
            <div className="mt-8">
              <div className="px-6 mb-4">
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">ADMIN</h3>
              </div>
              <nav className="space-y-1 px-3">
                {adminItems.map((item) => {
                  const Icon = item.icon
                  const isActive = window.location.pathname === item.path
                  return (
                    <button
                      key={item.id}
                      onClick={() => navigate(item.path)}
                      className={`w-full flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-colors ${
                        isActive
                          ? "bg-emerald-50 text-emerald-700 border-r-2 border-emerald-600"
                          : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                      }`}
                    >
                      <Icon className="h-5 w-5 mr-3" />
                      {item.label}
                    </button>
                  )
                })}
              </nav>
            </div>
          )}

          {/* Info utilisateur */}
          <div className="px-6 mt-8">
            <p className="text-sm text-emerald-600 font-medium">
              {currentUser?.typeUtilisateur === "ADMIN" ? "Administrateur" : "Responsable"}
            </p>
          </div>
        </div>

        {/* Bouton déconnexion */}
        <div className="p-6 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center px-4 py-3 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 transition-colors"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Déconnexion
          </button>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="flex-1 overflow-auto">
        <div className="p-8">{children}</div>
      </div>
    </div>
  )
}
