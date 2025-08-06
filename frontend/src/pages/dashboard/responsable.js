// DashboardResponsable.js
import DashboardLayout from "./DashboardLayout"
import { useEffect } from "react"
import { useNavigate } from "react-router-dom"

export default function DashboardResponsable() {
  const navigate = useNavigate()
  const currentUser = JSON.parse(localStorage.getItem("utilisateur"))

  useEffect(() => {
    if (!currentUser || currentUser.typeUtilisateur !== "RESPONSABLE") {
      navigate("/")
    }
  }, [])

  return <DashboardLayout currentUser={currentUser} />
}
