/**
 * Admin Sidebar Component
 * Navigation for admin panel
 */
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
    FaCar, FaTachometerAlt, FaWrench, FaBoxes, FaTruck,
    FaCalendarCheck, FaFileInvoiceDollar, FaChartBar,
    FaSignOutAlt, FaTimes, FaCog
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import './AdminSidebar.css';

const AdminSidebar = ({ isOpen, onClose }) => {
    const { logout, currentUser } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/admin/login');
    };

    const navItems = [
        { path: '/admin/dashboard', icon: <FaTachometerAlt />, label: 'Dashboard' },
        { path: '/admin/services', icon: <FaWrench />, label: 'Services' },
        { path: '/admin/stock', icon: <FaBoxes />, label: 'Stock Management' },
        { path: '/admin/suppliers', icon: <FaTruck />, label: 'Suppliers' },
        { path: '/admin/bookings', icon: <FaCalendarCheck />, label: 'Bookings' },
        { path: '/admin/billing', icon: <FaFileInvoiceDollar />, label: 'Billing & Invoices' },
        { path: '/admin/reports', icon: <FaChartBar />, label: 'Reports' },
        { path: '/admin/settings', icon: <FaCog />, label: 'Settings' }
    ];

    return (
        <aside className={`admin-sidebar ${isOpen ? 'open' : ''}`}>
            <div className="sidebar-header">
                <div className="sidebar-brand">
                    <div className="sidebar-logo">
                        <FaCar />
                    </div>
                    <div className="sidebar-brand-text">
                        <span className="brand-name">SMW Admin</span>
                        <span className="brand-tagline">Management Panel</span>
                    </div>
                </div>
                <button className="sidebar-close" onClick={onClose}>
                    <FaTimes />
                </button>
            </div>

            <nav className="sidebar-nav">
                <ul>
                    {navItems.map((item) => (
                        <li key={item.path} className="sidebar-nav-item">
                            <NavLink
                                to={item.path}
                                className={({ isActive }) => `sidebar-nav-link ${isActive ? 'active' : ''}`}
                                onClick={onClose}
                            >
                                <span className="sidebar-nav-icon">{item.icon}</span>
                                <span>{item.label}</span>
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="sidebar-footer">
                <div className="sidebar-user">
                    <div className="user-avatar">
                        {currentUser?.email?.charAt(0).toUpperCase() || 'A'}
                    </div>
                    <div className="user-info">
                        <span className="user-name">Admin</span>
                        <span className="user-email">{currentUser?.email || 'admin@smw.com'}</span>
                    </div>
                </div>
                <button className="logout-btn" onClick={handleLogout}>
                    <FaSignOutAlt /> Logout
                </button>
            </div>
        </aside>
    );
};

export default AdminSidebar;
