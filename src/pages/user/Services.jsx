/**
 * Services Page
 * List of all available services with prices
 */
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    FaCar, FaWrench, FaCog, FaBatteryFull, FaSnowflake,
    FaOilCan, FaLightbulb, FaTachometerAlt, FaCheckCircle,
    FaSearch
} from 'react-icons/fa';
import { getActiveServices } from '../../services/firestoreService';
import './Services.css';

const Services = () => {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    // Default services data if database is empty
    const defaultServices = [
        {
            id: '1',
            serviceName: 'General Maintenance',
            description: 'Complete vehicle checkup including all fluid levels, filters, and basic system inspection',
            price: 2500,
            duration: 120,
            category: 'maintenance'
        },
        {
            id: '2',
            serviceName: 'Engine Service',
            description: 'Full engine inspection, oil change, filter replacement, and performance optimization',
            price: 4500,
            duration: 180,
            category: 'engine'
        },
        {
            id: '3',
            serviceName: 'AC Service',
            description: 'AC system inspection, gas refilling, compressor check, and cooling performance test',
            price: 1800,
            duration: 90,
            category: 'ac'
        },
        {
            id: '4',
            serviceName: 'Battery Service',
            description: 'Battery health check, terminal cleaning, charging system test, and replacement if needed',
            price: 500,
            duration: 30,
            category: 'electrical'
        },
        {
            id: '5',
            serviceName: 'Oil Change',
            description: 'Engine oil replacement with genuine Maruti oil and oil filter change',
            price: 1200,
            duration: 45,
            category: 'engine'
        },
        {
            id: '6',
            serviceName: 'Body Damage Inspection',
            description: 'Complete exterior body inspection for dents, scratches, and damage assessment',
            price: 800,
            duration: 60,
            category: 'body'
        },
        {
            id: '7',
            serviceName: 'Brake Service',
            description: 'Brake pad inspection, brake fluid check, and brake system maintenance',
            price: 1500,
            duration: 90,
            category: 'maintenance'
        },
        {
            id: '8',
            serviceName: 'Tyre Service',
            description: 'Tyre rotation, wheel alignment, balancing, and tyre pressure check',
            price: 1000,
            duration: 60,
            category: 'maintenance'
        },
        {
            id: '9',
            serviceName: 'Lights & Horn Check',
            description: 'All lights inspection, bulb replacement, horn check, and electrical wiring test',
            price: 400,
            duration: 30,
            category: 'electrical'
        },
        {
            id: '10',
            serviceName: 'Mirror & Accessories Check',
            description: 'Side mirrors, rear view mirror adjustment, wiper blades, and accessories inspection',
            price: 300,
            duration: 20,
            category: 'accessories'
        },
        {
            id: '11',
            serviceName: 'Full Vehicle Inspection',
            description: 'Comprehensive 50-point vehicle inspection checklist covering all systems',
            price: 3500,
            duration: 150,
            category: 'inspection'
        },
        {
            id: '12',
            serviceName: 'Periodic Maintenance Service',
            description: 'Scheduled maintenance as per Maruti service manual recommendations',
            price: 5500,
            duration: 240,
            category: 'maintenance'
        }
    ];

    const categories = [
        { value: 'all', label: 'All Services' },
        { value: 'maintenance', label: 'Maintenance' },
        { value: 'engine', label: 'Engine' },
        { value: 'ac', label: 'AC Service' },
        { value: 'electrical', label: 'Electrical' },
        { value: 'body', label: 'Body Work' },
        { value: 'accessories', label: 'Accessories' },
        { value: 'inspection', label: 'Inspection' }
    ];

    const serviceIcons = {
        'maintenance': <FaCog />,
        'engine': <FaWrench />,
        'ac': <FaSnowflake />,
        'electrical': <FaLightbulb />,
        'body': <FaCar />,
        'accessories': <FaTachometerAlt />,
        'inspection': <FaCheckCircle />,
        'default': <FaCar />
    };

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const data = await getActiveServices();
                if (data.length > 0) {
                    setServices(data);
                } else {
                    setServices(defaultServices);
                }
            } catch (error) {
                console.error('Error fetching services:', error);
                setServices(defaultServices);
            } finally {
                setLoading(false);
            }
        };
        fetchServices();
    }, []);

    const getIcon = (category) => {
        return serviceIcons[category] || serviceIcons['default'];
    };

    const filteredServices = services.filter(service => {
        const matchesSearch = service.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            service.description.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || service.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="services-page">
            {/* Hero Section */}
            <section className="services-hero">
                <div className="container">
                    <h1>Our Services</h1>
                    <p>Comprehensive automobile services for all your vehicle needs</p>
                </div>
            </section>

            {/* Services Section */}
            <section className="section">
                <div className="container">
                    {/* Filters */}
                    <div className="services-filters">
                        <div className="search-box">
                            <FaSearch />
                            <input
                                type="text"
                                placeholder="Search services..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="form-control"
                            />
                        </div>
                        <div className="category-filters">
                            {categories.map(cat => (
                                <button
                                    key={cat.value}
                                    className={`category-btn ${selectedCategory === cat.value ? 'active' : ''}`}
                                    onClick={() => setSelectedCategory(cat.value)}
                                >
                                    {cat.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Services Grid */}
                    {loading ? (
                        <div className="text-center">
                            <div className="spinner" style={{ margin: '50px auto' }}></div>
                        </div>
                    ) : (
                        <>
                            <div className="services-grid">
                                {filteredServices.map((service) => (
                                    <div key={service.id} className="service-item">
                                        <div className="service-item-icon">
                                            {getIcon(service.category)}
                                        </div>
                                        <div className="service-item-content">
                                            <h3>{service.serviceName}</h3>
                                            <p>{service.description}</p>
                                            <div className="service-meta">
                                                <span className="service-duration">
                                                    <FaTachometerAlt /> {service.duration} mins
                                                </span>
                                                <span className="service-price">
                                                    ₹{service.price?.toLocaleString()}
                                                </span>
                                            </div>
                                        </div>
                                        <Link to="/book-service" className="btn btn-primary btn-sm">
                                            Book Now
                                        </Link>
                                    </div>
                                ))}
                            </div>

                            {filteredServices.length === 0 && (
                                <div className="no-results">
                                    <FaSearch />
                                    <h3>No services found</h3>
                                    <p>Try adjusting your search or filter criteria</p>
                                </div>
                            )}
                        </>
                    )}

                    {/* CTA */}
                    <div className="services-cta">
                        <div className="cta-box">
                            <h3>Ready to Book Your Service?</h3>
                            <p>Schedule an appointment and get your vehicle serviced by our experts</p>
                            <Link to="/book-service" className="btn btn-primary btn-lg">
                                Book Service Now
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Services;
