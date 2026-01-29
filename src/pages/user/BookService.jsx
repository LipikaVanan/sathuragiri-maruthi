/**
 * Book Service Page
 * Service booking form for customers
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    FaUser, FaPhone, FaCar, FaCalendarAlt, FaCheckCircle,
    FaCog, FaWrench, FaSnowflake, FaBatteryFull, FaOilCan, FaEnvelope
} from 'react-icons/fa';
import { addBooking, getActiveServices } from '../../services/firestoreService';
import { useAuth } from '../../contexts/AuthContext';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './BookService.css';

const BookService = () => {
    const navigate = useNavigate();
    const { currentUser, userProfile } = useAuth();
    const [loading, setLoading] = useState(false);
    const [services, setServices] = useState([]);
    const [formData, setFormData] = useState({
        customerName: '',
        email: '',
        phoneNumber: '',
        vehicleNumber: '',
        vehicleModel: '',
        selectedServices: [],
        preferredDate: '',
        additionalNotes: ''
    });
    const [errors, setErrors] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [bookingId, setBookingId] = useState('');

    // Default services
    const defaultServices = [
        { id: '1', serviceName: 'General Maintenance', price: 2500 },
        { id: '2', serviceName: 'Engine Service', price: 4500 },
        { id: '3', serviceName: 'AC Service', price: 1800 },
        { id: '4', serviceName: 'Battery Service', price: 500 },
        { id: '5', serviceName: 'Oil Change', price: 1200 },
        { id: '6', serviceName: 'Body Damage Inspection', price: 800 },
        { id: '7', serviceName: 'Brake Service', price: 1500 },
        { id: '8', serviceName: 'Tyre Service', price: 1000 },
        { id: '9', serviceName: 'Lights & Horn Check', price: 400 },
        { id: '10', serviceName: 'Full Vehicle Inspection', price: 3500 }
    ];

    // Vehicle models (Maruti)
    const vehicleModels = [
        'Alto', 'Alto K10', 'S-Presso', 'Celerio', 'WagonR',
        'Swift', 'Dzire', 'Baleno', 'Ignis', 'Ciaz',
        'Ertiga', 'XL6', 'Brezza', 'Grand Vitara', 'Jimny',
        'Eeco', 'Super Carry', 'Other'
    ];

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
            }
        };
        fetchServices();

        // Set minimum date to today
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('preferredDate')?.setAttribute('min', today);
    }, []);

    // Auto-fill user data when logged in
    useEffect(() => {
        if (currentUser) {
            setFormData(prev => ({
                ...prev,
                customerName: userProfile?.displayName || currentUser.displayName || '',
                email: currentUser.email || '',
                phoneNumber: userProfile?.phoneNumber || ''
            }));
        }
    }, [currentUser, userProfile]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error when user types
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleServiceToggle = (serviceId) => {
        setFormData(prev => {
            const isSelected = prev.selectedServices.includes(serviceId);
            return {
                ...prev,
                selectedServices: isSelected
                    ? prev.selectedServices.filter(id => id !== serviceId)
                    : [...prev.selectedServices, serviceId]
            };
        });
        if (errors.selectedServices) {
            setErrors(prev => ({ ...prev, selectedServices: '' }));
        }
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.customerName.trim()) {
            newErrors.customerName = 'Name is required';
        }

        if (!formData.phoneNumber.trim()) {
            newErrors.phoneNumber = 'Phone number is required';
        } else if (!/^[6-9]\d{9}$/.test(formData.phoneNumber)) {
            newErrors.phoneNumber = 'Please enter a valid 10-digit mobile number';
        }

        if (!formData.vehicleNumber.trim()) {
            newErrors.vehicleNumber = 'Vehicle number is required';
        } else if (!/^[A-Z]{2}\d{2}[A-Z]{1,2}\d{4}$/i.test(formData.vehicleNumber.replace(/\s/g, ''))) {
            newErrors.vehicleNumber = 'Please enter a valid vehicle number (e.g., TN45AB1234)';
        }

        if (!formData.vehicleModel) {
            newErrors.vehicleModel = 'Please select your vehicle model';
        }

        if (formData.selectedServices.length === 0) {
            newErrors.selectedServices = 'Please select at least one service';
        }

        if (!formData.preferredDate) {
            newErrors.preferredDate = 'Please select a preferred date';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) {
            toast.error('Please fill all required fields correctly');
            return;
        }

        setLoading(true);

        try {
            // Get selected service details
            const selectedServiceDetails = services
                .filter(s => formData.selectedServices.includes(s.id))
                .map(s => ({
                    id: s.id,
                    name: s.serviceName,
                    price: s.price
                }));

            const totalEstimate = selectedServiceDetails.reduce((sum, s) => sum + s.price, 0);

            const bookingData = {
                customerName: formData.customerName.trim(),
                phoneNumber: formData.phoneNumber.trim(),
                vehicleNumber: formData.vehicleNumber.toUpperCase().replace(/\s/g, ''),
                vehicleModel: formData.vehicleModel,
                selectedServices: selectedServiceDetails,
                preferredDate: formData.preferredDate,
                additionalNotes: formData.additionalNotes.trim(),
                totalEstimate,
                status: 'Pending'
            };

            const id = await addBooking(bookingData);
            setBookingId(id);
            setSubmitted(true);
            toast.success('Service booked successfully!');

        } catch (error) {
            console.error('Error booking service:', error);
            toast.error('Failed to book service. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const getSelectedTotal = () => {
        return services
            .filter(s => formData.selectedServices.includes(s.id))
            .reduce((sum, s) => sum + s.price, 0);
    };

    if (submitted) {
        return (
            <div className="book-service-page">
                <ToastContainer position="top-right" />
                <section className="booking-success">
                    <div className="container">
                        <div className="success-card">
                            <div className="success-icon">
                                <FaCheckCircle />
                            </div>
                            <h2>Booking Confirmed!</h2>
                            <p>Your service booking has been submitted successfully.</p>
                            <div className="booking-details">
                                <div className="detail-row">
                                    <span>Booking ID:</span>
                                    <strong>{bookingId.slice(0, 8).toUpperCase()}</strong>
                                </div>
                                <div className="detail-row">
                                    <span>Customer Name:</span>
                                    <strong>{formData.customerName}</strong>
                                </div>
                                <div className="detail-row">
                                    <span>Vehicle:</span>
                                    <strong>{formData.vehicleNumber} - {formData.vehicleModel}</strong>
                                </div>
                                <div className="detail-row">
                                    <span>Preferred Date:</span>
                                    <strong>{new Date(formData.preferredDate).toLocaleDateString('en-IN', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}</strong>
                                </div>
                                <div className="detail-row">
                                    <span>Estimated Amount:</span>
                                    <strong className="text-primary">₹{getSelectedTotal().toLocaleString()}</strong>
                                </div>
                            </div>
                            <p className="success-note">
                                We will contact you shortly to confirm your appointment.
                                Thank you for choosing Sathuragiri Motor Works!
                            </p>
                            <button
                                className="btn btn-primary btn-lg"
                                onClick={() => navigate('/')}
                            >
                                Back to Home
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="book-service-page">
            <ToastContainer position="top-right" />

            {/* Hero */}
            <section className="booking-hero">
                <div className="container">
                    <h1>Book Your Service</h1>
                    <p>Schedule your vehicle service appointment online</p>
                </div>
            </section>

            {/* Booking Form */}
            <section className="section">
                <div className="container">
                    <div className="booking-grid">
                        <div className="booking-form-container">
                            <div className="card">
                                <div className="card-header">
                                    <h2 className="card-title">Service Booking Form</h2>
                                </div>
                                <form onSubmit={handleSubmit} className="booking-form">
                                    {/* Customer Name */}
                                    <div className="form-group">
                                        <label className="form-label">
                                            <FaUser /> Customer Name *
                                        </label>
                                        <input
                                            type="text"
                                            name="customerName"
                                            value={formData.customerName}
                                            onChange={handleChange}
                                            className={`form-control ${errors.customerName ? 'is-invalid' : ''}`}
                                            placeholder="Enter your full name"
                                        />
                                        {errors.customerName && <span className="error-text">{errors.customerName}</span>}
                                    </div>

                                    {/* Phone Number */}
                                    <div className="form-group">
                                        <label className="form-label">
                                            <FaPhone /> Phone Number *
                                        </label>
                                        <input
                                            type="tel"
                                            name="phoneNumber"
                                            value={formData.phoneNumber}
                                            onChange={handleChange}
                                            className={`form-control ${errors.phoneNumber ? 'is-invalid' : ''}`}
                                            placeholder="Enter 10-digit mobile number"
                                            maxLength="10"
                                        />
                                        {errors.phoneNumber && <span className="error-text">{errors.phoneNumber}</span>}
                                    </div>

                                    {/* Vehicle Number */}
                                    <div className="form-group">
                                        <label className="form-label">
                                            <FaCar /> Vehicle Number *
                                        </label>
                                        <input
                                            type="text"
                                            name="vehicleNumber"
                                            value={formData.vehicleNumber}
                                            onChange={handleChange}
                                            className={`form-control ${errors.vehicleNumber ? 'is-invalid' : ''}`}
                                            placeholder="e.g., TN45AB1234"
                                            style={{ textTransform: 'uppercase' }}
                                        />
                                        {errors.vehicleNumber && <span className="error-text">{errors.vehicleNumber}</span>}
                                    </div>

                                    {/* Vehicle Model */}
                                    <div className="form-group">
                                        <label className="form-label">
                                            <FaCar /> Vehicle Model *
                                        </label>
                                        <select
                                            name="vehicleModel"
                                            value={formData.vehicleModel}
                                            onChange={handleChange}
                                            className={`form-select ${errors.vehicleModel ? 'is-invalid' : ''}`}
                                        >
                                            <option value="">Select your vehicle model</option>
                                            {vehicleModels.map(model => (
                                                <option key={model} value={model}>{model}</option>
                                            ))}
                                        </select>
                                        {errors.vehicleModel && <span className="error-text">{errors.vehicleModel}</span>}
                                    </div>

                                    {/* Preferred Date */}
                                    <div className="form-group">
                                        <label className="form-label">
                                            <FaCalendarAlt /> Preferred Date *
                                        </label>
                                        <input
                                            type="date"
                                            id="preferredDate"
                                            name="preferredDate"
                                            value={formData.preferredDate}
                                            onChange={handleChange}
                                            className={`form-control ${errors.preferredDate ? 'is-invalid' : ''}`}
                                        />
                                        {errors.preferredDate && <span className="error-text">{errors.preferredDate}</span>}
                                    </div>

                                    {/* Select Services */}
                                    <div className="form-group">
                                        <label className="form-label">
                                            <FaCog /> Select Services *
                                        </label>
                                        {errors.selectedServices && <span className="error-text">{errors.selectedServices}</span>}
                                        <div className="services-checkboxes">
                                            {services.map(service => (
                                                <label
                                                    key={service.id}
                                                    className={`service-checkbox ${formData.selectedServices.includes(service.id) ? 'selected' : ''}`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={formData.selectedServices.includes(service.id)}
                                                        onChange={() => handleServiceToggle(service.id)}
                                                    />
                                                    <div className="checkbox-content">
                                                        <span className="service-name">{service.serviceName}</span>
                                                        <span className="service-price">₹{service.price?.toLocaleString()}</span>
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Additional Notes */}
                                    <div className="form-group">
                                        <label className="form-label">Additional Notes (Optional)</label>
                                        <textarea
                                            name="additionalNotes"
                                            value={formData.additionalNotes}
                                            onChange={handleChange}
                                            className="form-control"
                                            rows="3"
                                            placeholder="Any specific concerns or requirements..."
                                        ></textarea>
                                    </div>

                                    {/* Submit */}
                                    <button
                                        type="submit"
                                        className="btn btn-primary btn-lg"
                                        disabled={loading}
                                        style={{ width: '100%' }}
                                    >
                                        {loading ? 'Booking...' : 'Book Service'}
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Summary Sidebar */}
                        <div className="booking-summary">
                            <div className="card summary-card">
                                <h3>Booking Summary</h3>

                                {formData.selectedServices.length > 0 ? (
                                    <>
                                        <div className="selected-services-list">
                                            {services
                                                .filter(s => formData.selectedServices.includes(s.id))
                                                .map(service => (
                                                    <div key={service.id} className="selected-service-item">
                                                        <span>{service.serviceName}</span>
                                                        <span>₹{service.price?.toLocaleString()}</span>
                                                    </div>
                                                ))
                                            }
                                        </div>
                                        <div className="summary-total">
                                            <span>Estimated Total</span>
                                            <span className="total-amount">₹{getSelectedTotal().toLocaleString()}</span>
                                        </div>
                                        <p className="summary-note">
                                            * Final amount may vary based on actual service requirements
                                        </p>
                                    </>
                                ) : (
                                    <p className="no-services-text">
                                        Select services to see the estimated total
                                    </p>
                                )}

                                <div className="summary-info">
                                    <h4>Why Choose Us?</h4>
                                    <ul>
                                        <li><FaCheckCircle /> Maruti Authorized Service</li>
                                        <li><FaCheckCircle /> Genuine Spare Parts</li>
                                        <li><FaCheckCircle /> Trained Technicians</li>
                                        <li><FaCheckCircle /> Transparent Pricing</li>
                                        <li><FaCheckCircle /> Quick Turnaround</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default BookService;
