import React, { useState } from "react";
import {
  FaUser,
  FaBullhorn,
  FaFileAlt,
  FaUsers,
  FaCog,
  FaSignOutAlt,
  FaTimes,
  FaChevronDown,
  FaChevronUp,
} from "react-icons/fa";
import axiosClient from "../../axios-client";
import { useStateContext } from "../../Context/AuthContext";

const UserSidebar = ({ activeView, setView, isOpen, setIsOpen }) => {
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [isCampaignsOpen, setIsCampaignsOpen] = useState(false);

  const { setUser, setToken } = useStateContext();

  const handleTemplatesClick = () => {
    setIsTemplatesOpen(!isTemplatesOpen);
  };

  const handleCampaignsClick = () => {
    setIsCampaignsOpen(!isCampaignsOpen);
  };

  const handleLogout = () => {
    axiosClient.post("/logout").then(() => {
      setUser(null);
      setToken("");
    });
  };

  const campaignItems = [
    { id: "all", label: "All Campaigns" },
    { id: "add", label: "Add New Campaign" },
  ];

  const templateItems = [
    { id: "all", label: "All Templates" },
    { id: "add", label: "Add New Template" },
  ];

  return (
    <aside
      className={`bg-gray-800 text-white w-64 h-screen p-4 flex flex-col fixed inset-y-0 left-0 transform ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      } md:translate-x-0 transition-transform duration-300 ease-in-out z-30`}
    >
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">User Panel</h1>
        <button
          onClick={() => setIsOpen(false)}
          className="md:hidden p-1 rounded-full hover:bg-gray-700"
        >
          <FaTimes className="h-6 w-6" />
        </button>
      </div>
      <nav className="flex-1">
        <ul>
          {/* Profile */}
          <li className="mb-2">
            <button
              onClick={() => setView("profile")}
              className={`w-full flex items-center p-3 rounded-lg transition-colors duration-200 ${
                activeView === "profile"
                  ? "bg-indigo-600 text-white"
                  : "text-gray-300 hover:bg-gray-700 hover:text-white"
              }`}
            >
              <FaUser className="mr-3 text-lg" />
              Profile
            </button>
          </li>

          {/* Campaigns Dropdown */}
          <li className="mb-2">
            <div
              onClick={handleCampaignsClick}
              className={`flex items-center justify-between p-3 rounded-lg transition-colors cursor-pointer ${
                activeView.startsWith("campaigns-")
                  ? "bg-indigo-600 text-white shadow-lg"
                  : "text-gray-300 hover:bg-gray-700 hover:text-white"
              }`}
            >
              <div className="flex items-center">
                <FaBullhorn className="w-6 h-6 mr-3" />
                <span className="font-semibold">Campaigns</span>
              </div>
              {isCampaignsOpen ? <FaChevronUp /> : <FaChevronDown />}
            </div>
            {isCampaignsOpen && (
              <ul className="pl-8 mt-2 space-y-2">
                {campaignItems.map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={() => setView(`campaigns-${item.id}`)}
                      className={`flex items-center p-2 rounded-lg transition-colors text-sm ${
                        activeView === `campaigns-${item.id}`
                          ? "text-white font-bold"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </li>

          {/* Leads */}
          <li className="mb-2">
            <button
              onClick={() => setView("leads")}
              className={`w-full flex items-center p-3 rounded-lg transition-colors duration-200 ${
                activeView === "leads"
                  ? "bg-indigo-600 text-white"
                  : "text-gray-300 hover:bg-gray-700 hover:text-white"
              }`}
            >
              <FaUsers className="mr-3 text-lg" />
              Leads
            </button>
          </li>

          {/* Templates Dropdown */}
          <li className="mb-2">
            <div
              onClick={handleTemplatesClick}
              className={`flex items-center justify-between p-3 rounded-lg transition-colors cursor-pointer ${
                activeView.startsWith("templates-")
                  ? "bg-indigo-600 text-white shadow-lg"
                  : "text-gray-300 hover:bg-gray-700 hover:text-white"
              }`}
            >
              <div className="flex items-center">
                <FaFileAlt className="w-6 h-6 mr-3" />
                <span className="font-semibold">Templates</span>
              </div>
              {isTemplatesOpen ? <FaChevronUp /> : <FaChevronDown />}
            </div>
            {isTemplatesOpen && (
              <ul className="pl-8 mt-2 space-y-2">
                {templateItems.map((item) => (
                  <li key={item.id}>
                    <button
                      onClick={() => setView(`templates-${item.id}`)}
                      className={`flex items-center p-2 rounded-lg transition-colors text-sm ${
                        activeView === `templates-${item.id}`
                          ? "text-white font-bold"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </li>

          {/* Settings */}
          <li className="mb-2">
            <button
              onClick={() => setView("settings")}
              className={`w-full flex items-center p-3 rounded-lg transition-colors duration-200 ${
                activeView === "settings"
                  ? "bg-indigo-600 text-white"
                  : "text-gray-300 hover:bg-gray-700 hover:text-white"
              }`}
            >
              <FaCog className="mr-3 text-lg" />
              Settings
            </button>
          </li>
        </ul>
      </nav>
      <div className="mt-auto">
        <button
          onClick={handleLogout}
          className="w-full flex items-center p-3 rounded-lg transition-colors duration-200 text-gray-300 hover:bg-red-600 hover:text-white"
        >
          <FaSignOutAlt className="mr-3" /> Log Out
        </button>
      </div>
    </aside>
  );
};

export default UserSidebar;
