import React, { useRef, useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useStateContext } from "../Context/AuthContext";
import axiosClient from "../axios-client";
import GoogleSvg from "../assets/Google.svg"; // Make sure this path is correct
import { FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const emailRef = useRef();
  const passwordRef = useRef();
  const { setToken, setUser, setRole } = useStateContext();

  // State for handling notifications
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "success",
  });

  // Effect to hide the notification after 3 seconds
  useEffect(() => {
    if (notification.show) {
      const timer = setTimeout(() => {
        setNotification({ show: false, message: "", type: "success" });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Check the initial path to set the correct view
  useEffect(() => {
    if (location.pathname === "/auth/Register") {
      // This logic is now primarily handled in AuthView,
      // but this ensures component-level awareness if needed.
    }
  }, [location.pathname]);

  const handleLogin = (e) => {
    e.preventDefault();
    const payload = {
      email: emailRef.current.value,
      password: passwordRef.current.value,
    };
    axiosClient
      .post("/login", payload)
      .then(({ data }) => {
        setUser(data.user);
        setToken(data.token);
        setRole(data.user.role);
        if (data.user.role === "admin") {
          navigate("/admin");
        } else {
          navigate("/user");
        }
      })
      .catch((err) => {
        const message =
          err.response?.data?.message || "An unexpected error occurred.";
        setNotification({ show: true, message, type: "error" });
      });
  };

  return (
    <div className="flex flex-col items-center justify-center h-full w-full">
      <div className="w-full max-w-md">
        {/* Notification Display */}
        {notification.show && (
          <div
            className={`mb-6 p-4 rounded-lg flex items-center ${
              notification.type === "success"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {notification.type === "success" ? (
              <FaCheckCircle className="mr-3" />
            ) : (
              <FaExclamationCircle className="mr-3" />
            )}
            {notification.message}
          </div>
        )}
        <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          Log In
        </h2>
        <form onSubmit={handleLogin} className="space-y-4">
          {/* Email Input */}
          <div>
            <label
              htmlFor="email"
              className="block text-gray-700 text-sm font-semibold mb-2"
            >
              Email
            </label>
            <input
              ref={emailRef}
              type="email"
              id="email"
              className="shadow-sm appearance-none border rounded-lg w-full py-2.5 px-3.5 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ease-in-out"
              placeholder="your@example.com"
              required
            />
          </div>

          {/* Password Input */}
          <div>
            <label
              htmlFor="password"
              className="block text-gray-700 text-sm font-semibold mb-2"
            >
              Password
            </label>
            <input
              ref={passwordRef}
              type="password"
              id="password"
              className="shadow-sm appearance-none border rounded-lg w-full py-2.5 px-3.5 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 ease-in-out"
              placeholder="••••••••"
              required
            />
          </div>

          {/* Buttons */}
          <div className="flex flex-col space-y-3 pt-2">
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-3.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-indigo-300 focus:ring-opacity-75 transform hover:scale-105 transition-all duration-300 ease-in-out shadow-md"
            >
              Log In
            </button>
            <button
              type="button"
              className="w-full flex items-center justify-center bg-white border border-gray-300 text-gray-700 font-semibold py-2.5 px-3.5 rounded-lg shadow-sm hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-opacity-75 transform hover:scale-105 transition-all duration-300 ease-in-out"
            >
              <img src={GoogleSvg} alt="Google logo" className="w-5 h-5 mr-3" />
              Login with Google
            </button>
          </div>
        </form>

        {/* Mobile: Switch to Register View */}
        <p className="mt-6 text-center text-sm text-gray-600 md:hidden">
          Don't have an account?{" "}
          <button
            onClick={() => navigate("/Auth/Register")}
            className="font-semibold leading-6 text-indigo-600 hover:text-indigo-500"
          >
            Sign Up
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;
