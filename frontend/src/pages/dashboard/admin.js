import DashboardLayout from "./DashboardLayout";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../../components/Layout";

export default function DashboardAdmin() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("utilisateur"));


  useEffect(() => {
    if (!currentUser || currentUser.typeUtilisateur !== "ADMIN") {
      navigate("/");
    }
  }, []);

  return <DashboardLayout currentUser={currentUser} />;
}
