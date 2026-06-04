import React, { useState, useRef, useEffect } from "react";
import {
  FaUserCircle,
  FaSave,
  FaKey,
  FaEnvelope,
  FaBuilding,
  FaSignOutAlt,
} from "react-icons/fa";
import axiosClient from "../axios-client";
import { useStateContext } from "../Context/AuthContext";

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
    <div className="w-full max-w-6xl mx-auto bg-white rounded-2xl shadow-lg flex flex-col lg:flex-row overflow-hidden">
      <div className="w-full lg:w-1/3 p-6 sm:p-8 bg-gradient-to-br from-gray-800 to-gray-900 text-white flex flex-col items-center justify-center text-center lg:text-left">
        <FaUserCircle className="text-8xl sm:text-9xl text-indigo-300 mb-4 border-4 border-indigo-400 rounded-full" />
        <h2 className="text-2xl sm:text-3xl font-bold">Admin User</h2>
        <p className="text-indigo-200 mt-1">Site Administrator</p>
        <div className="mt-6 w-full space-y-4 text-sm">
          <div className="flex items-center justify-center lg:justify-start">
            <FaEnvelope className="text-indigo-300 mr-3" />
            <span>admin@example.com</span>
          </div>
          <div className="flex items-center justify-center lg:justify-start">
            <FaBuilding className="text-indigo-300 mr-3" />
            <span>Your Company Inc.</span>
          </div>
        </div>
        <button
          onClick={handleLogout}
          type="button"
          className="mt-6 w-full max-w-xs inline-flex items-center justify-center bg-red-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-red-700 transition duration-300 shadow-md"
        >
          <FaSignOutAlt className="mr-2" /> Log Out
        </button>
      </div>
      <div className="w-full lg:w-2/3 p-6 sm:p-8">
        {message && (
          <div className="mb-6 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
            <p className="text-indigo-800">{message}</p>
          </div>
        )}
        <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-6">
          Edit Account Details
        </h3>
        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600">
                First Name
              </label>
              <input
                type="text"
                ref={fnameRef}
                className="mt-1 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600">
                Last Name
              </label>
              <input
                type="text"
                ref={lnameRef}
                className="mt-1 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600">
              Email Address
            </label>
            <input
              type="email"
              ref={emailRef}
              className="mt-1 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center justify-center bg-indigo-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-indigo-700 transition duration-300 shadow-md"
            >
              <FaSave className="mr-2" /> Save Profile
            </button>
          </div>
        </form>
        <hr className="my-8 border-gray-200" />
        <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-6">
          Change Password
        </h3>
        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-600">
              Current Password
            </label>
            <input
              type="password"
              ref={passwordRef}
              placeholder="••••••••"
              className="mt-1 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600">
                New Password
              </label>
              <input
                type="password"
                ref={newPasswordRef}
                placeholder="••••••••"
                className="mt-1 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600">
                Confirm New Password
              </label>
              <input
                type="password"
                ref={newPasswordConfirmationRef}
                placeholder="••••••••"
                className="mt-1 block w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center justify-center bg-gray-700 text-white font-bold py-2 px-6 rounded-lg hover:bg-gray-800 transition duration-300 shadow-md"
            >
              <FaKey className="mr-2" /> Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminProfile;
