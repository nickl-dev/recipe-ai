import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "@/store/hooks";
import { useLocation } from "react-router-dom";
import ProfileSkeleton from "./profile-skeleton";
import DashboardSkeleton from "./dashboard-skeleton";

export default function ProtectedRoute() {
  const { user, ready } = useAppSelector((state) => state.auth);
  const { pathname } = useLocation();

  if (!ready) {
    switch (pathname) {
      case "/profile":
        return <ProfileSkeleton />;
      default:
        return <DashboardSkeleton />;
    }
  }

  return user ? <Outlet /> : <Navigate to="/auth" replace />;
}
