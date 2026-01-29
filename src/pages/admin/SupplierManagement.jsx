/**
 * Supplier Management Page
 * Manage suppliers and track purchases
 */
import React, { useState, useEffect } from 'react';
import {
    FaPlus, FaEdit, FaTrash, FaSearch, FaTruck,
    FaCheck, FaTimes, FaPhone, FaEnvelope, FaMapMarkerAlt
} from 'react-icons/fa';
import {
    getSuppliers, addSupplier, updateSupplier, deleteSupplier,
    getStock
} from '../../services/firestoreService';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './AdminPages.css';

const SupplierManagement = () => {
    const [suppliers, setSuppliers] = useState([]);
    const [stock, setStock] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState(null);
    const [formData, setFormData] = useState({
        supplierName: '',
        contactNumber: '',
        email: '',
        address: '',
        suppliedParts: '',
        notes: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [supplierData, stockData] = await Promise.all([
                getSuppliers(),
                getStock()
            ]);
            setSuppliers(supplierData);
            setStock(stockData);
        } catch (error) {
            console.error('Error fetching data:', error);
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const openAddModal = () => {
        setEditingSupplier(null);
        setFormData({
            supplierName: '',
            contactNumber: '',
            email: '',
            address: '',
            suppliedParts: '',
            notes: ''
        });
        setShowModal(true);
    };

    const openEditModal = (supplier) => {
        setEditingSupplier(supplier);
        setFormData({
            supplierName: supplier.supplierName,
            contactNumber: supplier.contactNumber,
            email: supplier.email || '',
            address: supplier.address || '',
            suppliedParts: supplier.suppliedParts || '',
            notes: supplier.notes || ''
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.supplierName || !formData.contactNumber) {
            toast.error('Please fill all required fields');
            return;
        }

        try {
            if (editingSupplier) {
                await updateSupplier(editingSupplier.id, formData);
                toast.success('Supplier updated successfully');
            } else {
                await addSupplier(formData);
                toast.success('Supplier added successfully');
            }

            setShowModal(false);
            fetchData();
        } catch (error) {
            console.error('Error saving supplier:', error);
            toast.error('Failed to save supplier');
        }
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
            try {
                await deleteSupplier(id);
                toast.success('Supplier deleted successfully');
                fetchData();
            } catch (error) {
                console.error('Error deleting supplier:', error);
                toast.error('Failed to delete supplier');
            }
        }
    };

    // Get stock items linked to a supplier
    const getSupplierStock = (supplierId) => {
        return stock.filter(item => item.supplierId === supplierId);
    };

    const filteredSuppliers = suppliers.filter(supplier =>
        supplier.supplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.contactNumber.includes(searchTerm) ||
        supplier.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="admin-page">
            <ToastContainer position="top-right" />

            <div className="admin-header">
                <div>
                    <h1 className="admin-title">Supplier Management</h1>
                    <p className="admin-subtitle">Manage your suppliers and track purchases</p>
                </div>
                <button className="btn btn-primary" onClick={openAddModal}>
                    <FaPlus /> Add Supplier
                </button>
            </div>

            {/* Search */}
            <div className="search-bar">
                <FaSearch />
                <input
                    type="text"
                    placeholder="Search suppliers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="form-control"
                />
            </div>

            {/* Suppliers Grid */}
            {loading ? (
                <div className="text-center">
                    <div className="spinner" style={{ margin: '50px auto' }}></div>
                </div>
            ) : (
                <div className="suppliers-grid">
                    {filteredSuppliers.length > 0 ? (
                        filteredSuppliers.map((supplier) => {
                            const supplierStock = getSupplierStock(supplier.id);
                            return (
                                <div key={supplier.id} className="supplier-card">
                                    <div className="supplier-header">
                                        <div className="supplier-icon">
                                            <FaTruck />
                                        </div>
                                        <div className="supplier-actions">
                                            <button
                                                className="btn btn-sm btn-secondary"
                                                onClick={() => openEditModal(supplier)}
                                                title="Edit"
                                            >
                                                <FaEdit />
                                            </button>
                                            <button
                                                className="btn btn-sm btn-danger"
                                                onClick={() => handleDelete(supplier.id, supplier.supplierName)}
                                                title="Delete"
                                            >
                                                <FaTrash />
                                            </button>
                                        </div>
                                    </div>

                                    <h3>{supplier.supplierName}</h3>

                                    <div className="supplier-info">
                                        <p>
                                            <FaPhone /> {supplier.contactNumber}
                                        </p>
                                        {supplier.email && (
                                            <p>
                                                <FaEnvelope /> {supplier.email}
                                            </p>
                                        )}
                                        {supplier.address && (
                                            <p>
                                                <FaMapMarkerAlt /> {supplier.address}
                                            </p>
                                        )}
                                    </div>

                                    {supplier.suppliedParts && (
                                        <div className="supplied-parts">
                                            <strong>Supplied Parts:</strong>
                                            <p>{supplier.suppliedParts}</p>
                                        </div>
                                    )}

                                    {supplierStock.length > 0 && (
                                        <div className="stock-linked">
                                            <strong>Linked Stock Items:</strong>
                                            <div className="stock-tags">
                                                {supplierStock.slice(0, 3).map(item => (
                                                    <span key={item.id} className="stock-tag">
                                                        {item.partName}
                                                    </span>
                                                ))}
                                                {supplierStock.length > 3 && (
                                                    <span className="stock-tag more">
                                                        +{supplierStock.length - 3} more
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    ) : (
                        <div className="empty-state full-width">
                            <FaTruck />
                            <p>No suppliers found</p>
                            <button className="btn btn-primary" onClick={openAddModal}>
                                Add Your First Supplier
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">
                                {editingSupplier ? 'Edit Supplier' : 'Add New Supplier'}
                            </h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <FaTimes />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Supplier Name *</label>
                                    <input
                                        type="text"
                                        name="supplierName"
                                        value={formData.supplierName}
                                        onChange={handleChange}
                                        className="form-control"
                                        placeholder="Enter supplier name"
                                        required
                                    />
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Contact Number *</label>
                                        <input
                                            type="tel"
                                            name="contactNumber"
                                            value={formData.contactNumber}
                                            onChange={handleChange}
                                            className="form-control"
                                            placeholder="Enter phone number"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="form-control"
                                            placeholder="Enter email address"
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Address</label>
                                    <textarea
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        className="form-control"
                                        rows="2"
                                        placeholder="Enter full address"
                                    ></textarea>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Supplied Parts</label>
                                    <textarea
                                        name="suppliedParts"
                                        value={formData.suppliedParts}
                                        onChange={handleChange}
                                        className="form-control"
                                        rows="2"
                                        placeholder="E.g., Engine parts, Filters, Lubricants"
                                    ></textarea>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Notes</label>
                                    <textarea
                                        name="notes"
                                        value={formData.notes}
                                        onChange={handleChange}
                                        className="form-control"
                                        rows="2"
                                        placeholder="Any additional notes..."
                                    ></textarea>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    <FaCheck /> {editingSupplier ? 'Update Supplier' : 'Add Supplier'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SupplierManagement;
