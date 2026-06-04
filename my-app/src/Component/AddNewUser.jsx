import React, { useState, useEffect, useRef } from "react";
import { FaUserPlus, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";
import axiosClient from "../axios-client";

const AddNewUser = () => {
  const firstNameRef = useRef();
  const lastNameRef = useRef();
  const emailRef = useRef();
  const passwordRef = useRef();
  const confirmPasswordRef = useRef();
  const roleRef = useRef();

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "success",
  });

  useEffect(() => {
    if (notification.show) {
      const timer = setTimeout(
        () => setNotification({ show: false, message: "", type: "success" }),
        3000
      );
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    const payload = {
      first_name: firstNameRef.current.value,
      last_name: lastNameRef.current.value,
      email: emailRef.current.value,
      password: passwordRef.current.value,
      password_confirmation: confirmPasswordRef.current.value,
      role: roleRef.current.value,
    };

    axiosClient
      .post("/users", payload)
      .then((response) => {
        setNotification({
          show: true,
          message: response.data.message,
          type: "success",
        });
        firstNameRef.current.value = "";
        lastNameRef.current.value = "";
        emailRef.current.value = "";
        passwordRef.current.value = "";
        confirmPasswordRef.current.value = "";
        roleRef.current.value = "user";
      })
      .catch((err) => {
        const response = err.response;
        if (response && response.status === 422) {
          setErrors(response.data.errors || {});
          setNotification({
            show: true,
            message: "Please check the form for errors.",
            type: "error",
          });
        } else {
          setNotification({
            show: true,
            message: response?.data?.message || "An unexpected error occurred.",
            type: "error",
          });
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <div className="p-4 sm:p-6 bg-white rounded-lg shadow-md max-w-2xl mx-auto">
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

      <div className="flex items-center mb-6">
        <FaUserPlus className="text-3xl text-indigo-600" />
        <h2 className="text-2xl font-bold text-gray-800 ml-3">Add New User</h2>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label
              htmlFor="firstName"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              First Name
            </label>
            <input
              ref={firstNameRef}
              type="text"
              id="firstName"
              className={`w-full px-3 py-2 border ${
                errors.first_name ? "border-red-500" : "border-gray-300"
              } rounded-lg focus:outline-none focus:ring-2 ${
                errors.first_name
                  ? "focus:ring-red-500"
                  : "focus:ring-indigo-500"
              }`}
              required
            />
            {errors.first_name && (
              <p className="text-red-500 text-xs mt-1">
                {errors.first_name[0]}
              </p>
            )}
          </div>
          <div>
            <label
              htmlFor="lastName"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Last Name
            </label>
            <input
              ref={lastNameRef}
              type="text"
              id="lastName"
              className={`w-full px-3 py-2 border ${
                errors.last_name ? "border-red-500" : "border-gray-300"
              } rounded-lg focus:outline-none focus:ring-2 ${
                errors.last_name
                  ? "focus:ring-red-500"
                  : "focus:ring-indigo-500"
              }`}
              required
            />
            {errors.last_name && (
              <p className="text-red-500 text-xs mt-1">{errors.last_name[0]}</p>
            )}
          </div>
        </div>
        <div className="mt-6">
          <label
            htmlFor="email"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Email Address
          </label>
          <input
            ref={emailRef}
            type="email"
            id="email"
            className={`w-full px-3 py-2 border ${
              errors.email ? "border-red-500" : "border-gray-300"
            } rounded-lg focus:outline-none focus:ring-2 ${
              errors.email ? "focus:ring-red-500" : "focus:ring-indigo-500"
            }`}
            required
          />
          {errors.email && (
            <p className="text-red-500 text-xs mt-1">{errors.email[0]}</p>
          )}
        </div>
        <div className="mt-6">
          <label
            htmlFor="password"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Password
          </label>
          <input
            ref={passwordRef}
            type="password"
            id="password"
            className={`w-full px-3 py-2 border ${
              errors.password ? "border-red-500" : "border-gray-300"
            } rounded-lg focus:outline-none focus:ring-2 ${
              errors.password ? "focus:ring-red-500" : "focus:ring-indigo-500"
            }`}
            required
          />
          {errors.password && (
            <p className="text-red-500 text-xs mt-1">{errors.password[0]}</p>
          )}
        </div>
        <div className="mt-6">
          <label
            htmlFor="confirmPassword"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Confirm Password
          </label>
          <input
            ref={confirmPasswordRef}
            type="password"
            id="confirmPassword"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
        </div>
        <div className="mt-6">
          <label
            htmlFor="role"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Role
          </label>
          <select
            ref={roleRef}
            id="role"
            defaultValue="user"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div className="mt-8 flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 flex items-center justify-center"
          >
            {isLoading ? "Adding..." : "Add User"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddNewUser;
