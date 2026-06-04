import React, { useState, useEffect } from "react";
import axiosClient from "../../../axios-client";
import {
  FaArrowLeft,
  FaSearch,
  FaSpinner,
  FaExclamationCircle,
  FaCheckCircle,
  FaTimes,
  FaPlus,
  FaEdit,
  FaTrash,
} from "react-icons/fa";

const AddNewCampaign = ({ onNavigate, onCampaignAdded }) => {
  const [campaignName, setCampaignName] = useState("");
  const [status, setStatus] = useState("drafted");
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [selectedSenders, setSelectedSenders] = useState([]);
  const [selectedSendingWindow, setSelectedSendingWindow] = useState(null);

  const [templates, setTemplates] = useState([]);
  const [leads, setLeads] = useState([]);
  const [senders, setSenders] = useState([]);
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [templateSearch, setTemplateSearch] = useState("");
  const [leadSearch, setLeadSearch] = useState("");
  const [senderSearch, setSenderSearch] = useState("");
  const [settingsSearch, setSettingsSearch] = useState("");
  const [modal, setModal] = useState(null);

  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "success",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [
          templatesResponse,
          leadsResponse,
          sendersResponse,
          settingsResponse,
        ] = await Promise.all([
          axiosClient.get("/templates"),
          axiosClient.get("/leads"),
          axiosClient.get("/email-settings"),
          axiosClient.get("/settings"),
        ]);
        setTemplates(templatesResponse.data || []);
        setLeads(leadsResponse.data || []);
        setSenders(sendersResponse.data || []);
        setSettings(settingsResponse.data || []);
      } catch (error) {
        setNotification({
          show: true,
          message: "Failed to load data. Please try again later.",
          type: "error",
        });
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleLeadSelection = (lead) => {
    setSelectedLeads((prev) =>
      prev.some((l) => l.id === lead.id)
        ? prev.filter((l) => l.id !== lead.id)
        : [...prev, lead]
    );
  };

  const handleSenderSelection = (sender) => {
    setSelectedSenders((prev) =>
      prev.some((s) => s.id === sender.id)
        ? prev.filter((s) => s.id !== sender.id)
        : [...prev, sender]
    );
  };

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template);
  };

  const handleSelectSendingWindow = (setting) => {
    setSelectedSendingWindow(setting);
  };

  const handleCreateCampaign = (e) => {
    e.preventDefault();

    if (
      !campaignName ||
      !selectedTemplate ||
      selectedLeads.length === 0 ||
      selectedSenders.length === 0 ||
      !selectedSendingWindow
    ) {
      setNotification({
        show: true,
        message: "Please fill all required fields.",
        type: "error",
      });
      return;
    }

    // Fixed: Match the backend field names
    const campaignData = {
      name: campaignName,
      statut: status, // Changed from 'status' to 'statut' to match backend
      id_template: selectedTemplate.id, // Changed from 'template_id' to 'id_template'
      settings_id: selectedSendingWindow.id, // Added settings_id field
      lead_ids: selectedLeads.map((lead) => lead.id),
      email_settings_ids: selectedSenders.map((sender) => sender.id),
    };

    axiosClient
      .post("/campaigns", campaignData)
      .then((response) => {
        if (onCampaignAdded) {
          onCampaignAdded(
            response.data.message || "Campaign created successfully!"
          );
        }
      })
      .catch((error) => {
        const errorMessage =
          error.response?.data?.message ||
          "An error occurred while creating the campaign.";
        setNotification({ show: true, message: errorMessage, type: "error" });
        console.log(error);
      });
  };

  const filteredTemplates = templates.filter((t) =>
    t.name.toLowerCase().includes(templateSearch.toLowerCase())
  );
  const filteredLeads = leads.filter((l) =>
    l.name.toLowerCase().includes(leadSearch.toLowerCase())
  );
  const filteredSenders = senders.filter((s) =>
    s.email.toLowerCase().includes(senderSearch.toLowerCase())
  );
  const filteredSettings = settings.filter((s) =>
    s.name.toLowerCase().includes(settingsSearch.toLowerCase())
  );

  const renderModal = () => {
    if (!modal) return null;

    let title,
      items,
      search,
      setSearch,
      renderItem,
      onSelect,
      isMultiSelect = false;

    switch (modal) {
      case "sender":
        title = "Select Sender Emails";
        items = filteredSenders;
        search = senderSearch;
        setSearch = setSenderSearch;
        renderItem = (item) => item.email;
        onSelect = handleSenderSelection;
        isMultiSelect = true;
        break;
      case "template":
        title = "Select Template";
        items = filteredTemplates;
        search = templateSearch;
        setSearch = setTemplateSearch;
        renderItem = (item) => item.name;
        onSelect = (item) => {
          handleSelectTemplate(item);
          setModal(null);
        };
        break;
      case "lead":
        title = "Select Lead Lists";
        items = filteredLeads;
        search = leadSearch;
        setSearch = setLeadSearch;
        renderItem = (item) => item.name;
        onSelect = handleLeadSelection;
        isMultiSelect = true;
        break;
      case "sendingWindow":
        title = "Select Sending Window";
        items = filteredSettings;
        search = settingsSearch;
        setSearch = setSettingsSearch;
        renderItem = (item) => item.name;
        onSelect = (item) => {
          handleSelectSendingWindow(item);
          setModal(null);
        };
        break;
      default:
        return null;
    }

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col">
          <div className="flex justify-between items-center p-6 border-b border-gray-200">
            <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
            <button
              onClick={() => setModal(null)}
              className="p-2 rounded-full hover:bg-gray-200 transition-colors"
            >
              <FaTimes className="h-6 w-6 text-gray-600" />
            </button>
          </div>
          <div className="p-4 border-b border-gray-200">
            <div className="relative">
              <FaSearch className="absolute top-1/2 left-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <ul
            className="flex-grow overflow-y-auto p-2"
            style={{ maxHeight: "50vh" }}
          >
            {loading ? (
              <li className="p-4 text-center">
                <FaSpinner className="animate-spin mx-auto text-2xl text-indigo-500" />
              </li>
            ) : items.length > 0 ? (
              items.map((item) => (
                <li
                  key={item.id}
                  onClick={() => onSelect(item)}
                  className="p-4 rounded-lg cursor-pointer hover:bg-gray-100 flex items-center justify-between"
                >
                  <span>{renderItem(item)}</span>
                  {isMultiSelect && (
                    <input
                      type="checkbox"
                      className="form-checkbox h-5 w-5 text-blue-600 rounded pointer-events-none"
                      checked={
                        modal === "lead"
                          ? selectedLeads.some((l) => l.id === item.id)
                          : modal === "sender"
                          ? selectedSenders.some((s) => s.id === item.id)
                          : false
                      }
                      readOnly
                    />
                  )}
                </li>
              ))
            ) : (
              <li className="p-4 text-center text-gray-500">No items found.</li>
            )}
          </ul>
          {isMultiSelect && (
            <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setModal(null)}
                className="bg-indigo-600 text-white font-bold px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 bg-gray-50 min-h-screen">
      {renderModal()}
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center mb-6">
          <button
            onClick={() => onNavigate("campaigns-all")}
            className="p-2 rounded-full hover:bg-gray-200 transition-colors"
          >
            <FaArrowLeft className="h-6 w-6 text-gray-600" />
          </button>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 ml-4">
            Add New Campaign
          </h1>
        </div>

        {notification.show && (
          <div
            className={`p-4 rounded-lg mb-6 flex items-center ${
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
            <span>{notification.message}</span>
            <button
              onClick={() => setNotification({ ...notification, show: false })}
              className="ml-auto p-1.5 rounded-md hover:bg-white/30"
            >
              <FaTimes />
            </button>
          </div>
        )}

        {loading && !modal ? (
          <div className="flex justify-center items-center h-64">
            <FaSpinner className="animate-spin text-4xl text-indigo-600" />
          </div>
        ) : (
          <form onSubmit={handleCreateCampaign} className="space-y-6">
            {/* Section 1: Campaign Details */}
            <div className="bg-white p-6 md:p-8 rounded-xl shadow-md">
              <div className="border-b pb-4 mb-6">
                <h3 className="text-xl md:text-2xl font-bold text-gray-800">
                  Campaign Details
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="campaignName"
                    className="block text-sm font-semibold text-gray-600 mb-2"
                  >
                    Campaign Name
                  </label>
                  <input
                    type="text"
                    id="campaignName"
                    value={campaignName}
                    onChange={(e) => setCampaignName(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 transition duration-150"
                    placeholder="e.g., Q1 Product Launch"
                  />
                </div>
                <div>
                  <label
                    htmlFor="status"
                    className="block text-sm font-semibold text-gray-600 mb-2"
                  >
                    Status
                  </label>
                  <select
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 transition duration-150 bg-white"
                  >
                    <option value="drafted">Draft</option>
                    <option value="running">Running</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 2: Configuration */}
            <div className="bg-white p-6 md:p-8 rounded-xl shadow-md">
              <div className="border-b pb-4 mb-6">
                <h3 className="text-xl md:text-2xl font-bold text-gray-800">
                  Configuration
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Choose the sender emails and message template.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Sender Email Selection */}
                <div>
                  <div className="border-b pb-4 mb-4">
                    <h3 className="text-xl md:text-2xl font-bold text-gray-800">
                      Sender Emails
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Choose the sender emails for this campaign.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModal("sender")}
                    className="flex-shrink-0 flex items-center justify-center bg-indigo-600 text-white font-bold px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm w-full sm:w-auto mb-4"
                  >
                    <FaPlus className="mr-2 h-4 w-4" />
                    Add Senders
                  </button>
                  <div className="flow-root">
                    {selectedSenders.length > 0 ? (
                      <ul role="list" className="divide-y divide-gray-200">
                        {selectedSenders.map((sender) => (
                          <li
                            key={sender.id}
                            className="flex items-center justify-between py-3"
                          >
                            <p className="text-sm font-medium text-gray-900">
                              {sender.email}
                            </p>
                            <button
                              type="button"
                              onClick={() => handleSenderSelection(sender)}
                              className="p-1.5 text-gray-400 hover:text-red-600 rounded-full hover:bg-gray-100"
                              title={`Remove ${sender.email}`}
                            >
                              <FaTrash className="h-4 w-4" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="text-center py-10 px-4 border-2 border-dashed border-gray-200 rounded-lg">
                        <p className="font-semibold text-gray-700">
                          No Senders Selected
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          Click "Add Senders" to select your senders.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Template Selection */}
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    Template
                  </label>
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 min-h-[74px] flex items-center">
                    {selectedTemplate ? (
                      <div className="flex items-center justify-between w-full">
                        <p className="font-medium text-gray-800 truncate">
                          {selectedTemplate.name}
                        </p>
                        <div className="flex items-center space-x-2 flex-shrink-0 ml-2">
                          <button
                            type="button"
                            onClick={() => setModal("template")}
                            className="p-1.5 text-gray-500 hover:text-indigo-600"
                            title="Change Template"
                          >
                            <FaEdit />
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedTemplate(null)}
                            className="p-1.5 text-gray-500 hover:text-red-600"
                            title="Remove Template"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setModal("template")}
                        className="w-full text-center px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg bg-white hover:border-indigo-500 transition-colors"
                      >
                        <span className="text-indigo-600 font-semibold">
                          Select Template
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Sending Window Selection */}
              <div className="mt-6">
                <label className="block text-sm font-semibold text-gray-600 mb-2">
                  Sending Window
                </label>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 min-h-[74px] flex items-center">
                  {selectedSendingWindow ? (
                    <div className="flex items-center justify-between w-full">
                      <p className="font-medium text-gray-800 truncate">
                        {selectedSendingWindow.name}
                      </p>
                      <div className="flex items-center space-x-2 flex-shrink-0 ml-2">
                        <button
                          type="button"
                          onClick={() => setModal("sendingWindow")}
                          className="p-1.5 text-gray-500 hover:text-indigo-600"
                          title="Change Sending Window"
                        >
                          <FaEdit />
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedSendingWindow(null)}
                          className="p-1.5 text-gray-500 hover:text-red-600"
                          title="Remove Sending Window"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setModal("sendingWindow")}
                      className="w-full text-center px-4 py-2 border-2 border-dashed border-gray-300 rounded-lg bg-white hover:border-indigo-500 transition-colors"
                    >
                      <span className="text-indigo-600 font-semibold">
                        Select Sending Window
                      </span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Section 3: Audience */}
            <div className="bg-white p-6 md:p-8 rounded-xl shadow-md">
              <div className="flex flex-col items-start justify-between gap-4 border-b border-gray-200 pb-4 mb-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-xl font-bold text-gray-800 md:text-2xl">
                    Audience
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Select the lead lists for this campaign.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModal("lead")}
                  className="flex-shrink-0 flex items-center justify-center bg-indigo-600 text-white font-bold px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors text-sm"
                >
                  <FaPlus className="mr-2 h-4 w-4" />
                  Add Lead Lists
                </button>
              </div>
              <div className="flow-root">
                {selectedLeads.length > 0 ? (
                  <ul role="list" className="divide-y divide-gray-200">
                    {selectedLeads.map((lead) => (
                      <li
                        key={lead.id}
                        className="flex items-center justify-between py-3"
                      >
                        <p className="text-sm font-medium text-gray-900">
                          {lead.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleLeadSelection(lead)}
                          className="p-1.5 text-gray-400 hover:text-red-600 rounded-full hover:bg-gray-100"
                          title={`Remove ${lead.name}`}
                        >
                          <FaTrash className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-center py-10 px-4 border-2 border-dashed border-gray-200 rounded-lg">
                    <p className="font-semibold text-gray-700">
                      No Audience Selected
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      Click "Add Lead Lists" to select your audience.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end pt-4">
              <button
                type="submit"
                className="bg-indigo-600 text-white font-bold px-8 py-3 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors shadow-lg"
              >
                Create Campaign
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default AddNewCampaign;
