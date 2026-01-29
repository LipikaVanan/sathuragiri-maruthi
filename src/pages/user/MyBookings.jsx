/**
 * My Bookings Page
 * Shows user's service booking history
 */
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    FaCalendarCheck, FaCar, FaClock, FaCheckCircle,
    FaSpinner, FaPlus
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import { getUserBookings } from '../../services/firestoreService';
import './MyBookings.css';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const { currentUser } = useAuth();

    useEffect(() => {
        if (currentUser) {
            fetchBookings();
        }
    }, [currentUser]);

    const fetchBookings = async () => {
        try {
            const data = await getUserBookings(currentUser.email);
            setBookings(data);
        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoading(false);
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

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Pending': return <FaClock className="status-icon pending" />;
            case 'In Progress': return <FaSpinner className="status-icon in-progress" />;
            case 'Completed': return <FaCheckCircle className="status-icon completed" />;
            default: return <FaClock className="status-icon" />;
        }
    };

    const filteredBookings = bookings.filter(booking => {
        if (filter === 'all') return true;
        return booking.status === filter;
    });

    if (loading) {
        return (
            <div className="my-bookings-page">
                <div className="container">
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>Loading your bookings...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="my-bookings-page">
            <section className="page-header">
                <div className="container">
                    <h1>My Bookings</h1>
                    <p>View and track your service bookings</p>
                </div>
            </section>

            <section className="section">
                <div className="container">
                    {/* Filter Tabs */}
                    <div className="booking-filters">
                        <button
                            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                            onClick={() => setFilter('all')}
                        >
                            All ({bookings.length})
                        </button>
                        <button
                            className={`filter-btn ${filter === 'Pending' ? 'active' : ''}`}
                            onClick={() => setFilter('Pending')}
                        >
                            <FaClock /> Pending
                        </button>
                        <button
                            className={`filter-btn ${filter === 'In Progress' ? 'active' : ''}`}
                            onClick={() => setFilter('In Progress')}
                        >
                            <FaSpinner /> In Progress
                        </button>
                        <button
                            className={`filter-btn ${filter === 'Completed' ? 'active' : ''}`}
                            onClick={() => setFilter('Completed')}
                        >
                            <FaCheckCircle /> Completed
                        </button>
                    </div>

                    {/* Bookings List */}
                    {filteredBookings.length > 0 ? (
                        <div className="bookings-grid">
                            {filteredBookings.map((booking) => (
                                <div key={booking.id} className="booking-card">
                                    <div className="booking-header">
                                        <div className="booking-status">
                                            {getStatusIcon(booking.status)}
                                            <span className={`status-text ${booking.status.toLowerCase().replace(' ', '-')}`}>
                                                {booking.status}
                                            </span>
                                        </div>
                                        <span className="booking-date">
                                            {formatDate(booking.createdAt)}
                                        </span>
                                    </div>

                                    <div className="booking-vehicle">
                                        <FaCar />
                                        <div>
                                            <strong>{booking.vehicleNumber}</strong>
                                            <span>{booking.vehicleModel}</span>
                                        </div>
                                    </div>

                                    <div className="booking-services">
                                        <h4>Services</h4>
                                        <div className="service-tags">
                                            {booking.selectedServices?.map((service, i) => (
                                                <span key={i} className="service-tag">
                                                    {service.name}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="booking-footer">
                                        <div className="booking-schedule">
                                            <FaCalendarCheck />
                                            <span>Scheduled: {formatDate(booking.preferredDate)}</span>
                                        </div>
                                        <div className="booking-estimate">
                                            <strong>₹{booking.totalEstimate?.toLocaleString()}</strong>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="empty-bookings">
                            <FaCalendarCheck />
                            <h3>No Bookings Found</h3>
                            <p>
                                {filter === 'all'
                                    ? "You haven't made any service bookings yet."
                                    : `No ${filter.toLowerCase()} bookings.`}
                            </p>
                            <Link to="/book-service" className="btn btn-primary btn-lg">
                                <FaPlus /> Book Your First Service
                            </Link>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default MyBookings;
