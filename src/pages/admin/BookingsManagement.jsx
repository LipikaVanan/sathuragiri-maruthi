/**
 * Bookings Management Page
 * View and manage all service bookings
 */
import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
    FaSearch, FaCalendarCheck, FaEye, FaClock, FaPlay,
    FaCheckCircle, FaFileInvoiceDollar, FaFilter
} from 'react-icons/fa';
import { getBookings, updateBookingStatus } from '../../services/firestoreService';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './AdminPages.css';

const BookingsManagement = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [searchParams] = useSearchParams();

    const statuses = ['Pending', 'In Progress', 'Completed'];

    useEffect(() => {
        fetchBookings();

        // Check for status filter from URL
        const statusParam = searchParams.get('status');
        if (statusParam) {
            setFilterStatus(statusParam);
        }
    }, [searchParams]);

    const fetchBookings = async () => {
        try {
            const data = await getBookings();
            setBookings(data);
        } catch (error) {
            console.error('Error fetching bookings:', error);
            toast.error('Failed to load bookings');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (bookingId, newStatus) => {
        try {
            await updateBookingStatus(bookingId, newStatus);
            toast.success(`Status updated to ${newStatus}`);
            fetchBookings();
        } catch (error) {
            console.error('Error updating status:', error);
            toast.error('Failed to update status');
        }
    };

    const formatDate = (timestamp) => {
        if (!timestamp) return 'N/A';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const getStatusBadge = (status) => {
        const statusClasses = {
            'Pending': 'badge-pending',
            'In Progress': 'badge-in-progress',
            'Completed': 'badge-completed'
        };
        return <span className={`badge ${statusClasses[status] || ''}`}>{status}</span>;
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Pending': return <FaClock />;
            case 'In Progress': return <FaPlay />;
            case 'Completed': return <FaCheckCircle />;
            default: return <FaClock />;
        }
    };

    const filteredBookings = bookings.filter(booking => {
        const matchesSearch =
            booking.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            booking.phoneNumber?.includes(searchTerm) ||
            booking.vehicleNumber?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'all' || booking.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const getStatusCounts = () => {
        return {
            all: bookings.length,
            Pending: bookings.filter(b => b.status === 'Pending').length,
            'In Progress': bookings.filter(b => b.status === 'In Progress').length,
            Completed: bookings.filter(b => b.status === 'Completed').length
        };
    };

    const statusCounts = getStatusCounts();

    return (
        <div className="admin-page">
            <ToastContainer position="top-right" />

            <div className="admin-header">
                <div>
                    <h1 className="admin-title">Bookings Management</h1>
                    <p className="admin-subtitle">View and manage all service bookings</p>
                </div>
            </div>

            {/* Status Filter Tabs */}
            <div className="status-tabs">
                <button
                    className={`status-tab ${filterStatus === 'all' ? 'active' : ''}`}
                    onClick={() => setFilterStatus('all')}
                >
                    All <span className="count">{statusCounts.all}</span>
                </button>
                {statuses.map(status => (
                    <button
                        key={status}
                        className={`status-tab ${filterStatus === status ? 'active' : ''}`}
                        onClick={() => setFilterStatus(status)}
                    >
                        {getStatusIcon(status)} {status}
                        <span className="count">{statusCounts[status]}</span>
                    </button>
                ))}
            </div>

            {/* Search */}
            <div className="search-bar">
                <FaSearch />
                <input
                    type="text"
                    placeholder="Search by name, phone, or vehicle number..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="form-control"
                />
            </div>

            {/* Bookings Table */}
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
                                    <th>Customer</th>
                                    <th>Vehicle</th>
                                    <th>Services</th>
                                    <th>Preferred Date</th>
                                    <th>Estimate</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredBookings.length > 0 ? (
                                    filteredBookings.map((booking) => (
                                        <tr key={booking.id}>
                                            <td>
                                                <strong>{booking.customerName}</strong>
                                                <br />
                                                <small className="text-muted">{booking.phoneNumber}</small>
                                            </td>
                                            <td>
                                                <strong>{booking.vehicleNumber}</strong>
                                                <br />
                                                <small className="text-muted">{booking.vehicleModel}</small>
                                            </td>
                                            <td>
                                                <div className="services-list">
                                                    {booking.selectedServices?.slice(0, 2).map((service, i) => (
                                                        <span key={i} className="service-tag">
                                                            {service.name}
                                                        </span>
                                                    ))}
                                                    {booking.selectedServices?.length > 2 && (
                                                        <span className="service-tag more">
                                                            +{booking.selectedServices.length - 2}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td>{formatDate(booking.preferredDate)}</td>
                                            <td className="price-cell">
                                                ₹{booking.totalEstimate?.toLocaleString() || '-'}
                                            </td>
                                            <td>
                                                <select
                                                    value={booking.status}
                                                    onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                                                    className={`status-select status-${booking.status.toLowerCase().replace(' ', '-')}`}
                                                >
                                                    {statuses.map(status => (
                                                        <option key={status} value={status}>{status}</option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td>
                                                <div className="action-btns">
                                                    <button
                                                        className="btn btn-sm btn-secondary"
                                                        onClick={() => setSelectedBooking(booking)}
                                                        title="View Details"
                                                    >
                                                        <FaEye />
                                                    </button>
                                                    {booking.status === 'Completed' && (
                                                        <Link
                                                            to={`/admin/billing?booking=${booking.id}`}
                                                            className="btn btn-sm btn-primary"
                                                            title="Create Invoice"
                                                        >
                                                            <FaFileInvoiceDollar />
                                                        </Link>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="text-center">
                                            <div className="empty-table">
                                                <FaCalendarCheck />
                                                <p>No bookings found</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Booking Details Modal */}
            {selectedBooking && (
                <div className="modal-overlay" onClick={() => setSelectedBooking(null)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">Booking Details</h2>
                            <button className="modal-close" onClick={() => setSelectedBooking(null)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="booking-detail-grid">
                                <div className="detail-section">
                                    <h4>Customer Information</h4>
                                    <p><strong>Name:</strong> {selectedBooking.customerName}</p>
                                    <p><strong>Phone:</strong> {selectedBooking.phoneNumber}</p>
                                </div>

                                <div className="detail-section">
                                    <h4>Vehicle Information</h4>
                                    <p><strong>Number:</strong> {selectedBooking.vehicleNumber}</p>
                                    <p><strong>Model:</strong> {selectedBooking.vehicleModel}</p>
                                </div>

                                <div className="detail-section full-width">
                                    <h4>Selected Services</h4>
                                    <div className="services-detail-list">
                                        {selectedBooking.selectedServices?.map((service, i) => (
                                            <div key={i} className="service-detail-item">
                                                <span>{service.name}</span>
                                                <span>₹{service.price?.toLocaleString()}</span>
                                            </div>
                                        ))}
                                        <div className="service-detail-item total">
                                            <span><strong>Total Estimate</strong></span>
                                            <span><strong>₹{selectedBooking.totalEstimate?.toLocaleString()}</strong></span>
                                        </div>
                                    </div>
                                </div>

                                <div className="detail-section">
                                    <h4>Booking Details</h4>
                                    <p><strong>Preferred Date:</strong> {formatDate(selectedBooking.preferredDate)}</p>
                                    <p><strong>Status:</strong> {getStatusBadge(selectedBooking.status)}</p>
                                    <p><strong>Booked On:</strong> {formatDate(selectedBooking.createdAt)}</p>
                                </div>

                                {selectedBooking.additionalNotes && (
                                    <div className="detail-section full-width">
                                        <h4>Additional Notes</h4>
                                        <p>{selectedBooking.additionalNotes}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                className="btn btn-secondary"
                                onClick={() => setSelectedBooking(null)}
                            >
                                Close
                            </button>
                            {selectedBooking.status === 'Completed' && (
                                <Link
                                    to={`/admin/billing?booking=${selectedBooking.id}`}
                                    className="btn btn-primary"
                                >
                                    <FaFileInvoiceDollar /> Create Invoice
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BookingsManagement;
