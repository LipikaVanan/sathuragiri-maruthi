/**
 * Home Page
 * Landing page with company intro, services overview, and Book Service CTA
 */
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    FaCar, FaWrench, FaCog, FaBatteryFull, FaSnowflake,
    FaOilCan, FaCheckCircle, FaStar, FaPhone, FaCertificate,
    FaShieldAlt, FaUsers, FaTachometerAlt
} from 'react-icons/fa';
import { getActiveServices } from '../../services/firestoreService';
import './Home.css';

const Home = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const data = await getActiveServices();
                setServices(data.slice(0, 6)); // Show only first 6 services
            } catch (error) {
                console.error('Error fetching services:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchServices();
    }, []);

    const features = [
        { icon: <FaCertificate />, title: 'ISO 9001:2015 Certified', desc: 'Quality management certified' },
        { icon: <FaShieldAlt />, title: 'Genuine Parts', desc: 'Original Maruti spare parts' },
        { icon: <FaUsers />, title: 'Expert Technicians', desc: 'Trained & certified staff' },
        { icon: <FaTachometerAlt />, title: 'Quick Service', desc: 'Fast turnaround time' }
    ];

    const testimonials = [
        { name: 'Rajesh Kumar', rating: 5, text: 'Excellent service! My car runs like new after the complete servicing. Highly recommended!' },
        { name: 'Priya Sharma', rating: 5, text: 'Very professional staff and transparent pricing. They explained everything before starting the work.' },
        { name: 'Arun Moorthy', rating: 5, text: 'Best Maruti service center in Theni. Quick service and reasonable rates.' }
    ];

    const serviceIcons = {
        'General Maintenance': <FaCog />,
        'Engine Service': <FaWrench />,
        'AC Service': <FaSnowflake />,
        'Battery Service': <FaBatteryFull />,
        'Oil Change': <FaOilCan />,
        'default': <FaCar />
    };

    const getServiceIcon = (serviceName) => {
        for (const key in serviceIcons) {
            if (serviceName.toLowerCase().includes(key.toLowerCase())) {
                return serviceIcons[key];
            }
        }
        return serviceIcons['default'];
    };

    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero">
                <div className="container">
                    <div className="hero-content">
                        <div className="hero-text">
                            <div className="hero-badges">
                                <span className="hero-badge">
                                    <FaCertificate /> ISO 9001:2015 Certified
                                </span>
                                <span className="hero-badge">
                                    <FaCar /> Maruti Authorised
                                </span>
                            </div>
                            <h1>Expert Car Service You Can Trust</h1>
                            <p>
                                Welcome to Sathuragiri Motor Works – your trusted Maruti Authorised Service Station
                                in Theni. We provide comprehensive vehicle servicing, maintenance, and repair
                                services with genuine parts and expert technicians.
                            </p>
                            <div className="hero-cta">
                                <Link to="/book-service" className="btn btn-primary btn-lg">
                                    Book Service Now
                                </Link>
                                <Link to="/services" className="btn btn-outline btn-lg" style={{ borderColor: 'white', color: 'white' }}>
                                    Our Services
                                </Link>
                            </div>
                        </div>
                        <div className="hero-image">
                            <div className="hero-image-placeholder">
                                <FaCar />
                                <span>Quality Service</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="features section">
                <div className="container">
                    <div className="features-grid">
                        {features.map((feature, index) => (
                            <div key={index} className="feature-card">
                                <div className="feature-icon">{feature.icon}</div>
                                <h3>{feature.title}</h3>
                                <p>{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* About Preview */}
            <section className="about-preview section">
                <div className="container">
                    <div className="about-grid">
                        <div className="about-image">
                            <div className="about-image-placeholder">
                                <FaWrench />
                            </div>
                        </div>
                        <div className="about-content">
                            <span className="section-label">About Us</span>
                            <h2>Trusted Automotive Service Since Years</h2>
                            <p>
                                Sathuragiri Motor Works is an ISO 9001:2015 Certified Maruti Authorised Service Station
                                located at Cumbum Road, Theni. We are committed to delivering quality automotive services
                                using genuine parts and advanced diagnostic equipment.
                            </p>
                            <ul className="about-list">
                                <li><FaCheckCircle /> Authorised Maruti Service Station</li>
                                <li><FaCheckCircle /> ISO 9001:2015 Certified Quality</li>
                                <li><FaCheckCircle /> Trained & Certified Technicians</li>
                                <li><FaCheckCircle /> Genuine Maruti Spare Parts</li>
                                <li><FaCheckCircle /> Transparent Pricing</li>
                            </ul>
                            <Link to="/about" className="btn btn-primary">
                                Learn More About Us
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Services Section */}
            <section className="services-section section" style={{ background: 'var(--bg-secondary)' }}>
                <div className="container">
                    <div className="section-header">
                        <span className="section-label">Our Services</span>
                        <h2 className="section-title">Complete Automotive Solutions</h2>
                        <p className="section-subtitle">
                            From routine maintenance to major repairs, we've got you covered
                        </p>
                    </div>

                    {loading ? (
                        <div className="text-center">
                            <div className="spinner" style={{ margin: '0 auto' }}></div>
                        </div>
                    ) : (
                        <div className="service-grid">
                            {services.length > 0 ? (
                                services.map((service) => (
                                    <div key={service.id} className="service-card">
                                        <div className="service-icon">
                                            {getServiceIcon(service.serviceName)}
                                        </div>
                                        <h3>{service.serviceName}</h3>
                                        <p>{service.description}</p>
                                        <div className="service-price">₹{service.price?.toLocaleString()}</div>
                                        <span className="service-duration">{service.duration} mins</span>
                                    </div>
                                ))
                            ) : (
                                // Default services if none in database
                                <>
                                    <div className="service-card">
                                        <div className="service-icon"><FaCog /></div>
                                        <h3>General Maintenance</h3>
                                        <p>Complete vehicle checkup and maintenance service</p>
                                        <div className="service-price">₹2,500</div>
                                    </div>
                                    <div className="service-card">
                                        <div className="service-icon"><FaWrench /></div>
                                        <h3>Engine Service</h3>
                                        <p>Complete engine inspection and servicing</p>
                                        <div className="service-price">₹4,500</div>
                                    </div>
                                    <div className="service-card">
                                        <div className="service-icon"><FaSnowflake /></div>
                                        <h3>AC Service</h3>
                                        <p>AC gas refilling and system maintenance</p>
                                        <div className="service-price">₹1,800</div>
                                    </div>
                                    <div className="service-card">
                                        <div className="service-icon"><FaBatteryFull /></div>
                                        <h3>Battery Service</h3>
                                        <p>Battery testing, charging and replacement</p>
                                        <div className="service-price">₹500</div>
                                    </div>
                                    <div className="service-card">
                                        <div className="service-icon"><FaOilCan /></div>
                                        <h3>Oil Change</h3>
                                        <p>Engine oil and filter replacement</p>
                                        <div className="service-price">₹1,200</div>
                                    </div>
                                    <div className="service-card">
                                        <div className="service-icon"><FaCar /></div>
                                        <h3>Body Inspection</h3>
                                        <p>Complete body damage inspection and repair estimate</p>
                                        <div className="service-price">₹800</div>
                                    </div>
                                </>
                            )}
                        </div>
                    )}

                    <div className="text-center mt-4">
                        <Link to="/services" className="btn btn-primary btn-lg">
                            View All Services
                        </Link>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section">
                <div className="container">
                    <div className="cta-content">
                        <h2>Ready to Book Your Service?</h2>
                        <p>Schedule your appointment today and experience quality service</p>
                        <div className="cta-buttons">
                            <Link to="/book-service" className="btn btn-primary btn-lg">
                                Book Service Online
                            </Link>
                            <a href="tel:+919876543210" className="btn btn-outline btn-lg" style={{ borderColor: 'white', color: 'white' }}>
                                <FaPhone /> Call Us Now
                            </a>
                        </div>
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="testimonials section">
                <div className="container">
                    <div className="section-header">
                        <span className="section-label">Testimonials</span>
                        <h2 className="section-title">What Our Customers Say</h2>
                    </div>
                    <div className="testimonials-grid">
                        {testimonials.map((testimonial, index) => (
                            <div key={index} className="testimonial-card">
                                <div className="testimonial-stars">
                                    {[...Array(testimonial.rating)].map((_, i) => (
                                        <FaStar key={i} />
                                    ))}
                                </div>
                                <p className="testimonial-text">"{testimonial.text}"</p>
                                <div className="testimonial-author">
                                    <div className="author-avatar">
                                        {testimonial.name.charAt(0)}
                                    </div>
                                    <span>{testimonial.name}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
