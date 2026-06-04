import React, { useState, useRef, useEffect } from "react";
import {
  FaSearch,
  FaPlus,
  FaTimes,
  FaTrash,
  FaEdit,
  FaSpinner,
  FaExclamationCircle,
  FaCheckCircle,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";
import axiosClient from "../../../axios-client";

const SenderSettings = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [senders, setSenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSender, setSelectedSender] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const usernameRef = useRef(null);
  const maxSentRef = useRef(null);
  const hostRef = useRef(null);
  const passwordRef = useRef(null);
  const emailRef = useRef(null);

  const fetchSenders = () => {
    setLoading(true);
    axiosClient
      .get("email-settings")
      .then((response) => {
        setSenders(response.data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchSenders();
  }, []);

  useEffect(() => {
    if (notification.show) {
      const timer = setTimeout(() => {
        setNotification({ show: false, message: "", type: "success" });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  useEffect(() => {
    if (selectedSender && isUpdateModalOpen) {
      if (emailRef.current) emailRef.current.value = selectedSender.email || "";
      if (maxSentRef.current)
        maxSentRef.current.value = selectedSender.max_sent || "";
      if (usernameRef.current)
        usernameRef.current.value = selectedSender.username || "";
      if (hostRef.current) hostRef.current.value = selectedSender.host || "";
      if (passwordRef.current)
        passwordRef.current.value = selectedSender.password || "";
    }
  }, [selectedSender, isUpdateModalOpen]);

  const handleAddSender = () => {
    const data = {
      email: emailRef.current.value,
      password: passwordRef.current.value,
      host: hostRef.current.value,
      max_sent: maxSentRef.current.value,
      username: usernameRef.current.value,
    };
    axiosClient
      .post("email-settings", data)
      .then((response) => {
        setNotification({
          show: true,
          message: response.data.message,
          type: "success",
        });
        fetchSenders(); // Refresh data
      })
      .catch((err) => {
        console.log(err);
        setNotification({
          show: true,
          message: "There was an error. Please check your input.",
          type: "error",
        });
      });
    setIsAddModalOpen(false);
  };

  const handleUpdateSender = () => {
    if (!selectedSender) return;
    const id = selectedSender.id;
    const data = {
      email: emailRef.current.value,
      password: passwordRef.current.value,
      host: hostRef.current.value,
      max_sent: maxSentRef.current.value,
      username: usernameRef.current.value,
    };
    axiosClient
      .put(`email-settings/${id}`, data)
      .then((response) => {
        setNotification({
          show: true,
          message: response.data.message,
          type: "success",
        });
        fetchSenders(); // Refresh data
      })
      .catch((err) => {
        setNotification({
          show: true,
          message: err.response?.data?.message || "An error occurred.",
          type: "error",
        });
      });
    setIsUpdateModalOpen(false);
  };

  const handleOpenUpdateModal = (sender) => {
    setSelectedSender(sender);
    setIsUpdateModalOpen(true);
  };

  const handleCloseUpdateModal = () => {
    setIsUpdateModalOpen(false);
    setSelectedSender(null);
  };

  const handleDeleteSender = (id) => {
    if (window.confirm("Are you sure you want to delete this sender?")) {
      axiosClient
        .delete(`/email-settings/${id}`)
        .then((response) => {
          setNotification({
            show: true,
            message: response.data.message,
            type: "success",
          });
          fetchSenders(); // Refresh data
        })
        .catch((err) => {
          setNotification({
            show: true,
            message: err.response?.data?.message || "An error occurred.",
            type: "error",
          });
        });
    }
  };

  const filteredSenders = senders.filter((sender) =>
    sender.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 md:p-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Sender Settings</h1>
      </div>

      {/* Search and Add Button */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="relative w-full md:w-1/3">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-indigo-500 transition duration-150"
          />
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-indigo-600 text-white px-6 py-3 rounded-full hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors shadow-md font-semibold flex items-center"
        >
          <FaPlus className="mr-2" />
          Add Sender
        </button>
      </div>

      {/* Notification */}
      {notification.show && (
        <div
          className={`my-4 p-4 rounded-lg flex items-center ${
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

      {/* Senders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSenders.map((sender) => (
          <div
            key={sender.id}
            className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col justify-between"
          >
            <div>
              <p className="text-lg font-semibold text-gray-800 truncate">
                {sender.email}
              </p>
              <p className="text-gray-600">Max Sent: {sender.max_sent}</p>
            </div>
            <div className="mt-4 flex justify-end items-center space-x-2">
              <button
                onClick={() => handleOpenUpdateModal(sender)}
                className="p-2 rounded-full text-gray-500 hover:bg-gray-200 hover:text-indigo-600 transition-colors"
              >
                <FaEdit />
              </button>
              <button
                onClick={() => handleDeleteSender(sender.id)}
                className="p-2 rounded-full text-gray-500 hover:bg-gray-200 hover:text-red-600 transition-colors"
              >
                <FaTrash />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Loading Spinner */}
      {loading && (
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="animate-spin text-indigo-600 h-12 w-12" />
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredSenders.length === 0 && (
        <div className="text-center py-16 px-6 bg-white rounded-2xl shadow-lg">
          <h2 className="text-2xl font-bold text-gray-800">No Senders Found</h2>
          <p className="text-gray-600 mt-2">
            {searchTerm
              ? `Your search for "${searchTerm}" did not return any results.`
              : "Get started by adding a new sender."}
          </p>
        </div>
      )}

      {/* Add Sender Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-40">
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg m-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Add a Sender</h2>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 rounded-full hover:bg-gray-200"
              >
                <FaTimes className="h-5 w-5 text-gray-600" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAddSender();
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    Username
                  </label>
                  <input
                    type="text"
                    ref={usernameRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    Max Sent
                  </label>
                  <input
                    type="number"
                    ref={maxSentRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    Host
                  </label>
                  <input
                    type="text"
                    ref={hostRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    Host Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      ref={passwordRef}
                      className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 p-1"
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    ref={emailRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div className="flex justify-end mt-6">
                <button
                  type="submit"
                  className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors shadow-md font-semibold"
                >
                  Add Sender
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Sender Modal */}
      {isUpdateModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-40">
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg m-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                Update Sender
              </h2>
              <button
                onClick={handleCloseUpdateModal}
                className="p-2 rounded-full hover:bg-gray-200"
              >
                <FaTimes className="h-5 w-5 text-gray-600" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleUpdateSender();
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    Username
                  </label>
                  <input
                    type="text"
                    ref={usernameRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    Max Sent
                  </label>
                  <input
                    type="number"
                    ref={maxSentRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    Host
                  </label>
                  <input
                    type="text"
                    ref={hostRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    Host Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      ref={passwordRef}
                      placeholder="Enter new password to update"
                      className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 p-1"
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    ref={emailRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>
              <div className="flex justify-end mt-6">
                <button
                  type="submit"
                  className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors shadow-md font-semibold"
                >
                  Update Sender
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SenderSettings;
