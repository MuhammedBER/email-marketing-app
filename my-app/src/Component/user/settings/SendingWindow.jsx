import React, { useState, useRef, useEffect } from "react";
import {
  FaSearch,
  FaPlus,
  FaTimes,
  FaTrash,
  FaEdit,
  FaInfoCircle,
  FaSpinner,
  FaExclamationCircle,
  FaCheckCircle,
} from "react-icons/fa";
import axiosClient from "../../../axios-client";

const SendingWindow = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSetting, setSelectedSetting] = useState(null);
  const [addSelectedDays, setAddSelectedDays] = useState([]);
  const [updateSelectedDays, setUpdateSelectedDays] = useState([]);
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "success",
  });
  const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // Refs for Add Modal
  const addSettingNameRef = useRef(null);
  const addFromHourRef = useRef(null);
  const addFromMinuteRef = useRef(null);
  const addToHourRef = useRef(null);
  const addToMinuteRef = useRef(null);
  const addDelayRef = useRef(null);

  // Refs for Update Modal
  const updateSettingNameRef = useRef(null);
  const updateFromHourRef = useRef(null);
  const updateFromMinuteRef = useRef(null);
  const updateToHourRef = useRef(null);
  const updateToMinuteRef = useRef(null);
  const updateDelayRef = useRef(null);

  const hours = Array.from({ length: 24 }, (_, i) =>
    i.toString().padStart(2, "0")
  );
  const minutes = Array.from({ length: 60 }, (_, i) =>
    i.toString().padStart(2, "0")
  );

  const fetchSettings = () => {
    setLoading(true);
    axiosClient
      .get("/settings")
      .then((response) => {
        console.log("Backend response:", response.data); // For debugging

        const formattedData = response.data.map((setting) => {
          // Handle the days_settings array safely
          let activeDays = [];
          if (setting.days_settings && Array.isArray(setting.days_settings)) {
            activeDays = setting.days_settings
              .filter((d) => d.statut)
              .map((d) => d.day_name.substring(0, 3));
          }

          return {
            id: setting.id,
            name: setting.name,
            fromTime: setting.timeFrom, // Match backend field name
            toTime: setting.timeTo, // Match backend field name
            delay: setting.delayInSeconds, // Match backend field name
            days: activeDays,
          };
        });

        console.log("Formatted data:", formattedData); // For debugging
        setSettings(formattedData);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching settings:", error);
        console.error("Error response:", error.response?.data);
        setLoading(false);

        // Show error notification
        setNotification({
          show: true,
          message: error.response?.data?.message || "Failed to fetch settings",
          type: "error",
        });
      });
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Effect for handling notifications
  useEffect(() => {
    if (notification.show) {
      const timer = setTimeout(() => {
        setNotification({ show: false, message: "", type: "success" });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Effect to pre-fill update form
  useEffect(() => {
    if (selectedSetting && isUpdateModalOpen) {
      if (updateSettingNameRef.current)
        updateSettingNameRef.current.value = selectedSetting.name || "";
      if (updateDelayRef.current)
        updateDelayRef.current.value = selectedSetting.delay || "";
      setUpdateSelectedDays(selectedSetting.days || []);

      if (selectedSetting.fromTime) {
        const [fromHour, fromMinute] = selectedSetting.fromTime.split(":");
        if (updateFromHourRef.current)
          updateFromHourRef.current.value = fromHour;
        if (updateFromMinuteRef.current)
          updateFromMinuteRef.current.value = fromMinute;
      }

      if (selectedSetting.toTime) {
        const [toHour, toMinute] = selectedSetting.toTime.split(":");
        if (updateToHourRef.current) updateToHourRef.current.value = toHour;
        if (updateToMinuteRef.current)
          updateToMinuteRef.current.value = toMinute;
      }
    }
  }, [selectedSetting, isUpdateModalOpen]);

  const handleAddSetting = () => {
    // Create the full days array (7 days) with proper structure
    const fullDaysArray = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ].map((fullDayName) => {
      const shortDay = fullDayName.substring(0, 3);
      return {
        day_name: fullDayName,
        statut: addSelectedDays.includes(shortDay),
      };
    });

    const payload = {
      name: addSettingNameRef.current.value,
      timeFrom: `${addFromHourRef.current.value}:${addFromMinuteRef.current.value}:00`, // Add seconds
      timeTo: `${addToHourRef.current.value}:${addToMinuteRef.current.value}:00`, // Add seconds
      delayInSeconds: parseInt(addDelayRef.current.value), // Convert to integer
      days: fullDaysArray,
    };

    console.log("Payload being sent:", payload); // For debugging

    axiosClient
      .post("/settings", payload)
      .then((response) => {
        setNotification({
          show: true,
          message: response.data.message,
          type: "success",
        });
        fetchSettings();
        setIsAddModalOpen(false);
        setAddSelectedDays([]);
        // Reset form refs
        if (addSettingNameRef.current) addSettingNameRef.current.value = "";
        if (addDelayRef.current) addDelayRef.current.value = "";
        if (addFromHourRef.current) addFromHourRef.current.value = "00";
        if (addFromMinuteRef.current) addFromMinuteRef.current.value = "00";
        if (addToHourRef.current) addToHourRef.current.value = "00";
        if (addToMinuteRef.current) addToMinuteRef.current.value = "00";
      })
      .catch((err) => {
        const message = err.response?.data?.message || "An error occurred.";
        setNotification({ show: true, message, type: "error" });
        console.log("Error details:", err.response?.data); // For debugging
      });
  };

  const handleUpdateSetting = () => {
    if (!selectedSetting) return;

    // Create the full days array (7 days) with proper structure
    const fullDaysArray = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ].map((fullDayName) => {
      const shortDay = fullDayName.substring(0, 3);
      return {
        day_name: fullDayName,
        statut: updateSelectedDays.includes(shortDay),
      };
    });

    const payload = {
      name: updateSettingNameRef.current.value,
      timeFrom: `${updateFromHourRef.current.value}:${updateFromMinuteRef.current.value}:00`, // Add seconds
      timeTo: `${updateToHourRef.current.value}:${updateToMinuteRef.current.value}:00`, // Add seconds
      delayInSeconds: parseInt(updateDelayRef.current.value), // Convert to integer
      days: fullDaysArray,
    };

    console.log("Update payload being sent:", payload); // For debugging

    axiosClient
      .put(`/settings/${selectedSetting.id}`, payload)
      .then((response) => {
        setNotification({
          show: true,
          message: response.data.message,
          type: "success",
        });
        fetchSettings();
        handleCloseUpdateModal();
      })
      .catch((err) => {
        const message = err.response?.data?.message || "An error occurred.";
        setNotification({ show: true, message, type: "error" });
        console.log("Update error details:", err.response?.data); // For debugging
      });
  };

  const handleOpenUpdateModal = (setting) => {
    setSelectedSetting(setting);
    setIsUpdateModalOpen(true);
  };

  const handleCloseUpdateModal = () => {
    setIsUpdateModalOpen(false);
    setSelectedSetting(null);
    setUpdateSelectedDays([]);
  };

  const handleDeleteSetting = (id) => {
    if (window.confirm("Are you sure you want to delete this setting?")) {
      axiosClient
        .delete(`/settings/${id}`)
        .then((response) => {
          setNotification({
            show: true,
            message: response.data.message,
            type: "success",
          });
          fetchSettings();
        })
        .catch((err) => {
          const message = err.response?.data?.message || "An error occurred.";
          setNotification({ show: true, message, type: "error" });
        });
    }
  };

  const toggleDay = (day, type) => {
    const setDays = type === "add" ? setAddSelectedDays : setUpdateSelectedDays;
    setDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const filteredSettings = settings.filter((setting) =>
    setting.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 md:p-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Sending Windows</h1>
      </div>

      {/* Search and Add Button */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="relative w-full md:w-1/3">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by setting name..."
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
          Add Setting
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

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSettings.map((setting) => (
          <div
            key={setting.id}
            className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col justify-between"
          >
            <div>
              <p className="text-lg font-semibold text-gray-800 truncate">
                {setting.name}
              </p>
              <p className="text-gray-600">
                Days: {setting.days.join(", ") || "None"}
              </p>
              <p className="text-gray-600">
                Time: {setting.fromTime} - {setting.toTime}
              </p>
              <p className="text-gray-600">Delay: {setting.delay}s</p>
            </div>
            <div className="mt-4 flex justify-end items-center space-x-2">
              <button
                onClick={() => handleOpenUpdateModal(setting)}
                className="p-2 rounded-full text-gray-500 hover:bg-gray-200 hover:text-indigo-600 transition-colors"
              >
                <FaEdit />
              </button>
              <button
                onClick={() => handleDeleteSetting(setting.id)}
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
      {!loading && filteredSettings.length === 0 && (
        <div className="text-center py-16 px-6 bg-white rounded-2xl shadow-lg">
          <h2 className="text-2xl font-bold text-gray-800">
            No Settings Found
          </h2>
          <p className="text-gray-600 mt-2">
            {searchTerm
              ? `Your search for "${searchTerm}" did not return any results.`
              : "Get started by adding a new sending window."}
          </p>
        </div>
      )}

      {/* Add Setting Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-40">
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg m-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                Add Sending Window
              </h2>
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
                handleAddSetting();
              }}
            >
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    Setting Name
                  </label>
                  <input
                    type="text"
                    ref={addSettingNameRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    Days
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {daysOfWeek.map((day) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day, "add")}
                        className={`px-4 py-2 rounded-full font-semibold text-sm transition-colors ${
                          addSelectedDays.includes(day)
                            ? "bg-indigo-600 text-white"
                            : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                        }`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-2">
                      From
                    </label>
                    <div className="flex gap-2">
                      <select
                        ref={addFromHourRef}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white"
                        required
                      >
                        {hours.map((hour) => (
                          <option key={`add-from-h-${hour}`} value={hour}>
                            {hour}
                          </option>
                        ))}
                      </select>
                      <select
                        ref={addFromMinuteRef}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white"
                        required
                      >
                        {minutes.map((minute) => (
                          <option key={`add-from-m-${minute}`} value={minute}>
                            {minute}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-2">
                      To
                    </label>
                    <div className="flex gap-2">
                      <select
                        ref={addToHourRef}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white"
                        required
                      >
                        {hours.map((hour) => (
                          <option key={`add-to-h-${hour}`} value={hour}>
                            {hour}
                          </option>
                        ))}
                      </select>
                      <select
                        ref={addToMinuteRef}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white"
                        required
                      >
                        {minutes.map((minute) => (
                          <option key={`add-to-m-${minute}`} value={minute}>
                            {minute}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="flex items-center text-sm font-semibold text-gray-600 mb-2">
                    Delay
                    <span className="group relative ml-2">
                      <FaInfoCircle className="text-gray-400" />
                      <span className="absolute bottom-full mb-2 w-64 p-2 bg-gray-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        Delay between emails to contact (seconds)
                      </span>
                    </span>
                  </label>
                  <input
                    type="number"
                    ref={addDelayRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    required
                    min="0"
                  />
                </div>
              </div>
              <div className="flex justify-end mt-6">
                <button
                  type="submit"
                  className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors shadow-md font-semibold"
                >
                  Add Setting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Setting Modal */}
      {isUpdateModalOpen && selectedSetting && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-40">
          <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg m-4">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                Update Sending Window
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
                handleUpdateSetting();
              }}
            >
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    Setting Name
                  </label>
                  <input
                    type="text"
                    ref={updateSettingNameRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">
                    Days
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {daysOfWeek.map((day) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleDay(day, "update")}
                        className={`px-4 py-2 rounded-full font-semibold text-sm transition-colors ${
                          updateSelectedDays.includes(day)
                            ? "bg-indigo-600 text-white"
                            : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                        }`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-2">
                      From
                    </label>
                    <div className="flex gap-2">
                      <select
                        ref={updateFromHourRef}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white"
                        required
                      >
                        {hours.map((hour) => (
                          <option key={`update-from-h-${hour}`} value={hour}>
                            {hour}
                          </option>
                        ))}
                      </select>
                      <select
                        ref={updateFromMinuteRef}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white"
                        required
                      >
                        {minutes.map((minute) => (
                          <option
                            key={`update-from-m-${minute}`}
                            value={minute}
                          >
                            {minute}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-600 mb-2">
                      To
                    </label>
                    <div className="flex gap-2">
                      <select
                        ref={updateToHourRef}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white"
                        required
                      >
                        {hours.map((hour) => (
                          <option key={`update-to-h-${hour}`} value={hour}>
                            {hour}
                          </option>
                        ))}
                      </select>
                      <select
                        ref={updateToMinuteRef}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white"
                        required
                      >
                        {minutes.map((minute) => (
                          <option key={`update-to-m-${minute}`} value={minute}>
                            {minute}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="flex items-center text-sm font-semibold text-gray-600 mb-2">
                    Delay
                    <span className="group relative ml-2">
                      <FaInfoCircle className="text-gray-400" />
                      <span className="absolute bottom-full mb-2 w-64 p-2 bg-gray-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        Delay between emails to contact (seconds)
                      </span>
                    </span>
                  </label>
                  <input
                    type="number"
                    ref={updateDelayRef}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    required
                    min="0"
                  />
                </div>
              </div>
              <div className="flex justify-end mt-6">
                <button
                  type="submit"
                  className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors shadow-md font-semibold"
                >
                  Update Setting
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SendingWindow;
