import React, { useState } from "react";
import {
  FaUser,
  FaUsers,
  FaCog,
  FaChevronDown,
  FaList,
  FaUserPlus,
  FaTimes,
} from "react-icons/fa";

const Sidebar = ({ activeView, setView, isOpen, setIsOpen }) => {
  const [openMenu, setOpenMenu] = useState("users");

  const navItems = [
    { id: "profile", label: "Admin Profile", icon: <FaUser /> },
    {
      id: "users",
      label: "Users Management",
      icon: <FaUsers />,
      children: [
        { id: "view-users", label: "View All Users", icon: <FaList /> },
        { id: "add-user", label: "Add New User", icon: <FaUserPlus /> },
      ],
    },
  ];

  const handleMenuClick = (id) => {
    setOpenMenu(openMenu === id ? null : id);
  };

  const handleViewChange = (viewId) => {
    setView(viewId);
    if (window.innerWidth < 1024) {
      setIsOpen(false);
    }
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden transition-opacity ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsOpen(false)}
      ></div>
      <aside
        className={`bg-gray-800 text-white w-64 min-h-screen p-4 flex flex-col fixed lg:relative inset-y-0 left-0 z-30 transform ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 transition-transform duration-300 ease-in-out`}
      >
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <FaCog className="text-3xl text-indigo-400" />
            <h1 className="text-2xl font-bold ml-3">Admin Panel</h1>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="lg:hidden text-gray-400 hover:text-white"
            aria-label="Close sidebar"
          >
            <FaTimes className="h-6 w-6" />
          </button>
        </div>
        <nav>
          <ul>
            {navItems.map((item) => (
              <li key={item.id} className="mb-1">
                {!item.children && (
                  <button
                    onClick={() => handleViewChange(item.id)}
                    className={`w-full flex items-center p-3 rounded-lg transition-colors duration-200 ${
                      activeView === item.id
                        ? "bg-indigo-600 text-white"
                        : "text-gray-300 hover:bg-gray-700 hover:text-white"
                    }`}
                  >
                    <span className="mr-3 text-lg">{item.icon}</span>
                    {item.label}
                  </button>
                )}
                {item.children && (
                  <>
                    <button
                      onClick={() => handleMenuClick(item.id)}
                      className="w-full flex justify-between items-center p-3 rounded-lg transition-colors duration-200 text-gray-300 hover:bg-gray-700 hover:text-white"
                    >
                      <div className="flex items-center">
                        <span className="mr-3 text-lg">{item.icon}</span>
                        {item.label}
                      </div>
                      <FaChevronDown
                        className={`transition-transform duration-300 ${
                          openMenu === item.id ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {openMenu === item.id && (
                      <ul className="pl-8 mt-2 space-y-1">
                        {item.children.map((child) => (
                          <li key={child.id}>
                            <button
                              onClick={() => handleViewChange(child.id)}
                              className={`w-full text-left flex items-center p-2 rounded-md transition-colors duration-200 text-sm ${
                                activeView === child.id
                                  ? "bg-indigo-700 text-white"
                                  : "text-gray-400 hover:bg-gray-600 hover:text-white"
                              }`}
                            >
                              <span className="mr-3">{child.icon}</span>
                              {child.label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto">
          <p className="text-xs text-gray-500 text-center">
            © 2025 Your Project
          </p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
