import React, { useState, useRef, useEffect } from "react";
import {
  FaPlus,
  FaTimes,
  FaFileUpload,
  FaKeyboard,
  FaSpinner,
  FaSearch,
  FaExclamationCircle,
  FaCheckCircle,
  FaPencilAlt,
  FaTrash, // Import the delete icon
} from "react-icons/fa";
import axiosClient from "../../../axios-client";

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [isManualAddOpen, setIsManualAddOpen] = useState(false);
  const [isChangeNameOpen, setIsChangeNameOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "success",
  });
  const newLeadNameRef = useRef(null);
  const manualEmailsRef = useRef(null);
  const changeLeadNameRef = useRef(null);

  useEffect(() => {
    setLoading(true);
    axiosClient
      .get("/leads")
      .then((response) => {
        setLeads(response.data || []);
        setLoading(false);
      })
      .catch(() => {
        setMessage("Failed to load leads.");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (notification.show) {
      const timer = setTimeout(() => {
        setNotification({ show: false, message: "", type: "success" });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const handleAddLead = (e) => {
    e.preventDefault();
    const newLeadName = newLeadNameRef.current.value.trim();

    if (!newLeadName) {
      setNotification({
        show: true,
        message: "Please enter a lead name.",
        type: "error",
      });
      return;
    }

    const leadName = newLeadName;

    axiosClient
      .post("/leads", { name: leadName })
      .then((response) => {
        const newLead = response.data.data;

        if (!newLead || !newLead.id) {
          setNotification({
            show: true,
            message: "Received invalid lead data from server.",
            type: "error",
          });
          return;
        }

        setLeads((prevLeads) => [newLead, ...prevLeads]);

        setNotification({
          show: true,
          message: "Lead created successfully!",
          type: "success",
        });

        newLeadNameRef.current.value = "";
        setIsAddLeadOpen(false);
      })
      .catch((error) => {
        setNotification({
          show: true,
          message: "Failed to create lead.",
          type: "error",
        });
      });
  };
  const handleDelete = (leadId) => {
    axiosClient
      .delete(`/leads/${leadId}`)
      .then(() => {
        setLeads(leads.filter((lead) => lead.id !== leadId));
        setNotification({
          show: true,
          message: "Lead deleted successfully!",
          type: "success",
        });
      })
      .catch(() => {
        setNotification({
          show: true,
          message: "Failed to delete lead.",
          type: "error",
        });
      });
  };

  const handleOpenChangeNameModal = (lead) => {
    setSelectedLead(lead);
    setIsChangeNameOpen(true);
  };

  const handleCloseChangeNameModal = () => {
    setIsChangeNameOpen(false);
    setSelectedLead(null);
  };

  const handleChangeNameSubmit = (e) => {
    e.preventDefault();
    const newName = changeLeadNameRef.current.value;
    if (!newName || !selectedLead) return;

    // API call to update the lead name on the server
    axiosClient
      .put(`/leads/${selectedLead.id}`, { name: newName })
      .then(() => {
        // Update the state after the server confirms the change
        setLeads((prevLeads) =>
          prevLeads.map((lead) =>
            lead.id === selectedLead.id ? { ...lead, name: newName } : lead
          )
        );

        setNotification({
          show: true,
          message: `Lead name changed to "${newName}"!`,
          type: "success",
        });

        handleCloseChangeNameModal();
      })
      .catch(() => {
        setNotification({
          show: true,
          message: "Failed to update lead name.",
          type: "error",
        });
      });
  };

  const handleAddEmailsManually = (lead) => {
    setSelectedLead(lead);
    setIsManualAddOpen(true);
  };

  const manualToArray = (text) => {
    if (!text) return [];
    return text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
  };

  const handleManualSubmit = (e, leadId) => {
    e.preventDefault();
    const emailsText = manualEmailsRef.current.value;
    const emailsArray = manualToArray(emailsText);

    axiosClient
      .post("/email-leads", { lead_id: leadId, emails: emailsArray })
      .then((response) => {
        setNotification({
          show: true,
          message: response?.data?.message,
          type: "success",
        });
        // Clear the textarea and close modal after successful submission
        manualEmailsRef.current.value = "";
        setIsManualAddOpen(false);
      })
      .catch((err) => {
        console.log(err);
        setNotification({
          show: true,
          message: err?.response?.data?.message || "Failed to add emails",
          type: "error",
        });
      });
  };

  const handleFileChange = (event, leadId) => {
    const file = event.target.files[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target.result;
      const emails =
        content.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];

      if (emails.length === 0) {
        setNotification({
          show: true,
          message: "No valid emails found in the file.",
          type: "error",
        });
        event.target.value = null;
        return;
      }

      // Send emails to API
      axiosClient
        .post("/email-leads", { lead_id: leadId, emails: emails })
        .then((response) => {
          setNotification({
            show: true,
            message:
              response?.data?.message ||
              `Successfully added ${emails.length} emails from file!`,
            type: "success",
          });
        })
        .catch((err) => {
          setNotification({
            show: true,
            message:
              err?.response?.data?.message || "Failed to add emails from file",
            type: "error",
          });
        });

      event.target.value = null;
    };
    reader.readAsText(file);
  };

  const fileInputRef = useRef({});

  const triggerFileInput = (leadId) => {
    if (fileInputRef.current[leadId]) {
      fileInputRef.current[leadId].click();
    }
  };

  const filteredLeads = leads.filter(
    (lead) =>
      lead &&
      lead.name &&
      lead.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center p-10 bg-white rounded-lg shadow-md">
        <FaSpinner className="animate-spin text-4xl text-indigo-500" />
        <p className="ml-4 text-lg font-semibold text-gray-600">
          Loading Leads...
        </p>
      </div>
    );
  }

  return (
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
            <h1 className="text-3xl font-bold text-gray-800">
              Leads Management
            </h1>
            <p className="text-gray-600 mt-1">
              Organize your leads and manage their emails.
            </p>
          </div>
          <div className="w-full md:w-auto flex flex-col md:flex-row items-center gap-4">
            <div className="relative w-full md:w-64">
              <FaSearch className="absolute top-1/2 left-4 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search leads..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <button
              onClick={() => setIsAddLeadOpen(true)}
              className="bg-indigo-600 text-white px-5 py-3 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors shadow-md font-semibold flex items-center justify-center w-full md:w-auto"
            >
              <FaPlus className="mr-2" />
              Add New Lead
            </button>
          </div>
        </div>

        {/* Add Lead Pop-out/Modal */}
        {isAddLeadOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-40">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md m-4">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  Create a New Lead
                </h2>
                <button
                  onClick={() => setIsAddLeadOpen(false)}
                  className="p-2 rounded-full hover:bg-gray-200"
                >
                  <FaTimes className="h-5 w-5 text-gray-600" />
                </button>
              </div>
              <form onSubmit={handleAddLead}>
                <label
                  htmlFor="leadName"
                  className="block text-sm font-semibold text-gray-600 mb-2"
                >
                  Lead Name
                </label>
                <input
                  type="text"
                  id="leadName"
                  ref={newLeadNameRef}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 transition duration-150"
                  placeholder="e.g., 'Summer Campaign Prospects'"
                />
                <div className="flex justify-end mt-6">
                  <button
                    type="submit"
                    className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors shadow-md font-semibold"
                  >
                    Add Lead
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Change Lead Name Modal */}
        {isChangeNameOpen && selectedLead && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-40">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md m-4">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  Change Lead Name
                </h2>
                <button
                  onClick={handleCloseChangeNameModal}
                  className="p-2 rounded-full hover:bg-gray-200"
                >
                  <FaTimes className="h-5 w-5 text-gray-600" />
                </button>
              </div>
              <form onSubmit={handleChangeNameSubmit}>
                <label
                  htmlFor="changeLeadName"
                  className="block text-sm font-semibold text-gray-600 mb-2"
                >
                  New Name
                </label>
                <input
                  type="text"
                  id="changeLeadName"
                  ref={changeLeadNameRef}
                  defaultValue={selectedLead.name}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 transition duration-150"
                  required
                />
                <div className="flex justify-end mt-6">
                  <button
                    type="submit"
                    className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors shadow-md font-semibold"
                  >
                    Update Name
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Manual Email Add Modal */}
        {isManualAddOpen && selectedLead && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-40">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg m-4">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  Add Emails to "{selectedLead.name}"
                </h2>
                <button
                  onClick={() => setIsManualAddOpen(false)}
                  className="p-2 rounded-full hover:bg-gray-200"
                >
                  <FaTimes className="h-5 w-5 text-gray-600" />
                </button>
              </div>
              <form onSubmit={(e) => handleManualSubmit(e, selectedLead.id)}>
                <label
                  htmlFor="manualEmails"
                  className="block text-sm font-semibold text-gray-600 mb-2"
                >
                  Paste Emails
                </label>
                <textarea
                  id="manualEmails"
                  ref={manualEmailsRef}
                  rows="8"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 transition duration-150"
                  placeholder="Enter or paste emails, separated by commas, spaces, or new lines."
                ></textarea>
                <div className="flex justify-end mt-6">
                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors shadow-md font-semibold"
                  >
                    Submit Emails
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Leads Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredLeads.length > 0 ? (
            filteredLeads.map((lead) => (
              <div
                key={lead.id}
                className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col justify-between"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3
                    className="text-xl font-bold text-gray-800 truncate pr-2"
                    title={lead.name}
                  >
                    {lead.name}
                  </h3>
                  {/* Container for the icons */}
                  <div className="flex items-center space-x-2 flex-shrink-0">
                    <button
                      onClick={() => handleOpenChangeNameModal(lead)}
                      className="text-gray-500 hover:text-indigo-600 p-1 rounded-full transition-colors"
                      title="Change lead name"
                    >
                      <FaPencilAlt />
                    </button>
                    <button
                      onClick={() => handleDelete(lead.id)}
                      className="text-gray-500 hover:text-red-600 p-1 rounded-full transition-colors"
                      title="Delete lead"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
                <div className="flex flex-col space-y-3 mt-auto pt-4 border-t">
                  <button
                    onClick={() => handleAddEmailsManually(lead)}
                    className="w-full bg-blue-500 text-white px-4 py-3 rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center font-semibold"
                  >
                    <FaKeyboard className="mr-2" />
                    Add Emails Manually
                  </button>
                  <button
                    onClick={() => triggerFileInput(lead.id)}
                    className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center font-semibold"
                  >
                    <FaFileUpload className="mr-2" />
                    Add from TXT File
                  </button>
                  <input
                    type="file"
                    accept=".txt"
                    ref={(el) => (fileInputRef.current[lead.id] = el)}
                    onChange={(e) => handleFileChange(e, lead.id)}
                    className="hidden"
                  />
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-16 px-6 bg-white rounded-2xl shadow-lg">
              <h2 className="text-2xl font-bold text-gray-800">
                No Leads Found
              </h2>
              <p className="text-gray-600 mt-2">
                {searchTerm
                  ? `Your search for "${searchTerm}" did not return any results.`
                  : "There are no leads to display."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Leads;
