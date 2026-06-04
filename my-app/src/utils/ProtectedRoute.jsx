import React from "react";
import { Navigate } from "react-router-dom";
import { useStateContext } from "../Context/AuthContext";

const ProtectedRoute = ({ children, requiredRole }) => {
  const { token, role } = useStateContext();

  // Check authentication first
  if (!token) {
    return <Navigate to="/auth/login" replace />;
  }

  // Check role authorization
  if (requiredRole && role !== requiredRole) {
    if (role === "user") {
      return <Navigate to="/user" replace />;
    }
    return <Navigate to="/auth/login" replace />;
  }

  // Render children if authorized
  return children;
};

export default ProtectedRoute;
