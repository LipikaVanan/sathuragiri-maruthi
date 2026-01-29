/**
 * About Us Page
 * Company information, certifications, and authorization details
 */
import React from 'react';
import {
    FaCertificate, FaCar, FaCheckCircle, FaUsers,
    FaTools, FaMedal, FaHandshake, FaClock
} from 'react-icons/fa';
import './About.css';

const About = () => {
    const milestones = [
        { year: '2010', title: 'Establishment', desc: 'Started operations as an automobile service center' },
        { year: '2014', title: 'Maruti Authorization', desc: 'Became an authorized Maruti service station' },
        { year: '2018', title: 'ISO Certification', desc: 'Achieved ISO 9001:2015 certification' },
        { year: '2023', title: 'Expansion', desc: 'Expanded services and upgraded facilities' }
    ];

    const values = [
        { icon: <FaMedal />, title: 'Quality', desc: 'We never compromise on service quality and use only genuine parts' },
        { icon: <FaHandshake />, title: 'Trust', desc: 'Building lasting relationships through honest and transparent service' },
        { icon: <FaUsers />, title: 'Customer First', desc: 'Your satisfaction is our top priority in everything we do' },
        { icon: <FaClock />, title: 'Reliability', desc: 'Consistent, dependable service you can count on every time' }
    ];

    const team = [
        { name: 'Service Manager', role: 'Oversees all service operations', icon: <FaUsers /> },
        { name: 'Senior Technicians', role: 'Certified Maruti trained experts', icon: <FaTools /> },
        { name: 'Quality Inspector', role: 'Ensures service standards', icon: <FaCheckCircle /> }
    ];

    return (
        <div className="about-page">
            {/* Hero Section */}
            <section className="about-hero">
                <div className="container">
                    <div className="about-hero-content">
                        <div className="hero-badges mb-3">
                            <span className="hero-badge">
                                <FaCertificate /> ISO 9001:2015 Certified
                            </span>
                            <span className="hero-badge">
                                <FaCar /> Maruti Authorised
                            </span>
                        </div>
                        <h1>About Sathuragiri Motor Works</h1>
                        <p>Your trusted partner for quality automobile service in Theni</p>
                    </div>
                </div>
            </section>

            {/* Company Overview */}
            <section className="section">
                <div className="container">
                    <div className="about-overview">
                        <div className="overview-content">
                            <span className="section-label">Our Story</span>
                            <h2>A Legacy of Quality Service</h2>
                            <p>
                                Sathuragiri Motor Works is a premier <strong>Maruti Authorised Service Station</strong> located
                                at Cumbum Road, Theni – 625531, Tamil Nadu. We are an <strong>ISO 9001:2015 Certified Company</strong>,
                                committed to delivering excellence in automotive care.
                            </p>
                            <p>
                                With years of experience in the automobile service industry, we have built a reputation
                                for reliability, quality, and customer satisfaction. Our state-of-the-art facility is
                                equipped with the latest diagnostic tools and serviced by factory-trained technicians.
                            </p>
                            <p>
                                We offer a comprehensive range of services including vehicle servicing, inspection checklist,
                                body damage inspection, accessories check, engine service, battery service, AC service,
                                lights and horn check, mirrors and tyres inspection, and general maintenance.
                            </p>
                        </div>
                        <div className="overview-image">
                            <div className="overview-image-placeholder">
                                <FaCar />
                            </div>
                            <div className="certification-badge">
                                <FaCertificate />
                                <span>ISO 9001:2015</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Certifications */}
            <section className="certifications section" style={{ background: 'var(--bg-secondary)' }}>
                <div className="container">
                    <div className="section-header">
                        <span className="section-label">Certifications</span>
                        <h2 className="section-title">Our Credentials</h2>
                    </div>
                    <div className="cert-grid">
                        <div className="cert-card">
                            <div className="cert-icon">
                                <FaCar />
                            </div>
                            <h3>Maruti Authorised Service Station</h3>
                            <p>
                                Officially authorized by Maruti Suzuki India Limited to provide service and
                                maintenance for all Maruti vehicles. We follow Maruti's strict service protocols
                                and use only genuine Maruti spare parts.
                            </p>
                        </div>
                        <div className="cert-card">
                            <div className="cert-icon">
                                <FaCertificate />
                            </div>
                            <h3>ISO 9001:2015 Certified</h3>
                            <p>
                                Our quality management system is certified to ISO 9001:2015 standards,
                                ensuring consistent quality in all our processes and customer satisfaction
                                in every service we provide.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Core Values */}
            <section className="values section">
                <div className="container">
                    <div className="section-header">
                        <span className="section-label">Our Values</span>
                        <h2 className="section-title">What Drives Us</h2>
                    </div>
                    <div className="values-grid">
                        {values.map((value, index) => (
                            <div key={index} className="value-card">
                                <div className="value-icon">{value.icon}</div>
                                <h3>{value.title}</h3>
                                <p>{value.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Timeline */}
            <section className="timeline section" style={{ background: 'var(--bg-secondary)' }}>
                <div className="container">
                    <div className="section-header">
                        <span className="section-label">Our Journey</span>
                        <h2 className="section-title">Milestones</h2>
                    </div>
                    <div className="timeline-container">
                        {milestones.map((milestone, index) => (
                            <div key={index} className="timeline-item">
                                <div className="timeline-year">{milestone.year}</div>
                                <div className="timeline-content">
                                    <h3>{milestone.title}</h3>
                                    <p>{milestone.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Our Team */}
            <section className="team section">
                <div className="container">
                    <div className="section-header">
                        <span className="section-label">Our Team</span>
                        <h2 className="section-title">Expert Professionals</h2>
                        <p className="section-subtitle">
                            Our team consists of trained and certified professionals dedicated to providing
                            the best service for your vehicle.
                        </p>
                    </div>
                    <div className="team-grid">
                        {team.map((member, index) => (
                            <div key={index} className="team-card">
                                <div className="team-icon">{member.icon}</div>
                                <h3>{member.name}</h3>
                                <p>{member.role}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Why Choose Us */}
            <section className="why-choose section" style={{ background: 'linear-gradient(135deg, var(--primary-blue), var(--primary-blue-dark))' }}>
                <div className="container">
                    <div className="section-header">
                        <h2 className="section-title" style={{ color: 'white' }}>Why Choose Sathuragiri Motor Works?</h2>
                    </div>
                    <div className="why-grid">
                        <div className="why-item">
                            <FaCheckCircle />
                            <span>Maruti Authorised Service Center</span>
                        </div>
                        <div className="why-item">
                            <FaCheckCircle />
                            <span>ISO 9001:2015 Certified Quality</span>
                        </div>
                        <div className="why-item">
                            <FaCheckCircle />
                            <span>Factory Trained Technicians</span>
                        </div>
                        <div className="why-item">
                            <FaCheckCircle />
                            <span>Genuine Maruti Spare Parts</span>
                        </div>
                        <div className="why-item">
                            <FaCheckCircle />
                            <span>State-of-the-Art Equipment</span>
                        </div>
                        <div className="why-item">
                            <FaCheckCircle />
                            <span>Transparent & Fair Pricing</span>
                        </div>
                        <div className="why-item">
                            <FaCheckCircle />
                            <span>Quick Turnaround Time</span>
                        </div>
                        <div className="why-item">
                            <FaCheckCircle />
                            <span>Customer Satisfaction Guaranteed</span>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default About;
