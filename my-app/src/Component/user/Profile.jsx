import React, { useState, useRef, useEffect } from "react";
import {
  FaUserCircle,
  FaSave,
  FaKey,
  FaEnvelope,
  FaBuilding,
  FaSignOutAlt,
} from "react-icons/fa";
import axiosClient from "../../axios-client";
import { useStateContext } from "../../Context/AuthContext";

const AdminProfile = () => {
  const [message, setMessage] = useState("");
  const { setToken, setUser } = useStateContext();

  const fnameRef = useRef();
  const lnameRef = useRef();
  const emailRef = useRef();
  const passwordRef = useRef();
  const newPasswordConfirmationRef = useRef();
  const newPasswordRef = useRef();

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const clearProfileForm = () => {
    if (fnameRef.current) fnameRef.current.value = "";
    if (lnameRef.current) lnameRef.current.value = "";
    if (emailRef.current) emailRef.current.value = "";
  };

  const clearPasswordForm = () => {
    if (passwordRef.current) passwordRef.current.value = "";
    if (newPasswordRef.current) newPasswordRef.current.value = "";
    if (newPasswordConfirmationRef.current)
      newPasswordConfirmationRef.current.value = "";
  };

  const handleLogout = () => {
    axiosClient.post("/logout").then(() => {
      setToken("");
      setUser(null);
    });
  };

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    const data = {};
    if (fnameRef.current.value) data.first_name = fnameRef.current.value;
    if (lnameRef.current.value) data.last_name = lnameRef.current.value;
    if (emailRef.current.value) data.email = emailRef.current.value;

    axiosClient
      .put("/users", data)
      .then((response) => {
        setMessage(response.data.message);
        clearProfileForm();
      })
      .catch((err) => {
        const response = err.response;
        if (response && response.status === 422) {
          setMessage(response.data.message);
        }
      });
  };

  const handleUpdatePassword = (e) => {
    e.preventDefault();
    const data = {
      current_password: passwordRef.current.value,
      new_password: newPasswordRef.current.value,
      new_password_confirmation: newPasswordConfirmationRef.current.value,
    };
    axiosClient
      .put("/users", data)
      .then((response) => {
        setMessage(response.data.message);
        clearPasswordForm();
      })
      .catch((err) => {
        const response = err.response;
        if (response && response.status === 422) {
          setMessage(response.data.message);
        }
      });
  };

  return (
    <div className="bg-gray-50 p-4 sm:p-6 md:p-8 flex-1">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">
            Account Settings
          </h1>
          <button
            onClick={handleLogout}
            className="bg-white text-red-600 px-4 py-2 rounded-lg border border-red-300 hover:bg-red-50 transition-colors duration-300 font-semibold shadow-sm flex items-center"
          >
            <FaSignOutAlt className="mr-2" /> Log Out
          </button>
        </div>

        {/* Success/Error Message */}
        {message && (
          <div className="mb-6 p-4 bg-indigo-50 border border-indigo-200 text-indigo-800 rounded-lg shadow-sm">
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Personal Information Form Card */}
          <div className="bg-white p-10 sm:p-12 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-10 border-b pb-6 flex items-center">
              <FaUserCircle className="mr-3 text-indigo-500" /> Personal
              Information
            </h2>
            <form onSubmit={handleUpdateProfile} className="space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="firstName"
                    className="block text-sm font-semibold text-gray-600 mb-2"
                  >
                    First Name
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    ref={fnameRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 transition-shadow duration-300"
                    placeholder="John"
                  />
                </div>
                <div>
                  <label
                    htmlFor="lastName"
                    className="block text-sm font-semibold text-gray-600 mb-2"
                  >
                    Last Name
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    ref={lnameRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 transition-shadow duration-300"
                    placeholder="Doe"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-gray-600 mb-2"
                >
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  ref={emailRef}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 transition-shadow duration-300"
                  placeholder="john.doe@example.com"
                />
              </div>
              <div className="flex justify-end pt-8">
                <button
                  type="submit"
                  className="bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700 transition-colors duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 flex items-center"
                >
                  <FaSave className="mr-2" /> Save Changes
                </button>
              </div>
            </form>
          </div>

          {/* Change Password Form Card */}
          <div className="bg-white p-10 sm:p-12 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-10 border-b pb-6 flex items-center">
              <FaKey className="mr-3 text-gray-600" /> Change Password
            </h2>
            <form onSubmit={handleUpdatePassword} className="space-y-10">
              <div>
                <label
                  htmlFor="currentPassword"
                  className="block text-sm font-semibold text-gray-600 mb-2"
                >
                  Current Password
                </label>
                <input
                  type="password"
                  id="currentPassword"
                  ref={passwordRef}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 transition-shadow duration-300"
                  placeholder="••••••••"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="newPassword"
                    className="block text-sm font-semibold text-gray-600 mb-2"
                  >
                    New Password
                  </label>
                  <input
                    type="password"
                    id="newPassword"
                    ref={newPasswordRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 transition-shadow duration-300"
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="block text-sm font-semibold text-gray-600 mb-2"
                  >
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    ref={newPasswordConfirmationRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 transition-shadow duration-300"
                    placeholder="••••••••"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-8">
                <button
                  type="submit"
                  className="bg-gray-700 text-white px-8 py-3 rounded-lg hover:bg-gray-800 transition-colors duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 flex items-center"
                >
                  <FaKey className="mr-2" /> Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
