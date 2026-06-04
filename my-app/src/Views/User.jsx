import React, { useState } from "react";
import UserSidebar from "../Component/user/UserSidebar";
import Profile from "../Component/user/Profile";
import AllTemplates from "../Component/user/templates/AllTemplates";
import AddNewTemplate from "../Component/user/templates/AddNewTemplate";
import Leads from "../Component/user/Leads/Leads";
import Settings from "../Component/user/settings/Settings";
import AllCampaigns from "../Component/user/campaigns/AllCampaigns";
import AddNewCampaign from "../Component/user/campaigns/AddNewCampaign";
import { FaBars } from "react-icons/fa";

const User = () => {
  const [activeView, setView] = useState("profile");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [successNotification, setSuccessNotification] = useState("");

  const handleTemplateAdded = (message) => {
    setView("templates-all");
    setSuccessNotification(message);
  };

  const handleCampaignAdded = (message) => {
    setView("campaigns-all");
    setSuccessNotification(message);
  };

  const renderView = () => {
    switch (activeView) {
      case "profile":
        return <Profile />;
      case "templates-all":
        return (
          <AllTemplates
            setView={setView}
            successNotification={successNotification}
            setSuccessNotification={setSuccessNotification}
          />
        );
      case "templates-add":
        return <AddNewTemplate onTemplateAdded={handleTemplateAdded} />;
      case "leads":
        return <Leads />;
      case "settings":
        return <Settings />;
      case "campaigns-all":
        return (
          <AllCampaigns
            onNavigate={setView}
            successNotification={successNotification}
            setSuccessNotification={setSuccessNotification}
          />
        );
      case "campaigns-add":
        return (
          <AddNewCampaign
            onNavigate={setView}
            onCampaignAdded={handleCampaignAdded}
          />
        );
      // Add cases for other views here later
      default:
        return <Profile />;
    }
  };

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <UserSidebar
        activeView={activeView}
        setView={setView}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      <main className="flex-1 flex flex-col md:ml-64">
        <div className="bg-white shadow-md p-4 flex items-center md:hidden">
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="text-gray-600 focus:outline-none"
          >
            <FaBars className="h-6 w-6" />
          </button>
          <h1 className="text-xl font-bold ml-4">User Panel</h1>
        </div>
        <div className="flex-1">{renderView()}</div>
      </main>
    </div>
  );
};

export default User;
