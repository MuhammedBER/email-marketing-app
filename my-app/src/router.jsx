import { createBrowserRouter, Navigate } from "react-router-dom";
import HomePage from "./Views/HomePage";
import NotFound from "./Views/NotFound";
import Login from "./Component/Login";
import Register from "./Component/Register";
import AuthView from "./Views/AuthView";
import Admin from "./Views/Admin";
import User from "./Views/User";
import ProtectedRoute from "./utils/ProtectedRoute";
import AuthRoute from "./utils/AuthRoute";

const router = createBrowserRouter([
  {
    path: "/",
    element: <HomePage />,
  },
  {
    path: "/Auth",
    element: <AuthRoute />,
    children: [
      {
        index: true,
        element: <Navigate to="login" />,
      },
      {
        path: "login",
        element: <Login />,
      },
      {
        path: "Register",
        element: <Register />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },

  {
    path: "/user",
    element: (
      <ProtectedRoute requiredRole="user">
        <User />
      </ProtectedRoute>
    ),
  },
  {
    path: "/admin",
    element: (
      <ProtectedRoute requiredRole="admin">
        <Admin />
      </ProtectedRoute>
    ),
  },
]);

export default router;
