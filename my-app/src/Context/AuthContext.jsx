import { useContext } from "react";
import { createContext, useState } from "react";

const StateContext = createContext({
  user: null,
  token: null,
  notification: null,
  isLogin: true,
  role: null,
  setUser: () => {},
  setToken: () => {},
  setNotification: () => {},
  setIsLogin: () => {},
  setRole: () => {},
});
const AuthContext = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, _setToken] = useState(localStorage.getItem("ACCESS_TOKEN"));
  const [notification, _setNotification] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [role, _setRole] = useState(localStorage.getItem("USER_ROLE"));

  const setToken = (token) => {
    _setToken(token);
    if (token) {
      localStorage.setItem("ACCESS_TOKEN", token);
    } else {
      localStorage.removeItem("ACCESS_TOKEN");
    }
  };
  const setRole = (role) => {
    _setRole(role);
    if (role) localStorage.setItem("USER_ROLE", role);
    else localStorage.removeItem("USER_ROLE");
  };
  const setNotification = (message) => {
    _setNotification(message);
    setTimeout(() => {
      _setNotification("");
    }, 3000);
  };

  return (
    <StateContext.Provider
      value={{
        user,
        token,
        notification,
        isLogin,
        role,
        setUser,
        setToken,
        setNotification,
        setIsLogin,
        setRole,
      }}
    >
      {children}
    </StateContext.Provider>
  );
};

export default AuthContext;

export const useStateContext = () => useContext(StateContext);
