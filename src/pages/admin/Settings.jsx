/**
 * Admin Settings Page
 */
import React, { useState } from 'react';
import { FaCog, FaUser, FaLock, FaBell, FaDatabase, FaSave } from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './AdminPages.css';

const Settings = () => {
    const { currentUser } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');

    const tabs = [
        { id: 'profile', label: 'Profile', icon: <FaUser /> },
        { id: 'security', label: 'Security', icon: <FaLock /> },
        { id: 'notifications', label: 'Notifications', icon: <FaBell /> },
        { id: 'system', label: 'System', icon: <FaDatabase /> }
    ];

    const handleSave = () => {
        toast.success('Settings saved successfully!');
    };

    return (
        <div className="admin-page">
            <ToastContainer position="top-right" />

            <div className="admin-header">
                <div>
                    <h1 className="admin-title">Settings</h1>
                    <p className="admin-subtitle">Manage your account and system settings</p>
                </div>
            </div>

            <div className="settings-container">
                {/* Tabs */}
                <div className="settings-tabs">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            className={`settings-tab ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.icon} {tab.label}
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="settings-content">
                    {activeTab === 'profile' && (
                        <div className="card">
                            <h3>Profile Settings</h3>
                            <div className="form-group">
                                <label className="form-label">Email Address</label>
                                <input
                                    type="email"
                                    className="form-control"
                                    value={currentUser?.email || ''}
                                    disabled
                                />
                                <small className="text-muted">Email cannot be changed</small>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Display Name</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter display name"
                                    defaultValue="Admin"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Phone Number</label>
                                <input
                                    type="tel"
                                    className="form-control"
                                    placeholder="Enter phone number"
                                />
                            </div>
                            <button className="btn btn-primary" onClick={handleSave}>
                                <FaSave /> Save Changes
                            </button>
                        </div>
                    )}

                    {activeTab === 'security' && (
                        <div className="card">
                            <h3>Security Settings</h3>
                            <div className="form-group">
                                <label className="form-label">Current Password</label>
                                <input
                                    type="password"
                                    className="form-control"
                                    placeholder="Enter current password"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">New Password</label>
                                <input
                                    type="password"
                                    className="form-control"
                                    placeholder="Enter new password"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Confirm New Password</label>
                                <input
                                    type="password"
                                    className="form-control"
                                    placeholder="Confirm new password"
                                />
                            </div>
                            <button className="btn btn-primary" onClick={handleSave}>
                                <FaSave /> Update Password
                            </button>
                        </div>
                    )}

                    {activeTab === 'notifications' && (
                        <div className="card">
                            <h3>Notification Settings</h3>
                            <div className="form-check">
                                <input type="checkbox" className="form-check-input" id="emailNotif" defaultChecked />
                                <label className="form-check-label" htmlFor="emailNotif">
                                    Email notifications for new bookings
                                </label>
                            </div>
                            <div className="form-check">
                                <input type="checkbox" className="form-check-input" id="stockNotif" defaultChecked />
                                <label className="form-check-label" htmlFor="stockNotif">
                                    Low stock alerts
                                </label>
                            </div>
                            <div className="form-check">
                                <input type="checkbox" className="form-check-input" id="paymentNotif" defaultChecked />
                                <label className="form-check-label" htmlFor="paymentNotif">
                                    Payment confirmation notifications
                                </label>
                            </div>
                            <button className="btn btn-primary mt-3" onClick={handleSave}>
                                <FaSave /> Save Preferences
                            </button>
                        </div>
                    )}

                    {activeTab === 'system' && (
                        <div className="card">
                            <h3>System Information</h3>
                            <div className="system-info">
                                <p><strong>Company:</strong> Sathuragiri Motor Works</p>
                                <p><strong>Version:</strong> 1.0.0</p>
                                <p><strong>Database:</strong> Firebase Firestore</p>
                                <p><strong>Last Updated:</strong> {new Date().toLocaleDateString('en-IN')}</p>
                            </div>
                            <hr />
                            <h4>GST Settings</h4>
                            <div className="form-group">
                                <label className="form-label">GST Rate (%)</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    defaultValue="18"
                                    style={{ maxWidth: '150px' }}
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">GST Number</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter GST number"
                                    style={{ maxWidth: '300px' }}
                                />
                            </div>
                            <button className="btn btn-primary" onClick={handleSave}>
                                <FaSave /> Save Settings
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Settings;
