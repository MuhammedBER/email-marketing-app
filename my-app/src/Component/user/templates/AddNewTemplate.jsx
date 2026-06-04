import React, { useRef, useState, useEffect } from "react";
import {
  FaPlusCircle,
  FaSpinner,
  FaCheckCircle,
  FaExclamationCircle,
} from "react-icons/fa";
import axiosClient from "../../../axios-client";

const AddNewTemplate = ({ onTemplateAdded }) => {
  const nameRef = useRef();
  const subjectRef = useRef();
  const bodyRef = useRef();
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "success",
  });

  useEffect(() => {
    if (notification.show) {
      const timer = setTimeout(() => {
        setNotification({ show: false, message: "", type: "success" });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setNotification({ show: false, message: "", type: "success" });

    const payload = {
      name: nameRef.current.value,
      subjectLine: subjectRef.current.value,
      body: bodyRef.current.value,
    };

    axiosClient
      .post("/templates", payload)
      .then((response) => {
        onTemplateAdded(
          `The template "${payload.name}" has been added successfully.`
        );
      })
      .catch((err) => {
        setNotification({
          show: true,
          message: err.response?.data?.message || "An error occurred.",
          type: "error",
        });
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <div className="bg-gray-100 min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-3xl mx-auto">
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
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
          <div className="flex items-center mb-8">
            <FaPlusCircle className="text-3xl sm:text-4xl text-indigo-600" />
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 ml-4">
              Add New Template
            </h1>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="templateName"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Template Name
                </label>
                <input
                  type="text"
                  id="templateName"
                  ref={nameRef}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 transition duration-150 ease-in-out"
                  placeholder="e.g., Monthly Newsletter"
                />
              </div>

              <div>
                <label
                  htmlFor="subjectLine"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Subject Line
                </label>
                <input
                  type="text"
                  id="subjectLine"
                  ref={subjectRef}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 transition duration-150 ease-in-out"
                  placeholder="e.g., Your News for October"
                />
              </div>

              <div>
                <label
                  htmlFor="templateBody"
                  className="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Body
                </label>
                <textarea
                  id="templateBody"
                  ref={bodyRef}
                  rows="8"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 transition duration-150 ease-in-out"
                  placeholder="Compose your email template here..."
                ></textarea>
              </div>
            </div>

            <div className="mt-8 flex justify-end">
              <button
                type="submit"
                disabled={isLoading}
                className="bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors shadow-md font-semibold flex items-center justify-center disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <FaSpinner className="animate-spin mr-2" /> Adding...
                  </>
                ) : (
                  "Add Template"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddNewTemplate;
