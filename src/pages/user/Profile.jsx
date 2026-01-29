/**
 * User Profile Page
 * View and edit user profile settings
 */
import React, { useState, useEffect } from 'react';
import {
    FaUser, FaEnvelope, FaPhone, FaCar, FaSave,
    FaCamera, FaLock, FaCheckCircle
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import { doc, updateDoc, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './Profile.css';

const Profile = () => {
    const { currentUser, userProfile } = useAuth();
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('profile');
    const [formData, setFormData] = useState({
        displayName: '',
        phoneNumber: '',
        address: '',
        vehicles: []
    });
    const [vehicleInput, setVehicleInput] = useState({
        number: '',
        model: '',
        year: ''
    });

    useEffect(() => {
        if (userProfile) {
            setFormData({
                displayName: userProfile.displayName || '',
                phoneNumber: userProfile.phoneNumber || '',
                address: userProfile.address || '',
                vehicles: userProfile.vehicles || []
            });
        }
    }, [userProfile]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleVehicleChange = (e) => {
        const { name, value } = e.target;
        setVehicleInput(prev => ({ ...prev, [name]: value }));
    };

    const addVehicle = () => {
        if (!vehicleInput.number || !vehicleInput.model) {
            toast.error('Please enter vehicle number and model');
            return;
        }

        setFormData(prev => ({
            ...prev,
            vehicles: [...prev.vehicles, { ...vehicleInput, id: Date.now() }]
        }));
        setVehicleInput({ number: '', model: '', year: '' });
        toast.success('Vehicle added!');
    };

    const removeVehicle = (id) => {
        setFormData(prev => ({
            ...prev,
            vehicles: prev.vehicles.filter(v => v.id !== id)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const userRef = doc(db, 'users', currentUser.uid);
            await updateDoc(userRef, {
                displayName: formData.displayName,
                phoneNumber: formData.phoneNumber,
                address: formData.address,
                vehicles: formData.vehicles,
                updatedAt: new Date()
            });
            toast.success('Profile updated successfully!');
        } catch (error) {
            console.error('Error updating profile:', error);
            toast.error('Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const getUserInitials = () => {
        if (formData.displayName) {
            const names = formData.displayName.split(' ');
            return names.length > 1
                ? `${names[0][0]}${names[1][0]}`.toUpperCase()
                : names[0][0].toUpperCase();
        }
        return currentUser?.email?.[0].toUpperCase() || 'U';
    };

    return (
        <div className="profile-page">
            <ToastContainer position="top-right" />

            <section className="page-header">
                <div className="container">
                    <h1>Profile Settings</h1>
                    <p>Manage your account information</p>
                </div>
            </section>

            <section className="section">
                <div className="container">
                    <div className="profile-layout">
                        {/* Profile Sidebar */}
                        <div className="profile-sidebar">
                            <div className="profile-card">
                                <div className="profile-avatar">
                                    {currentUser?.photoURL ? (
                                        <img src={currentUser.photoURL} alt="Profile" />
                                    ) : (
                                        <span>{getUserInitials()}</span>
                                    )}
                                </div>
                                <h3>{formData.displayName || 'User'}</h3>
                                <p>{currentUser?.email}</p>

                                <div className="profile-stats">
                                    <div className="stat">
                                        <strong>{formData.vehicles?.length || 0}</strong>
                                        <span>Vehicles</span>
                                    </div>
                                </div>
                            </div>

                            <nav className="profile-nav">
                                <button
                                    className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('profile')}
                                >
                                    <FaUser /> Profile Info
                                </button>
                                <button
                                    className={`nav-item ${activeTab === 'vehicles' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('vehicles')}
                                >
                                    <FaCar /> My Vehicles
                                </button>
                                <button
                                    className={`nav-item ${activeTab === 'security' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('security')}
                                >
                                    <FaLock /> Security
                                </button>
                            </nav>
                        </div>

                        {/* Profile Content */}
                        <div className="profile-content">
                            {activeTab === 'profile' && (
                                <div className="content-card">
                                    <h2>Profile Information</h2>
                                    <form onSubmit={handleSubmit}>
                                        <div className="form-group">
                                            <label className="form-label">
                                                <FaUser /> Full Name
                                            </label>
                                            <input
                                                type="text"
                                                name="displayName"
                                                value={formData.displayName}
                                                onChange={handleChange}
                                                className="form-control"
                                                placeholder="Enter your full name"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">
                                                <FaEnvelope /> Email Address
                                            </label>
                                            <input
                                                type="email"
                                                value={currentUser?.email || ''}
                                                className="form-control"
                                                disabled
                                            />
                                            <small className="text-muted">Email cannot be changed</small>
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">
                                                <FaPhone /> Phone Number
                                            </label>
                                            <input
                                                type="tel"
                                                name="phoneNumber"
                                                value={formData.phoneNumber}
                                                onChange={handleChange}
                                                className="form-control"
                                                placeholder="Enter your phone number"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">Address</label>
                                            <textarea
                                                name="address"
                                                value={formData.address}
                                                onChange={handleChange}
                                                className="form-control"
                                                rows="3"
                                                placeholder="Enter your address"
                                            ></textarea>
                                        </div>

                                        <button
                                            type="submit"
                                            className="btn btn-primary btn-lg"
                                            disabled={loading}
                                        >
                                            {loading ? 'Saving...' : <><FaSave /> Save Changes</>}
                                        </button>
                                    </form>
                                </div>
                            )}

                            {activeTab === 'vehicles' && (
                                <div className="content-card">
                                    <h2>My Vehicles</h2>
                                    <p className="text-muted">Save your vehicles for quick booking</p>

                                    {/* Add Vehicle Form */}
                                    <div className="add-vehicle-form">
                                        <h4>Add New Vehicle</h4>
                                        <div className="form-row">
                                            <div className="form-group">
                                                <input
                                                    type="text"
                                                    name="number"
                                                    value={vehicleInput.number}
                                                    onChange={handleVehicleChange}
                                                    className="form-control"
                                                    placeholder="Vehicle Number (e.g., TN 59 AB 1234)"
                                                />
                                            </div>
                                            <div className="form-group">
                                                <input
                                                    type="text"
                                                    name="model"
                                                    value={vehicleInput.model}
                                                    onChange={handleVehicleChange}
                                                    className="form-control"
                                                    placeholder="Model (e.g., Swift Dzire)"
                                                />
                                            </div>
                                            <div className="form-group">
                                                <input
                                                    type="text"
                                                    name="year"
                                                    value={vehicleInput.year}
                                                    onChange={handleVehicleChange}
                                                    className="form-control"
                                                    placeholder="Year"
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                className="btn btn-primary"
                                                onClick={addVehicle}
                                            >
                                                Add
                                            </button>
                                        </div>
                                    </div>

                                    {/* Vehicles List */}
                                    <div className="vehicles-list">
                                        {formData.vehicles?.length > 0 ? (
                                            formData.vehicles.map((vehicle) => (
                                                <div key={vehicle.id} className="vehicle-item">
                                                    <div className="vehicle-icon">
                                                        <FaCar />
                                                    </div>
                                                    <div className="vehicle-info">
                                                        <strong>{vehicle.number}</strong>
                                                        <span>{vehicle.model} {vehicle.year && `(${vehicle.year})`}</span>
                                                    </div>
                                                    <button
                                                        className="btn btn-sm btn-danger"
                                                        onClick={() => removeVehicle(vehicle.id)}
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="empty-vehicles">
                                                <FaCar />
                                                <p>No vehicles added yet</p>
                                            </div>
                                        )}
                                    </div>

                                    {formData.vehicles?.length > 0 && (
                                        <button
                                            className="btn btn-primary btn-lg mt-3"
                                            onClick={handleSubmit}
                                            disabled={loading}
                                        >
                                            {loading ? 'Saving...' : <><FaSave /> Save Vehicles</>}
                                        </button>
                                    )}
                                </div>
                            )}

                            {activeTab === 'security' && (
                                <div className="content-card">
                                    <h2>Security Settings</h2>

                                    <div className="security-item">
                                        <div className="security-info">
                                            <h4><FaLock /> Password</h4>
                                            <p>Change your account password</p>
                                        </div>
                                        <button className="btn btn-secondary">
                                            Change Password
                                        </button>
                                    </div>

                                    <div className="security-item">
                                        <div className="security-info">
                                            <h4><FaCheckCircle /> Account Verification</h4>
                                            <p>Your email is verified</p>
                                        </div>
                                        <span className="badge badge-success">Verified</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Profile;
