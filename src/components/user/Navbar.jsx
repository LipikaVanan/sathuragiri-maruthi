/**
 * Navbar Component
 * Main navigation for user-facing website with user authentication
 */
import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
    FaBars, FaTimes, FaCar, FaUser, FaSignOutAlt,
    FaCalendarCheck, FaCog, FaChevronDown
} from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-toastify';
import './Navbar.css';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const { currentUser, userProfile, logout } = useAuth();
    const navigate = useNavigate();
    const dropdownRef = useRef(null);

    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };

    const closeMenu = () => {
        setIsOpen(false);
        setDropdownOpen(false);
    };

    const toggleDropdown = () => {
        setDropdownOpen(!dropdownOpen);
    };

    const handleLogout = async () => {
        const result = await logout();
        if (result.success) {
            toast.success('Logged out successfully');
            navigate('/');
        }
        closeMenu();
    };

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Get user initials or first letter
    const getUserInitials = () => {
        if (userProfile?.displayName) {
            const names = userProfile.displayName.split(' ');
            return names.length > 1
                ? `${names[0][0]}${names[1][0]}`.toUpperCase()
                : names[0][0].toUpperCase();
        }
        if (currentUser?.email) {
            return currentUser.email[0].toUpperCase();
        }
        return 'U';
    };

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <Link to="/" className="navbar-brand" onClick={closeMenu}>
                    <div className="navbar-logo-icon">
                        <FaCar />
                    </div>
                    <div className="navbar-brand-text">
                        <span className="navbar-brand-name">Sathuragiri Motor Works</span>
                        <span className="navbar-brand-tagline">Maruti Authorised Service Station</span>
                    </div>
                </Link>

                <button className="navbar-toggle" onClick={toggleMenu} aria-label="Toggle navigation">
                    {isOpen ? <FaTimes /> : <FaBars />}
                </button>

                <ul className={`navbar-nav ${isOpen ? 'active' : ''}`}>
                    <li>
                        <NavLink to="/" className="nav-link" onClick={closeMenu}>
                            Home
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/about" className="nav-link" onClick={closeMenu}>
                            About Us
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/services" className="nav-link" onClick={closeMenu}>
                            Services
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/book-service" className="nav-link" onClick={closeMenu}>
                            Book Service
                        </NavLink>
                    </li>
                    <li>
                        <NavLink to="/contact" className="nav-link" onClick={closeMenu}>
                            Contact
                        </NavLink>
                    </li>

                    {/* User Authentication Section */}
                    {currentUser ? (
                        <li className="nav-user" ref={dropdownRef}>
                            <button className="user-menu-btn" onClick={toggleDropdown}>
                                {currentUser.photoURL ? (
                                    <img
                                        src={currentUser.photoURL}
                                        alt="Profile"
                                        className="user-avatar-img"
                                    />
                                ) : (
                                    <div className="user-avatar">
                                        {getUserInitials()}
                                    </div>
                                )}
                                <span className="user-name">
                                    {userProfile?.displayName || currentUser.email?.split('@')[0]}
                                </span>
                                <FaChevronDown className={`dropdown-arrow ${dropdownOpen ? 'open' : ''}`} />
                            </button>

                            <div className={`user-dropdown ${dropdownOpen ? 'active' : ''}`}>
                                <div className="dropdown-header">
                                    <strong>{userProfile?.displayName || 'User'}</strong>
                                    <small>{currentUser.email}</small>
                                </div>
                                <Link to="/my-bookings" className="dropdown-item" onClick={closeMenu}>
                                    <FaCalendarCheck /> My Bookings
                                </Link>
                                <Link to="/profile" className="dropdown-item" onClick={closeMenu}>
                                    <FaCog /> Profile Settings
                                </Link>
                                <hr className="dropdown-divider" />
                                <button className="dropdown-item logout" onClick={handleLogout}>
                                    <FaSignOutAlt /> Logout
                                </button>
                            </div>
                        </li>
                    ) : (
                        <li className="nav-auth-buttons">
                            <Link to="/login" className="btn btn-outline-primary btn-sm" onClick={closeMenu}>
                                Login
                            </Link>
                            <Link to="/signup" className="btn btn-primary btn-sm" onClick={closeMenu}>
                                Sign Up
                            </Link>
                        </li>
                    )}
                </ul>
            </div>
        </nav>
    );
};

export default Navbar;
