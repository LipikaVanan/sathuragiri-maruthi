/**
 * Admin Dashboard Page
 * Overview with stats, charts, and alerts
 */
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    FaCalendarCheck, FaClock, FaCheckCircle, FaRupeeSign,
    FaExclamationTriangle, FaBoxes, FaChartLine, FaUsers,
    FaArrowRight
} from 'react-icons/fa';
import { getDashboardStats, getBookings } from '../../services/firestoreService';
import './Dashboard.css';

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalBookings: 0,
        pendingBookings: 0,
        completedBookings: 0,
        inProgressBookings: 0,
        totalRevenue: 0,
        lowStockCount: 0,
        lowStockItems: []
    });
    const [recentBookings, setRecentBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [dashStats, bookings] = await Promise.all([
                    getDashboardStats(),
                    getBookings()
                ]);
                setStats(dashStats);
                setRecentBookings(bookings.slice(0, 5));
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
                // Set demo data if Firebase fails
                setStats({
                    totalBookings: 145,
                    pendingBookings: 12,
                    completedBookings: 120,
                    inProgressBookings: 13,
                    totalRevenue: 485000,
                    lowStockCount: 3,
                    lowStockItems: [
                        { partName: 'Oil Filter', quantityAvailable: 5 },
                        { partName: 'Brake Pads', quantityAvailable: 3 },
                        { partName: 'AC Gas R134a', quantityAvailable: 2 }
                    ]
                });
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const statCards = [
        {
            icon: <FaCalendarCheck />,
            label: 'Total Bookings',
            value: stats.totalBookings,
            color: 'blue',
            link: '/admin/bookings'
        },
        {
            icon: <FaClock />,
            label: 'Pending',
            value: stats.pendingBookings,
            color: 'yellow',
            link: '/admin/bookings?status=Pending'
        },
        {
            icon: <FaCheckCircle />,
            label: 'Completed',
            value: stats.completedBookings,
            color: 'green',
            link: '/admin/bookings?status=Completed'
        },
        {
            icon: <FaRupeeSign />,
            label: 'Total Revenue',
            value: `₹${stats.totalRevenue.toLocaleString()}`,
            color: 'blue',
            link: '/admin/reports'
        }
    ];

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

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <div className="admin-header">
                <h1 className="admin-title">Dashboard</h1>
                <p className="admin-subtitle">Welcome back! Here's an overview of your service center.</p>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                {statCards.map((stat, index) => (
                    <Link to={stat.link} key={index} className="stat-card">
                        <div className={`stat-icon ${stat.color}`}>
                            {stat.icon}
                        </div>
                        <div className="stat-content">
                            <h3>{stat.value}</h3>
                            <p>{stat.label}</p>
                        </div>
                    </Link>
                ))}
            </div>

            <div className="dashboard-grid">
                {/* Recent Bookings */}
                <div className="dashboard-section">
                    <div className="section-header">
                        <h2>Recent Bookings</h2>
                        <Link to="/admin/bookings" className="view-all">
                            View All <FaArrowRight />
                        </Link>
                    </div>
                    <div className="card">
                        {recentBookings.length > 0 ? (
                            <div className="table-container">
                                <table className="table">
                                    <thead>
                                        <tr>
                                            <th>Customer</th>
                                            <th>Vehicle</th>
                                            <th>Date</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentBookings.map((booking) => (
                                            <tr key={booking.id}>
                                                <td>
                                                    <strong>{booking.customerName}</strong>
                                                    <br />
                                                    <small className="text-muted">{booking.phoneNumber}</small>
                                                </td>
                                                <td>
                                                    {booking.vehicleNumber}
                                                    <br />
                                                    <small className="text-muted">{booking.vehicleModel}</small>
                                                </td>
                                                <td>{formatDate(booking.preferredDate || booking.createdAt)}</td>
                                                <td>{getStatusBadge(booking.status)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="empty-state">
                                <FaCalendarCheck />
                                <p>No recent bookings</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Low Stock Alerts */}
                <div className="dashboard-section">
                    <div className="section-header">
                        <h2>Low Stock Alerts</h2>
                        <Link to="/admin/stock" className="view-all">
                            View Stock <FaArrowRight />
                        </Link>
                    </div>
                    <div className="card">
                        {stats.lowStockCount > 0 ? (
                            <div className="low-stock-list">
                                {stats.lowStockItems.map((item, index) => (
                                    <div key={index} className="low-stock-item">
                                        <div className="stock-icon">
                                            <FaExclamationTriangle />
                                        </div>
                                        <div className="stock-info">
                                            <strong>{item.partName}</strong>
                                            <span className="stock-qty">Only {item.quantityAvailable} left</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state success">
                                <FaCheckCircle />
                                <p>All stock levels are good!</p>
                            </div>
                        )}
                    </div>

                    {/* Quick Actions */}
                    <div className="quick-actions">
                        <h3>Quick Actions</h3>
                        <div className="action-buttons">
                            <Link to="/admin/bookings" className="action-btn">
                                <FaCalendarCheck />
                                <span>View Bookings</span>
                            </Link>
                            <Link to="/admin/billing" className="action-btn">
                                <FaRupeeSign />
                                <span>Create Invoice</span>
                            </Link>
                            <Link to="/admin/stock" className="action-btn">
                                <FaBoxes />
                                <span>Manage Stock</span>
                            </Link>
                            <Link to="/admin/reports" className="action-btn">
                                <FaChartLine />
                                <span>View Reports</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
