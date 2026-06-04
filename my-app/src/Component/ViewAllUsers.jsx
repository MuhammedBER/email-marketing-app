import React, { useState, useMemo, useEffect } from "react";
import {
  FaTrash,
  FaSearch,
  FaSort,
  FaSortUp,
  FaSortDown,
  FaCheckCircle,
  FaExclamationCircle,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";
import axiosClient from "../axios-client";

const ViewAllUsers = () => {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({
    key: "first_name",
    direction: "ascending",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "success",
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const itemsPerPage = 10;

  const fetchUsers = (page = 1, search = "", isInitialLoad = false) => {
    if (isInitialLoad) setIsLoading(true);
    else setIsSearching(true);
    const params = new URLSearchParams({
      page: page.toString(),
      per_page: itemsPerPage.toString(),
    });
    if (search) params.append("search", search);

    axiosClient
      .get(`/users?${params.toString()}`)
      .then((response) => {
        const data = response.data;
        if (data && data.data && Array.isArray(data.data)) {
          setUsers(data.data);
          setCurrentPage(data.current_page || 1);
          setTotalPages(data.last_page || 1);
          setTotalUsers(data.total || data.data.length);
        } else if (Array.isArray(data)) {
          setUsers(data);
          setCurrentPage(1);
          setTotalPages(1);
          setTotalUsers(data.length);
        } else {
          setUsers([]);
          setCurrentPage(1);
          setTotalPages(1);
          setTotalUsers(0);
        }
      })
      .catch((error) => {
        console.error("Error fetching users:", error);
        setUsers([]);
        setNotification({
          show: true,
          message: "Failed to load users. Please try again.",
          type: "error",
        });
      })
      .finally(() => {
        setIsLoading(false);
        setIsSearching(false);
      });
  };

  useEffect(() => {
    fetchUsers(1, "", true);
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchUsers(1, searchTerm, false);
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  useEffect(() => {
    if (notification.show) {
      const timer = setTimeout(
        () => setNotification({ show: false, message: "", type: "success" }),
        3000
      );
      return () => clearTimeout(timer);
    }
  }, [notification]);

  const sortedUsers = useMemo(() => {
    if (!Array.isArray(users)) return [];
    let sortableUsers = [...users];
    if (sortConfig.key !== null) {
      sortableUsers.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key])
          return sortConfig.direction === "ascending" ? -1 : 1;
        if (a[sortConfig.key] > b[sortConfig.key])
          return sortConfig.direction === "ascending" ? 1 : -1;
        return 0;
      });
    }
    return sortableUsers;
  }, [users, sortConfig]);

  const requestSort = (key) => {
    let direction = "ascending";
    if (sortConfig.key === key && sortConfig.direction === "ascending") {
      direction = "descending";
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (name) => {
    if (sortConfig.key !== name) return <FaSort className="text-gray-400" />;
    return sortConfig.direction === "ascending" ? (
      <FaSortUp className="text-indigo-600" />
    ) : (
      <FaSortDown className="text-indigo-600" />
    );
  };

  const handleDeleteUser = (userToDelete) => {
    axiosClient
      .delete(`/users/${userToDelete.id}`)
      .then((response) => {
        setNotification({
          show: true,
          message: `User "${userToDelete.first_name}" deleted successfully.`,
          type: "success",
        });
        fetchUsers(currentPage, searchTerm, false);
      })
      .catch((err) => {
        setNotification({
          show: true,
          message: err.response?.data?.message || "Failed to delete user.",
          type: "error",
        });
      });
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      fetchUsers(newPage, searchTerm, false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-10 bg-white rounded-lg shadow-md">
        <div className="loader ease-linear rounded-full border-4 border-t-4 border-gray-200 h-12 w-12 mr-3"></div>
        <p className="text-lg font-semibold text-gray-600">Loading Users...</p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 bg-white rounded-lg shadow-md">
      {notification.show && (
        <div
          className={`mb-4 p-4 rounded-lg flex items-center ${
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

      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">All Users</h2>
          <p className="text-sm text-gray-600 mt-1">
            Showing{" "}
            {users.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to{" "}
            {Math.min(currentPage * itemsPerPage, totalUsers)} of {totalUsers}{" "}
            users
          </p>
        </div>
        <div className="relative w-full md:w-auto">
          <FaSearch className="absolute top-1/2 left-3 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full md:w-64 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {isSearching && (
            <div className="absolute top-1/2 right-3 -translate-y-1/2">
              <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
        </div>
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {["first_name", "last_name", "id", "email"].map((key) => (
                <th
                  key={key}
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                  onClick={() => requestSort(key)}
                >
                  <div className="flex items-center gap-2">
                    {key.replace("_", " ")} {getSortIcon(key)}
                  </div>
                </th>
              ))}
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedUsers.length > 0 ? (
              sortedUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {user.first_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.last_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleDeleteUser(user)}
                      className="text-red-600 hover:text-red-900 transition-colors duration-200 flex items-center gap-1"
                      aria-label={`Delete user ${user.first_name}`}
                    >
                      <FaTrash /> Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="5"
                  className="px-6 py-12 text-center text-gray-500"
                >
                  <h3 className="text-lg font-semibold">No Matching Users</h3>
                  <p className="text-sm">
                    Your search for "{searchTerm}" did not return any results.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="grid grid-cols-1 gap-4 md:hidden">
        {sortedUsers.length > 0 ? (
          sortedUsers.map((user) => (
            <div key={user.id} className="bg-white p-4 rounded-lg shadow">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <p className="text-sm font-bold text-gray-800">
                    {user.first_name} {user.last_name}
                  </p>
                  <p className="text-xs text-gray-500">
                    <strong>ID:</strong> {user.id}
                  </p>
                  <p className="text-xs text-gray-500">
                    <strong>Email:</strong> {user.email}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteUser(user)}
                  className="text-red-500 hover:text-red-700 p-2"
                  aria-label={`Delete user ${user.first_name}`}
                >
                  <FaTrash />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="px-6 py-12 text-center text-gray-500">
            <h3 className="text-lg font-semibold">No Matching Users</h3>
            <p className="text-sm">
              Your search for "{searchTerm}" did not return any results.
            </p>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-1">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <FaChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2 text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <FaChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="text-sm text-gray-600">Total Users: {totalUsers}</div>
        </div>
      )}
    </div>
  );
};

export default ViewAllUsers;
