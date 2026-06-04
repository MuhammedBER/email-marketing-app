import React, { useState, useEffect } from 'react';
import axiosClient from '../../../axios-client';
import { FaSearch, FaPlus, FaTrash, FaPencilAlt, FaSpinner, FaExclamationCircle, FaCheckCircle, FaTimes } from 'react-icons/fa';

const AllCampaigns = ({ onNavigate, successNotification, setSuccessNotification }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });
  const [deleteModal, setDeleteModal] = useState({ show: false, campaignId: null });

  // State for Update Modal
  const [updateModal, setUpdateModal] = useState({ show: false, campaign: null });
  const [templates, setTemplates] = useState([]);
  const [leads, setLeads] = useState([]);
  const [emailSettings, setEmailSettings] = useState([]);
  const [campaignDetails, setCampaignDetails] = useState({ name: '', subject: '', content: '', status: 'drafted', id_template: '', leads: [], senders: [] });
  const [modalLoading, setModalLoading] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showLeadsModal, setShowLeadsModal] = useState(false);
  const [showSenderModal, setShowSenderModal] = useState(false);

  const fetchCampaigns = () => {
    setLoading(true);
    axiosClient.get('/campaigns')
      .then(({ data }) => {
        setCampaigns(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
        setNotification({ show: true, message: 'Failed to load campaigns.', type: 'error' });
      });
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  useEffect(() => {
    if (successNotification) {
      setNotification({ show: true, message: successNotification, type: 'success' });
      fetchCampaigns();
      const timer = setTimeout(() => {
        setNotification({ show: false, message: '', type: 'success' });
        setSuccessNotification('');
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [successNotification, setSuccessNotification]);

  const handleDelete = (id) => {
    axiosClient.delete(`/campaigns/${id}`)
      .then(() => {
        setNotification({ show: true, message: 'Campaign deleted successfully!', type: 'success' });
        fetchCampaigns();
        setDeleteModal({ show: false, campaignId: null });
      })
      .catch(err => {
        console.error(err);
        setNotification({ show: true, message: 'Failed to delete campaign.', type: 'error' });
        setDeleteModal({ show: false, campaignId: null });
      });
  };

  const handleModify = (campaign) => {
    setModalLoading(true);
    setUpdateModal({ show: true, campaign: campaign });

    const leadsIds = campaign.leads.map(lead => lead.id);
    const senderIds = campaign.email_settings.map(sender => sender.id);

    setCampaignDetails({
        name: campaign.name,
        subject: campaign.subject,
        content: campaign.content,
        statut: campaign.statut,
        id_template: campaign.id_template,
        leads: leadsIds,
        senders: senderIds
    });

    // Fetch data for modals
    const requests = [
        axiosClient.get('/templates'),
        axiosClient.get('/leads'),
        axiosClient.get('/email-settings')
    ];

    Promise.all(requests)
        .then(([templatesRes, leadsRes, emailSettingsRes]) => {
            setTemplates(templatesRes.data);
            setLeads(leadsRes.data);
            setEmailSettings(emailSettingsRes.data);
            setModalLoading(false);
        })
        .catch(err => {
            console.error("Failed to load data for update modal", err);
            setNotification({ show: true, message: 'Error loading editing data.', type: 'error' });
            setModalLoading(false);
            setUpdateModal({ show: false, campaign: null });
        });
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    const campaignId = updateModal.campaign.id;
    const payload = {
        name: campaignDetails.name,
        subject: campaignDetails.subject,
        content: campaignDetails.content,
        statut: campaignDetails.statut,
        id_template: campaignDetails.id_template,
        leads: campaignDetails.leads,
        senders: campaignDetails.senders
    };

    axiosClient.put(`/campaigns/${campaignId}`, payload)
        .then(() => {
            setUpdateModal({ show: false, campaign: null });
            setNotification({ show: true, message: 'Campaign updated successfully!', type: 'success' });
            fetchCampaigns();
        })
        .catch(err => {
            console.error(err);
            const message = err.response?.data?.message || 'Failed to update campaign.';
            setNotification({ show: true, message, type: 'error' });
        });
  };

  const handleChangeStatus = (id, newStatus) => {
    axiosClient.put(`/campaigns/${id}`, { statut: newStatus })
      .then(() => {
        setNotification({ show: true, message: 'Campaign status updated!', type: 'success' });
        fetchCampaigns();
      })
      .catch(err => {
        console.error(err);
        setNotification({ show: true, message: 'Failed to update status.', type: 'error' });
      });
  };

  const filteredCampaigns = campaigns.filter(campaign =>
    campaign.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (statut) => {
    switch (statut) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'running': return 'bg-blue-100 text-blue-800';
      case 'drafted': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const renderDeleteModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-2xl p-8 m-4 max-w-sm w-full">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Confirm Deletion</h2>
        <p className="text-gray-600 mb-6">Are you sure you want to delete this campaign? This action cannot be undone.</p>
        <div className="flex justify-end gap-4">
          <button onClick={() => setDeleteModal({ show: false, campaignId: null })} className="px-6 py-2 rounded-lg text-gray-700 bg-gray-200 hover:bg-gray-300 transition-colors">Cancel</button>
          <button onClick={() => handleDelete(deleteModal.campaignId)} className="px-6 py-2 rounded-lg text-white bg-red-600 hover:bg-red-700 transition-colors">Delete</button>
        </div>
      </div>
    </div>
  );

  // Reusable function to render selection modals
  const renderSelectionModal = ({ show, title, items, selectedIds, onSelect, onToggle, nameKey, idKey }) => {
    if (!show) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
            <div className="bg-white rounded-lg shadow-2xl p-6 m-4 max-w-lg w-full">
                <h3 className="text-xl font-bold mb-4">{title}</h3>
                <div className="max-h-80 overflow-y-auto pr-2">
                    {items.map(item => (
                        <div key={item[idKey]} className="flex items-center justify-between p-2 rounded-md hover:bg-gray-100">
                            <label htmlFor={`${idKey}-${item[idKey]}`} className="flex-grow cursor-pointer">{item[nameKey]}</label>
                            <input
                                type="checkbox"
                                id={`${idKey}-${item[idKey]}`}
                                checked={selectedIds.includes(item[idKey])}
                                onChange={() => onSelect(item[idKey])}
                                className="form-checkbox h-5 w-5 text-indigo-600 rounded focus:ring-indigo-500"
                            />
                        </div>
                    ))}
                </div>
                <div className="flex justify-end mt-6">
                    <button onClick={onToggle} className="px-6 py-2 rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 transition-colors">Done</button>
                </div>
            </div>
        </div>
    );
  };

  const renderUpdateModal = () => {
    if (!updateModal.show) return null;

    const selectedTemplateName = templates.find(t => t.id === campaignDetails.id_template)?.name || 'Select a template';
    const selectedLeadsCount = campaignDetails.leads.length;
    const selectedSendersCount = campaignDetails.senders.length;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto p-4">
            <div className="bg-white rounded-lg shadow-2xl m-4 max-w-2xl w-full">
                {modalLoading ? (
                    <div className="flex justify-center items-center h-64"><FaSpinner className="animate-spin text-4xl text-indigo-600" /></div>
                ) : (
                    <form onSubmit={handleUpdate} className="p-8">
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">Edit Campaign</h2>
                        
                        {/* Campaign Details */}
                        <div className="mb-6">
                            <label htmlFor="campaignName" className="block text-sm font-medium text-gray-700 mb-1">Campaign Name</label>
                            <input type="text" id="campaignName" value={campaignDetails.name} onChange={e => setCampaignDetails({...campaignDetails, name: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500" required />
                        </div>
                        
                        {/* Configuration */}
                        <div className="mb-6 p-4 border rounded-lg">
                            <h3 className="font-semibold text-gray-700 mb-2">Configuration</h3>
                            <button type="button" onClick={() => setShowTemplateModal(true)} className="w-full text-left p-2 border rounded-md hover:bg-gray-50 mb-2">{selectedTemplateName}</button>
                        </div>

                        {/* Audience & Senders */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <div className="p-4 border rounded-lg">
                                <h3 className="font-semibold text-gray-700 mb-2">Audience</h3>
                                <button type="button" onClick={() => setShowLeadsModal(true)} className="w-full text-left p-2 border rounded-md hover:bg-gray-50">{selectedLeadsCount} lead(s) selected</button>
                            </div>
                            <div className="p-4 border rounded-lg">
                                <h3 className="font-semibold text-gray-700 mb-2">Senders</h3>
                                <button type="button" onClick={() => setShowSenderModal(true)} className="w-full text-left p-2 border rounded-md hover:bg-gray-50">{selectedSendersCount} sender(s) selected</button>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end gap-4">
                            <button type="button" onClick={() => setUpdateModal({ show: false, campaign: null })} className="px-6 py-2 rounded-lg text-gray-700 bg-gray-200 hover:bg-gray-300">Cancel</button>
                            <button type="submit" className="px-6 py-2 rounded-lg text-white bg-indigo-600 hover:bg-indigo-700">Save Changes</button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {deleteModal.show && renderDeleteModal()}
      {renderUpdateModal()}
      {renderSelectionModal({ show: showTemplateModal, title: 'Select a Template', items: templates, selectedIds: [campaignDetails.id_template], onSelect: (id) => setCampaignDetails({...campaignDetails, id_template: id}), onToggle: () => setShowTemplateModal(false), nameKey: 'name', idKey: 'id' })}
      {renderSelectionModal({ show: showLeadsModal, title: 'Select Leads', items: leads, selectedIds: campaignDetails.leads, onSelect: (id) => { const newLeads = campaignDetails.leads.includes(id) ? campaignDetails.leads.filter(lId => lId !== id) : [...campaignDetails.leads, id]; setCampaignDetails({...campaignDetails, leads: newLeads}); }, onToggle: () => setShowLeadsModal(false), nameKey: 'email', idKey: 'id' })}
      {renderSelectionModal({ show: showSenderModal, title: 'Select Senders', items: emailSettings, selectedIds: campaignDetails.senders, onSelect: (id) => { const newSenders = campaignDetails.senders.includes(id) ? campaignDetails.senders.filter(sId => sId !== id) : [...campaignDetails.senders, id]; setCampaignDetails({...campaignDetails, senders: newSenders}); }, onToggle: () => setShowSenderModal(false), nameKey: 'sender_email', idKey: 'id' })}

      <h1 className="text-3xl font-bold text-gray-800 mb-6">All Campaigns</h1>

      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <div className="relative w-full sm:w-auto sm:max-w-xs">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search campaigns..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <button
          onClick={() => onNavigate('campaigns-add')}
          className="flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors shadow-md font-semibold w-full sm:w-auto"
        >
          <FaPlus />
          Add a Campaign
        </button>
      </div>

      {notification.show && (
        <div className={`flex items-center p-4 mb-6 rounded-lg shadow-lg z-10 ${notification.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {notification.type === 'success' ? <FaCheckCircle className="mr-3" /> : <FaExclamationCircle className="mr-3" />}
            <span>{notification.message}</span>
            <button onClick={() => setNotification({ ...notification, show: false })} className="ml-auto p-1.5 rounded-md hover:bg-white/30">
                <FaTimes />
            </button>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <FaSpinner className="animate-spin text-4xl text-indigo-600" />
        </div>
      ) : filteredCampaigns.length > 0 ? (
        <div>
          {/* Table for larger screens */}
          <div className="hidden md:block bg-white rounded-lg shadow-md overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Campaign Name</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Leads</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Senders</th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredCampaigns.map((campaign) => (
                  <tr key={campaign.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{campaign.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <select onChange={(e) => handleChangeStatus(campaign.id, e.target.value)} value={campaign.statut} className={`appearance-none bg-transparent border-none focus:outline-none focus:ring-0 cursor-pointer pr-6 font-semibold text-xs rounded-full px-2 py-1 ${getStatusColor(campaign.statut)}`}>
                          <option value="drafted">Drafted</option>
                          <option value="running">Running</option>
                          <option value="completed">Completed</option>
                        </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{campaign.leads.length}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{campaign.email_settings.length}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-4">
                        <button onClick={() => handleModify(campaign)} className="text-indigo-600 hover:text-indigo-900 p-1"><FaPencilAlt /></button>
                        <button onClick={() => setDeleteModal({ show: true, campaignId: campaign.id })} className="text-red-600 hover:text-red-900 p-1"><FaTrash /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Cards for smaller screens */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {filteredCampaigns.map((campaign) => (
              <div key={campaign.id} className="bg-white rounded-lg shadow-md p-4">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-bold text-gray-800">{campaign.name}</h3>
                  <select onChange={(e) => handleChangeStatus(campaign.id, e.target.value)} value={campaign.status} className={`appearance-none bg-transparent border-none focus:outline-none focus:ring-0 cursor-pointer pr-6 font-semibold text-xs rounded-full px-2 py-1 ${getStatusColor(campaign.status)}`}>
                    <option value="drafted">Drafted</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
                <div className="mt-2 text-sm text-gray-600 grid grid-cols-2 gap-4">
                  <p>Leads: <span className="font-medium">{campaign.leads.length}</span></p>
                  <p>Senders: <span className="font-medium">{campaign.email_settings.length}</span></p>
                </div>
                <div className="flex items-center justify-end gap-4 mt-4 border-t pt-4">
                  <button onClick={() => handleModify(campaign)} className="text-indigo-600 hover:text-indigo-900 p-1"><FaPencilAlt /></button>
                  <button onClick={() => setDeleteModal({ show: true, campaignId: campaign.id })} className="text-red-600 hover:text-red-900 p-1"><FaTrash /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-12 px-6 bg-white rounded-lg shadow-md">
          <h3 className="text-xl font-semibold text-gray-700">No Campaigns Found</h3>
          <p className="text-gray-500 mt-2">Click "Add a Campaign" to create your first one.</p>
        </div>
      )}
    </div>
  );
};

export default AllCampaigns;
