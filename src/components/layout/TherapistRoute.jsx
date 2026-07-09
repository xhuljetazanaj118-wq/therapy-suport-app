import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";

export default function TherapistRoute({ children }) {
  const { user, loading } = useAuth();
  const { t } = useLanguage();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-app text-turquoise-muted">
        {t("loading")}
      </div>
    );
  }

  if (!user || user.role !== "therapist") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
