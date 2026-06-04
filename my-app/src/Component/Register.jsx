import React, { useRef, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useStateContext } from "../Context/AuthContext";
import axiosClient from "../axios-client";
import GoogleSvg from "../assets/Google.svg"; // Make sure this path is correct
import { FaCheckCircle, FaExclamationCircle } from "react-icons/fa";

const Register = () => {
  const navigate = useNavigate();
  const { setToken, setUser, setRole } = useStateContext();

  const fnameRef = useRef();
  const lnameRef = useRef();
  const emailRef = useRef();
  const passwordRef = useRef();
  const passwordConfirmationRef = useRef();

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

  const handleRegister = (e) => {
    e.preventDefault();
    const payload = {
      first_name: fnameRef.current.value,
      last_name: lnameRef.current.value,
      email: emailRef.current.value,
      password: passwordRef.current.value,
      password_confirmation: passwordConfirmationRef.current.value,
    };
    axiosClient
      .post("/Register", payload)
      .then(({ data }) => {
        setToken(data.token);
        setUser(data.user);
        setRole(data.user.role);
        if (data.user.role === "admin") {
          navigate("/admin");
        } else {
          navigate("/user");
        }
      })
      .catch((err) => {
        const response = err.response;
        let message = "An error occurred during registration.";
        if (response && response.data && response.data.message) {
          message = response.data.message;
        }
        setNotification({ show: true, message, type: "error" });
        console.error(err);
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
          Create an Account
        </h2>
        <form onSubmit={handleRegister} className="space-y-3">
          {/* First Name & Last Name */}
          <div className="flex flex-col sm:flex-row sm:space-x-3 space-y-3 sm:space-y-0">
            <div className="flex-1">
              <label
                htmlFor="firstName"
                className="block text-gray-700 text-sm font-semibold mb-2"
              >
                First Name
              </label>
              <input
                ref={fnameRef}
                type="text"
                id="firstName"
                className="shadow-sm appearance-none border rounded-lg w-full py-2.5 px-3.5 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="John"
                required
              />
            </div>
            <div className="flex-1">
              <label
                htmlFor="lastName"
                className="block text-gray-700 text-sm font-semibold mb-2"
              >
                Last Name
              </label>
              <input
                ref={lnameRef}
                type="text"
                id="lastName"
                className="shadow-sm appearance-none border rounded-lg w-full py-2.5 px-3.5 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Doe"
                required
              />
            </div>
          </div>

          {/* Email */}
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
              className="shadow-sm appearance-none border rounded-lg w-full py-2.5 px-3.5 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="your@example.com"
              required
            />
          </div>

          {/* Password */}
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
              className="shadow-sm appearance-none border rounded-lg w-full py-2.5 px-3.5 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="••••••••"
              required
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-gray-700 text-sm font-semibold mb-2"
            >
              Confirm Password
            </label>
            <input
              ref={passwordConfirmationRef}
              type="password"
              id="confirmPassword"
              className="shadow-sm appearance-none border rounded-lg w-full py-2.5 px-3.5 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="••••••••"
              required
            />
          </div>

          {/* Buttons */}
          <div className="flex flex-col space-y-3 pt-2">
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-3.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-indigo-300 transform hover:scale-105 transition-transform duration-300 shadow-md"
            >
              Sign Up
            </button>
            <button
              type="button"
              className="w-full flex items-center justify-center bg-white border border-gray-300 text-gray-700 font-semibold py-2.5 px-3.5 rounded-lg shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-300 transform hover:scale-105 transition-transform duration-300"
            >
              <img src={GoogleSvg} alt="Google logo" className="w-5 h-5 mr-3" />
              Sign Up with Google
            </button>
          </div>
        </form>

        {/* Mobile: Switch to Login View */}
        <p className="mt-6 text-center text-sm text-gray-600 md:hidden">
          Already have an account?{" "}
          <button
            onClick={() => navigate("/Auth/login")}
            className="font-semibold leading-6 text-indigo-600 hover:text-indigo-500"
          >
            Log In
          </button>
        </p>
      </div>
    </div>
  );
};

export default Register;
