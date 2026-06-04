import React, { useState } from "react";
import Sidebar from "../Component/Sidebar";
import AdminProfile from "../Component/AdminProfile";
import ViewAllUsers from "../Component/ViewAllUsers";
import AddNewUser from "../Component/AddNewUser.jsx";
import { FaBars } from "react-icons/fa";

const Admin = () => {
  const [activeView, setActiveView] = useState("profile");
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  const renderView = () => {
    switch (activeView) {
      case "profile":
        return <AdminProfile />;
      case "view-users":
        return <ViewAllUsers />;
      case "add-user":
        return <AddNewUser />;
      default:
        return <AdminProfile />;
    }
  };

  return (
    <div className="relative flex min-h-screen bg-gray-100 font-sans">
      {/* Sidebar Navigation */}
      <Sidebar
        activeView={activeView}
        setView={setActiveView}
        isOpen={isSidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Mobile Header */}
        <header className="lg:hidden bg-white shadow-md p-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800">Admin Panel</h1>
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-gray-600 hover:text-gray-800"
            aria-label="Open sidebar"
          >
            <FaBars className="h-6 w-6" />
          </button>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {renderView()}
        </main>
      </div>
    </div>
  );
};

export default Admin;
