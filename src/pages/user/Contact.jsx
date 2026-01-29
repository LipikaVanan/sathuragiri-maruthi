/**
 * Contact Page
 * Company contact information with Google Map
 */
import React, { useState } from 'react';
import {
    FaMapMarkerAlt, FaPhone, FaEnvelope, FaClock,
    FaWhatsapp, FaPaperPlane
} from 'react-icons/fa';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './Contact.css';

const Contact = () => {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        subject: '',
        message: ''
    });
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const contactInfo = [
        {
            icon: <FaMapMarkerAlt />,
            title: 'Our Location',
            details: ['Cumbum Road, Theni – 625531', 'Tamil Nadu, India']
        },
        {
            icon: <FaPhone />,
            title: 'Phone Number',
            details: ['+91 98765 43210', '+91 04546 252525'],
            link: 'tel:+919876543210'
        },
        {
            icon: <FaEnvelope />,
            title: 'Email Address',
            details: ['info@sathuragirimitorks.com', 'service@sathuragirimitorks.com'],
            link: 'mailto:info@sathuragirimitorks.com'
        },
        {
            icon: <FaClock />,
            title: 'Working Hours',
            details: ['Monday - Saturday: 9:00 AM - 7:00 PM', 'Sunday: Closed']
        }
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        // Simulate form submission
        await new Promise(resolve => setTimeout(resolve, 1500));

        setSubmitted(true);
        setLoading(false);
        toast.success('Message sent successfully! We will contact you soon.');

        setFormData({
            name: '',
            phone: '',
            email: '',
            subject: '',
            message: ''
        });
    };

    const handleWhatsApp = () => {
        const message = encodeURIComponent('Hello! I would like to inquire about your services.');
        window.open(`https://wa.me/919876543210?text=${message}`, '_blank');
    };

    return (
        <div className="contact-page">
            <ToastContainer position="top-right" />

            {/* Hero */}
            <section className="contact-hero">
                <div className="container">
                    <h1>Contact Us</h1>
                    <p>Get in touch with us for any inquiries or service bookings</p>
                </div>
            </section>

            {/* Contact Section */}
            <section className="section">
                <div className="container">
                    <div className="contact-grid">
                        {/* Contact Info */}
                        <div className="contact-info">
                            <h2>Get In Touch</h2>
                            <p className="contact-intro">
                                Have questions about our services? Need to schedule a service appointment?
                                We're here to help! Reach out to us through any of the following channels.
                            </p>

                            <div className="info-cards">
                                {contactInfo.map((info, index) => (
                                    <div key={index} className="info-card">
                                        <div className="info-icon">{info.icon}</div>
                                        <div className="info-content">
                                            <h3>{info.title}</h3>
                                            {info.details.map((detail, i) => (
                                                <p key={i}>{detail}</p>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* WhatsApp Button */}
                            <button className="whatsapp-btn" onClick={handleWhatsApp}>
                                <FaWhatsapp /> Chat on WhatsApp
                            </button>
                        </div>

                        {/* Contact Form */}
                        <div className="contact-form-container">
                            <div className="card">
                                <div className="card-header">
                                    <h2 className="card-title">Send us a Message</h2>
                                </div>
                                <form onSubmit={handleSubmit} className="contact-form">
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label className="form-label">Your Name *</label>
                                            <input
                                                type="text"
                                                name="name"
                                                value={formData.name}
                                                onChange={handleChange}
                                                className="form-control"
                                                placeholder="Enter your name"
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Phone Number *</label>
                                            <input
                                                type="tel"
                                                name="phone"
                                                value={formData.phone}
                                                onChange={handleChange}
                                                className="form-control"
                                                placeholder="Enter your phone"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Email Address</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="form-control"
                                            placeholder="Enter your email"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Subject *</label>
                                        <input
                                            type="text"
                                            name="subject"
                                            value={formData.subject}
                                            onChange={handleChange}
                                            className="form-control"
                                            placeholder="What is this regarding?"
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Message *</label>
                                        <textarea
                                            name="message"
                                            value={formData.message}
                                            onChange={handleChange}
                                            className="form-control"
                                            rows="5"
                                            placeholder="Write your message here..."
                                            required
                                        ></textarea>
                                    </div>

                                    <button
                                        type="submit"
                                        className="btn btn-primary btn-lg"
                                        disabled={loading}
                                        style={{ width: '100%' }}
                                    >
                                        {loading ? 'Sending...' : <><FaPaperPlane /> Send Message</>}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Google Map */}
            <section className="map-section">
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title">Find Us on Map</h2>
                        <p className="section-subtitle">Visit our service center at Cumbum Road, Theni</p>
                    </div>
                    <div className="map-container">
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d62914.95445066654!2d77.42853824863282!3d10.011292400000018!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b074bb7b3e53e57%3A0x3e2a5f1dc9b13df7!2sTheni%2C%20Tamil%20Nadu!5e0!3m2!1sen!2sin!4v1706500000000!5m2!1sen!2sin"
                            width="100%"
                            height="450"
                            style={{ border: 0, borderRadius: 'var(--radius-lg)' }}
                            allowFullScreen=""
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            title="Sathuragiri Motor Works Location"
                        ></iframe>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="contact-cta">
                <div className="container">
                    <div className="cta-content">
                        <h2>Ready to Book Your Service?</h2>
                        <p>Schedule your appointment online and save time!</p>
                        <a href="/book-service" className="btn btn-primary btn-lg">
                            Book Service Now
                        </a>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Contact;
