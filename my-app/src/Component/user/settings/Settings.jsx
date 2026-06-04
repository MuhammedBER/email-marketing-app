import React, { useState } from 'react';
import SenderSettings from './SenderSettings';
import SendingWindow from './SendingWindow';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('sender');

  return (
    <div className="bg-gray-100 min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 tracking-tight">Settings</h1>
          <p className="text-lg text-gray-600 mt-2">Manage your sender and sending window configurations.</p>
        </div>

        {/* Tabs */}
        <div className="mb-8 border-b border-gray-300">
          <nav className="-mb-px flex space-x-6" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('sender')}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-semibold text-base transition-colors ${
                activeTab === 'sender'
                  ? 'border-indigo-600 text-indigo-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-400'
              }`}
            >
              Sender Settings
            </button>
            <button
              onClick={() => setActiveTab('window')}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-semibold text-base transition-colors ${
                activeTab === 'window'
                  ? 'border-indigo-600 text-indigo-700'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-400'
              }`}
            >
              Sending Window
            </button>
          </nav>
        </div>

        {/* Content */}
        <div>
          {activeTab === 'sender' && <SenderSettings />}
          {activeTab === 'window' && <SendingWindow />}
        </div>
      </div>
    </div>
  );
};

export default Settings;
