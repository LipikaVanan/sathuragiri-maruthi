/**
 * Footer Component
 * Main footer for user-facing website
 */
import React from 'react';
import { Link } from 'react-router-dom';
import { FaCar, FaPhone, FaEnvelope, FaMapMarkerAlt, FaClock, FaFacebook, FaTwitter, FaInstagram, FaWhatsapp } from 'react-icons/fa';
import './Footer.css';

const Footer = () => {
    const currentYear = new Date().getFullYear();

    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-grid">
                    {/* Company Info */}
                    <div className="footer-section">
                        <div className="footer-brand">
                            <div className="footer-logo">
                                <FaCar />
                            </div>
                            <div>
                                <h4>Sathuragiri Motor Works</h4>
                                <p className="footer-tagline">Maruti Authorised Service Station</p>
                            </div>
                        </div>
                        <p className="footer-description">
                            ISO 9001:2015 Certified automobile service center providing quality vehicle servicing,
                            maintenance, and repair services in Theni.
                        </p>
                        <div className="footer-social">
                            <a href="#" className="social-link" aria-label="Facebook"><FaFacebook /></a>
                            <a href="#" className="social-link" aria-label="Twitter"><FaTwitter /></a>
                            <a href="#" className="social-link" aria-label="Instagram"><FaInstagram /></a>
                            <a href="https://wa.me/919876543210" className="social-link" aria-label="WhatsApp"><FaWhatsapp /></a>
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div className="footer-section">
                        <h4>Quick Links</h4>
                        <ul className="footer-links">
                            <li><Link to="/">Home</Link></li>
                            <li><Link to="/about">About Us</Link></li>
                            <li><Link to="/services">Our Services</Link></li>
                            <li><Link to="/book-service">Book Service</Link></li>
                            <li><Link to="/contact">Contact Us</Link></li>
                        </ul>
                    </div>

                    {/* Services */}
                    <div className="footer-section">
                        <h4>Our Services</h4>
                        <ul className="footer-links">
                            <li><Link to="/services">General Maintenance</Link></li>
                            <li><Link to="/services">Engine Service</Link></li>
                            <li><Link to="/services">AC Service</Link></li>
                            <li><Link to="/services">Body Inspection</Link></li>
                            <li><Link to="/services">Battery Service</Link></li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div className="footer-section">
                        <h4>Contact Us</h4>
                        <ul className="footer-contact">
                            <li>
                                <FaMapMarkerAlt />
                                <span>Cumbum Road, Theni – 625531, Tamil Nadu</span>
                            </li>
                            <li>
                                <FaPhone />
                                <span>+91 98765 43210</span>
                            </li>
                            <li>
                                <FaEnvelope />
                                <span>info@sathuragirimitorks.com</span>
                            </li>
                            <li>
                                <FaClock />
                                <span>Mon - Sat: 9:00 AM - 7:00 PM</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>&copy; {currentYear} Sathuragiri Motor Works. All rights reserved.</p>
                    <p>ISO 9001:2015 Certified Company | Maruti Authorised Service Station</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
