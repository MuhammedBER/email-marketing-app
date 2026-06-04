import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  FaSearch,
  FaTrash,
  FaPencilAlt,
  FaSpinner,
  FaExclamationCircle,
  FaTimes,
  FaCheckCircle,
  FaPlusCircle,
} from "react-icons/fa";
import axiosClient from "../../../axios-client";

const AllTemplates = ({
  setView,
  successNotification,
  setSuccessNotification,
}) => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const nameRef = useRef();
  const subjectRef = useRef();
  const bodyRef = useRef();

  useEffect(() => {
    setLoading(true);
    axiosClient
      .get("/templates")
      .then((response) => {
        setTemplates(response.data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setMessage("Failed to load templates.");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (selectedTemplate && isModalOpen) {
      if (nameRef.current) nameRef.current.value = selectedTemplate.name;
      if (subjectRef.current)
        subjectRef.current.value = selectedTemplate.subjectLine;
      if (bodyRef.current) bodyRef.current.value = selectedTemplate.body;
    }
  }, [selectedTemplate, isModalOpen]);

  useEffect(() => {
    if (notification.show) {
      const timer = setTimeout(
        () => setNotification({ show: false, message: "", type: "success" }),
        3000
      );
      return () => clearTimeout(timer);
    }
  }, [notification]);

  useEffect(() => {
    if (successNotification) {
      setNotification({
        show: true,
        message: successNotification,
        type: "success",
      });
      setSuccessNotification(""); // Clear the notification in the parent
    }
  }, [successNotification, setSuccessNotification]);

  const filteredTemplates = useMemo(() => {
    if (!Array.isArray(templates)) return [];
    return templates.filter(
      (template) =>
        template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (template.subjectLine &&
          template.subjectLine.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [templates, searchTerm]);

  const handleOpenUpdateModal = (template) => {
    setSelectedTemplate(template);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTemplate(null);
  };

  const handleUpdateTemplate = (templateId) => {
    const data = {};
    if (nameRef.current.value) data.name = nameRef.current.value;
    if (subjectRef.current.value) data.subjectLine = subjectRef.current.value;
    if (bodyRef.current.value) data.body = bodyRef.current.value;

    axiosClient
      .put(`/templates/${templateId}`, data)
      .then((response) => {
        setNotification({
          show: true,
          message: response.data.message,
          type: "success",
        });
        handleCloseModal();

        // Update the template in the local state
        setTemplates((prevTemplates) =>
          prevTemplates.map((template) =>
            template.id === templateId
              ? { ...template, ...data } // Merge updated data
              : template
          )
        );
      })
      .catch((err) => {
        setNotification({
          show: true,
          message: err.response?.data?.message || "An error occurred.",
          type: "error",
        });
      });
  };

  const handleDelete = (templateId) => {
    if (window.confirm("Are you sure you want to delete this template?")) {
      axiosClient
        .delete(`/templates/${templateId}`)
        .then((response) => {
          setNotification({
            show: true,
            message: response.data.message,
            type: "success",
          });
          // Remove the deleted template from state
          setTemplates(templates.filter((t) => t.id !== templateId));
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

  if (loading) {
    return (
      <div className="flex items-center justify-center p-10 bg-white rounded-lg shadow-md">
        <FaSpinner className="animate-spin text-4xl text-indigo-500" />
        <p className="ml-4 text-lg font-semibold text-gray-600">
          Loading Templates...
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-gray-100 min-h-screen p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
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
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">
                All Templates
              </h1>
              <p className="text-gray-600 mt-1">Manage your email templates.</p>
            </div>
            <div className="w-full md:w-auto flex items-center gap-4">
              <div className="relative w-full md:w-64">
                <FaSearch className="absolute top-1/2 left-4 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                onClick={() => setView("templates-add")}
                className="bg-indigo-600 text-white px-4 py-3 rounded-lg hover:bg-indigo-700 transition-colors shadow-md flex items-center justify-center w-full md:w-auto"
              >
                <FaPlusCircle className="mr-2" />
                <span className="font-semibold">Add New</span>
              </button>
            </div>
          </div>

          {message && (
            <div className="mb-6 p-4 rounded-lg flex items-center bg-red-100 text-red-800">
              <FaExclamationCircle className="mr-3" />
              {message}
            </div>
          )}

          {/* Templates Grid */}
          {filteredTemplates.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTemplates.map((template) => (
                <div
                  key={template.id}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden transform hover:-translate-y-1 transition-transform duration-300 flex flex-col"
                >
                  <div className="p-6 flex-grow">
                    <h3 className="text-xl font-bold text-gray-800 truncate">
                      {template.name}
                    </h3>
                    <p className="text-gray-600 mt-2 text-sm truncate">
                      {template.subjectLine}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-4 border-t border-gray-200 flex justify-end items-center gap-3">
                    <button
                      onClick={() => handleOpenUpdateModal(template)}
                      className="text-gray-600 hover:text-indigo-600 transition-colors duration-300 font-semibold py-2 px-4 rounded-lg flex items-center text-sm"
                    >
                      <FaPencilAlt className="mr-2" /> Update
                    </button>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handleDelete(template.id);
                      }}
                      className="text-red-500 hover:text-red-700 transition-colors duration-300 font-semibold py-2 px-4 rounded-lg flex items-center text-sm"
                    >
                      <FaTrash className="mr-2" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 px-6 bg-white rounded-2xl shadow-lg">
              <h2 className="text-2xl font-bold text-gray-800">
                No Templates Found
              </h2>
              <p className="text-gray-600 mt-2">
                {searchTerm
                  ? `Your search for "${searchTerm}" did not return any results.`
                  : "There are no templates to display."}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Update Modal */}
      {isModalOpen && selectedTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800">
                Update Template
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 rounded-full hover:bg-gray-200 transition-colors"
              >
                <FaTimes className="h-6 w-6 text-gray-600" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleUpdateTemplate(selectedTemplate.id);
              }}
              className="flex-grow overflow-y-auto"
            >
              <div className="p-6 space-y-6">
                <div>
                  <label
                    htmlFor="templateName"
                    className="block text-sm font-semibold text-gray-600 mb-2"
                  >
                    Template Name
                  </label>
                  <input
                    type="text"
                    id="templateName"
                    ref={nameRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="subjectLine"
                    className="block text-sm font-semibold text-gray-600 mb-2"
                  >
                    Subject Line
                  </label>
                  <input
                    type="text"
                    id="subjectLine"
                    ref={subjectRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="templateBody"
                    className="block text-sm font-semibold text-gray-600 mb-2"
                  >
                    Body
                  </label>
                  <textarea
                    id="templateBody"
                    ref={bodyRef}
                    rows="6"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  ></textarea>
                </div>
              </div>
              <div className="p-6 bg-gray-50 border-t border-gray-200 flex justify-end">
                <button
                  type="submit"
                  className="bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700 transition-colors shadow-md"
                >
                  Update Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AllTemplates;
