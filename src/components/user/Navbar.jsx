/**
 * Navbar Component
 * Main navigation for user-facing website
 */
import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { FaBars, FaTimes, FaCar } from 'react-icons/fa';
import './Navbar.css';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);

    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };

    const closeMenu = () => {
        setIsOpen(false);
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
                    <li>
                        <Link to="/admin/login" className="btn btn-primary btn-sm" onClick={closeMenu}>
                            Admin Login
                        </Link>
                    </li>
                </ul>
            </div>
        </nav>
    );
};

export default Navbar;
