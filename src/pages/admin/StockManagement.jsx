/**
 * Stock Management Page
 * Manage spare parts inventory with low stock alerts
 */
import React, { useState, useEffect } from 'react';
import {
    FaPlus, FaEdit, FaTrash, FaSearch, FaBoxes,
    FaCheck, FaTimes, FaExclamationTriangle
} from 'react-icons/fa';
import {
    getStock, addStockItem, updateStockItem, deleteStockItem,
    getSuppliers
} from '../../services/firestoreService';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './AdminPages.css';

const StockManagement = () => {
    const [stock, setStock] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');
    const [showLowStock, setShowLowStock] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({
        partName: '',
        partNumber: '',
        category: 'engine',
        supplierName: '',
        supplierId: '',
        quantityAvailable: '',
        minStockLevel: '',
        purchasePrice: '',
        sellingPrice: ''
    });

    const categories = [
        { value: 'engine', label: 'Engine Parts' },
        { value: 'electrical', label: 'Electrical' },
        { value: 'body', label: 'Body Parts' },
        { value: 'ac', label: 'AC Parts' },
        { value: 'brake', label: 'Brake System' },
        { value: 'suspension', label: 'Suspension' },
        { value: 'filters', label: 'Filters' },
        { value: 'lubricants', label: 'Lubricants' },
        { value: 'accessories', label: 'Accessories' },
        { value: 'other', label: 'Others' }
    ];

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [stockData, supplierData] = await Promise.all([
                getStock(),
                getSuppliers()
            ]);
            setStock(stockData);
            setSuppliers(supplierData);
        } catch (error) {
            console.error('Error fetching data:', error);
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const updated = { ...prev, [name]: value };

            // Auto-set supplier name when selecting supplierId
            if (name === 'supplierId' && value) {
                const supplier = suppliers.find(s => s.id === value);
                if (supplier) {
                    updated.supplierName = supplier.supplierName;
                }
            }

            return updated;
        });
    };

    const openAddModal = () => {
        setEditingItem(null);
        setFormData({
            partName: '',
            partNumber: '',
            category: 'engine',
            supplierName: '',
            supplierId: '',
            quantityAvailable: '',
            minStockLevel: '10',
            purchasePrice: '',
            sellingPrice: ''
        });
        setShowModal(true);
    };

    const openEditModal = (item) => {
        setEditingItem(item);
        setFormData({
            partName: item.partName,
            partNumber: item.partNumber,
            category: item.category || 'engine',
            supplierName: item.supplierName || '',
            supplierId: item.supplierId || '',
            quantityAvailable: item.quantityAvailable,
            minStockLevel: item.minStockLevel || 10,
            purchasePrice: item.purchasePrice || '',
            sellingPrice: item.sellingPrice || ''
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.partName || !formData.partNumber || !formData.quantityAvailable) {
            toast.error('Please fill all required fields');
            return;
        }

        try {
            const stockData = {
                ...formData,
                quantityAvailable: parseInt(formData.quantityAvailable),
                minStockLevel: parseInt(formData.minStockLevel) || 10,
                purchasePrice: parseFloat(formData.purchasePrice) || 0,
                sellingPrice: parseFloat(formData.sellingPrice) || 0
            };

            if (editingItem) {
                await updateStockItem(editingItem.id, stockData);
                toast.success('Stock item updated successfully');
            } else {
                await addStockItem(stockData);
                toast.success('Stock item added successfully');
            }

            setShowModal(false);
            fetchData();
        } catch (error) {
            console.error('Error saving stock item:', error);
            toast.error('Failed to save stock item');
        }
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
            try {
                await deleteStockItem(id);
                toast.success('Stock item deleted successfully');
                fetchData();
            } catch (error) {
                console.error('Error deleting stock item:', error);
                toast.error('Failed to delete stock item');
            }
        }
    };

    const isLowStock = (item) => {
        return item.quantityAvailable <= (item.minStockLevel || 10);
    };

    const filteredStock = stock.filter(item => {
        const matchesSearch = item.partName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.partNumber.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = filterCategory === 'all' || item.category === filterCategory;
        const matchesLowStock = !showLowStock || isLowStock(item);
        return matchesSearch && matchesCategory && matchesLowStock;
    });

    const lowStockCount = stock.filter(isLowStock).length;

    return (
        <div className="admin-page">
            <ToastContainer position="top-right" />

            <div className="admin-header">
                <div>
                    <h1 className="admin-title">Stock Management</h1>
                    <p className="admin-subtitle">Manage spare parts inventory</p>
                </div>
                <button className="btn btn-primary" onClick={openAddModal}>
                    <FaPlus /> Add Stock Item
                </button>
            </div>

            {/* Low Stock Alert */}
            {lowStockCount > 0 && (
                <div className="alert alert-warning">
                    <FaExclamationTriangle />
                    <span>
                        <strong>{lowStockCount} items</strong> are below minimum stock level!
                        <button
                            className="btn btn-sm btn-secondary ml-2"
                            onClick={() => setShowLowStock(!showLowStock)}
                            style={{ marginLeft: '10px' }}
                        >
                            {showLowStock ? 'Show All' : 'Show Low Stock Only'}
                        </button>
                    </span>
                </div>
            )}

            {/* Filters */}
            <div className="filters-bar">
                <div className="search-bar">
                    <FaSearch />
                    <input
                        type="text"
                        placeholder="Search by part name or number..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="form-control"
                    />
                </div>
                <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="form-select"
                    style={{ maxWidth: '200px' }}
                >
                    <option value="all">All Categories</option>
                    {categories.map(cat => (
                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                </select>
            </div>

            {/* Stock Table */}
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
                                    <th>Part Name</th>
                                    <th>Part Number</th>
                                    <th>Category</th>
                                    <th>Supplier</th>
                                    <th>Quantity</th>
                                    <th>Purchase Price</th>
                                    <th>Selling Price</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredStock.length > 0 ? (
                                    filteredStock.map((item) => (
                                        <tr key={item.id} className={isLowStock(item) ? 'low-stock-row' : ''}>
                                            <td>
                                                <strong>{item.partName}</strong>
                                                {isLowStock(item) && (
                                                    <span className="badge badge-low-stock ml-1">Low Stock</span>
                                                )}
                                            </td>
                                            <td>{item.partNumber}</td>
                                            <td>
                                                <span className="category-badge">
                                                    {categories.find(c => c.value === item.category)?.label || item.category}
                                                </span>
                                            </td>
                                            <td>{item.supplierName || '-'}</td>
                                            <td>
                                                <span className={isLowStock(item) ? 'text-danger' : ''}>
                                                    {item.quantityAvailable}
                                                </span>
                                                <small className="text-muted"> / min: {item.minStockLevel || 10}</small>
                                            </td>
                                            <td>₹{item.purchasePrice?.toLocaleString() || '-'}</td>
                                            <td>₹{item.sellingPrice?.toLocaleString() || '-'}</td>
                                            <td>
                                                <div className="action-btns">
                                                    <button
                                                        className="btn btn-sm btn-secondary"
                                                        onClick={() => openEditModal(item)}
                                                        title="Edit"
                                                    >
                                                        <FaEdit />
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-danger"
                                                        onClick={() => handleDelete(item.id, item.partName)}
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
                                        <td colSpan="8" className="text-center">
                                            <div className="empty-table">
                                                <FaBoxes />
                                                <p>No stock items found</p>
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
                    <div className="modal-content modal-lg" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">
                                {editingItem ? 'Edit Stock Item' : 'Add New Stock Item'}
                            </h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <FaTimes />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Part Name *</label>
                                        <input
                                            type="text"
                                            name="partName"
                                            value={formData.partName}
                                            onChange={handleChange}
                                            className="form-control"
                                            placeholder="Enter part name"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Part Number *</label>
                                        <input
                                            type="text"
                                            name="partNumber"
                                            value={formData.partNumber}
                                            onChange={handleChange}
                                            className="form-control"
                                            placeholder="Enter part number"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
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
                                    <div className="form-group">
                                        <label className="form-label">Supplier</label>
                                        <select
                                            name="supplierId"
                                            value={formData.supplierId}
                                            onChange={handleChange}
                                            className="form-select"
                                        >
                                            <option value="">Select Supplier</option>
                                            {suppliers.map(supplier => (
                                                <option key={supplier.id} value={supplier.id}>
                                                    {supplier.supplierName}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Quantity Available *</label>
                                        <input
                                            type="number"
                                            name="quantityAvailable"
                                            value={formData.quantityAvailable}
                                            onChange={handleChange}
                                            className="form-control"
                                            placeholder="Enter quantity"
                                            min="0"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Minimum Stock Level</label>
                                        <input
                                            type="number"
                                            name="minStockLevel"
                                            value={formData.minStockLevel}
                                            onChange={handleChange}
                                            className="form-control"
                                            placeholder="Enter min level"
                                            min="0"
                                        />
                                    </div>
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="form-label">Purchase Price (₹)</label>
                                        <input
                                            type="number"
                                            name="purchasePrice"
                                            value={formData.purchasePrice}
                                            onChange={handleChange}
                                            className="form-control"
                                            placeholder="Enter purchase price"
                                            min="0"
                                            step="0.01"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Selling Price (₹)</label>
                                        <input
                                            type="number"
                                            name="sellingPrice"
                                            value={formData.sellingPrice}
                                            onChange={handleChange}
                                            className="form-control"
                                            placeholder="Enter selling price"
                                            min="0"
                                            step="0.01"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    <FaCheck /> {editingItem ? 'Update Item' : 'Add Item'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StockManagement;
