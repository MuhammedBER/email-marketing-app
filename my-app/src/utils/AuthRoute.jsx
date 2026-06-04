import { Navigate, Outlet } from "react-router-dom";
import { useStateContext } from "../Context/AuthContext";
import AuthView from "../Views/AuthView";

const AuthRoute = () => {
  // Remove children prop
  const { token, role } = useStateContext();

  // Check authentication first
  if (token) {
    if (role === "admin") return <Navigate to="/admin" replace />;
    else return <Navigate to="/user" replace />;
  }

  // Render AuthView as layout with Outlet for child routes
  return <AuthView />;
};

export default AuthRoute;
