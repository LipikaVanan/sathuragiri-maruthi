/**
 * Services Management Page
 * Add, edit, delete services
 */
import React, { useState, useEffect } from 'react';
import {
    FaPlus, FaEdit, FaTrash, FaSearch, FaWrench,
    FaCheck, FaTimes
} from 'react-icons/fa';
import {
    getServices, addService, updateService, deleteService
} from '../../services/firestoreService';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './AdminPages.css';

const ServicesManagement = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingService, setEditingService] = useState(null);
    const [formData, setFormData] = useState({
        serviceName: '',
        description: '',
        price: '',
        duration: '',
        category: 'maintenance',
        active: true
    });

    const categories = [
        { value: 'maintenance', label: 'Maintenance' },
        { value: 'engine', label: 'Engine' },
        { value: 'ac', label: 'AC Service' },
        { value: 'electrical', label: 'Electrical' },
        { value: 'body', label: 'Body Work' },
        { value: 'accessories', label: 'Accessories' },
        { value: 'inspection', label: 'Inspection' }
    ];

    useEffect(() => {
        fetchServices();
    }, []);

    const fetchServices = async () => {
        try {
            const data = await getServices();
            setServices(data);
        } catch (error) {
            console.error('Error fetching services:', error);
            toast.error('Failed to load services');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const openAddModal = () => {
        setEditingService(null);
        setFormData({
            serviceName: '',
            description: '',
            price: '',
            duration: '',
            category: 'maintenance',
            active: true
        });
        setShowModal(true);
    };

    const openEditModal = (service) => {
        setEditingService(service);
        setFormData({
            serviceName: service.serviceName,
            description: service.description,
            price: service.price,
            duration: service.duration,
            category: service.category || 'maintenance',
            active: service.active !== false
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.serviceName || !formData.price || !formData.duration) {
            toast.error('Please fill all required fields');
            return;
        }

        try {
            const serviceData = {
                ...formData,
                price: parseFloat(formData.price),
                duration: parseInt(formData.duration)
            };

            if (editingService) {
                await updateService(editingService.id, serviceData);
                toast.success('Service updated successfully');
            } else {
                await addService(serviceData);
                toast.success('Service added successfully');
            }

            setShowModal(false);
            fetchServices();
        } catch (error) {
            console.error('Error saving service:', error);
            toast.error('Failed to save service');
        }
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
            try {
                await deleteService(id);
                toast.success('Service deleted successfully');
                fetchServices();
            } catch (error) {
                console.error('Error deleting service:', error);
                toast.error('Failed to delete service');
            }
        }
    };

    const filteredServices = services.filter(service =>
        service.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        service.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="admin-page">
            <ToastContainer position="top-right" />

            <div className="admin-header">
                <div>
                    <h1 className="admin-title">Services Management</h1>
                    <p className="admin-subtitle">Manage your service offerings</p>
                </div>
                <button className="btn btn-primary" onClick={openAddModal}>
                    <FaPlus /> Add Service
                </button>
            </div>

            {/* Search */}
            <div className="search-bar">
                <FaSearch />
                <input
                    type="text"
                    placeholder="Search services..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="form-control"
                />
            </div>

            {/* Services Table */}
            {loading ? (
                <div className="text-center">
                    <div className="spinner" style={{ margin: '50px auto' }}></div>
                </div>
            ) : (
                <div className="card">
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Service Name</th>
                                    <th>Description</th>
                                    <th>Category</th>
                                    <th>Duration</th>
                                    <th>Price</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredServices.length > 0 ? (
                                    filteredServices.map((service) => (
                                        <tr key={service.id}>
                                            <td><strong>{service.serviceName}</strong></td>
                                            <td className="desc-cell">{service.description}</td>
                                            <td>
                                                <span className="category-badge">
                                                    {categories.find(c => c.value === service.category)?.label || service.category}
                                                </span>
                                            </td>
                                            <td>{service.duration} mins</td>
                                            <td className="price-cell">₹{service.price?.toLocaleString()}</td>
                                            <td>
                                                <span className={`badge ${service.active !== false ? 'badge-active' : 'badge-inactive'}`}>
                                                    {service.active !== false ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="action-btns">
                                                    <button
                                                        className="btn btn-sm btn-secondary"
                                                        onClick={() => openEditModal(service)}
                                                        title="Edit"
                                                    >
                                                        <FaEdit />
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-danger"
                                                        onClick={() => handleDelete(service.id, service.serviceName)}
                                                        title="Delete"
                                                    >
                                                        <FaTrash />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="text-center">
                                            <div className="empty-table">
                                                <FaWrench />
                                                <p>No services found</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">
                                {editingService ? 'Edit Service' : 'Add New Service'}
                            </h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <FaTimes />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Service Name *</label>
                                    <input
                                        type="text"
                                        name="serviceName"
                                        value={formData.serviceName}
                                        onChange={handleChange}
                                        className="form-control"
                                        placeholder="Enter service name"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Description</label>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        className="form-control"
                                        rows="3"
                                        placeholder="Enter service description"
                                    ></textarea>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Price (₹) *</label>
                                        <input
                                            type="number"
                                            name="price"
                                            value={formData.price}
                                            onChange={handleChange}
                                            className="form-control"
                                            placeholder="Enter price"
                                            min="0"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Duration (mins) *</label>
                                        <input
                                            type="number"
                                            name="duration"
                                            value={formData.duration}
                                            onChange={handleChange}
                                            className="form-control"
                                            placeholder="Enter duration"
                                            min="0"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Category</label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        className="form-select"
                                    >
                                        {categories.map(cat => (
                                            <option key={cat.value} value={cat.value}>{cat.label}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-check">
                                    <input
                                        type="checkbox"
                                        name="active"
                                        checked={formData.active}
                                        onChange={handleChange}
                                        className="form-check-input"
                                        id="serviceActive"
                                    />
                                    <label className="form-check-label" htmlFor="serviceActive">
                                        Active (visible to customers)
                                    </label>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    <FaCheck /> {editingService ? 'Update Service' : 'Add Service'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ServicesManagement;
