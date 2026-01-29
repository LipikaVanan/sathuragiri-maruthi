/**
 * Billing & Invoice Page
 * Create invoices, manage payments, PDF generation, WhatsApp sharing
 */
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    FaPlus, FaSearch, FaFileInvoiceDollar, FaPrint, FaWhatsapp,
    FaDownload, FaEye, FaCheck, FaTimes, FaRupeeSign
} from 'react-icons/fa';
import {
    getInvoices, addInvoice, updateInvoice, getBookings,
    getStock, getActiveServices, reduceStock
} from '../../services/firestoreService';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './AdminPages.css';

const BillingInvoice = () => {
    const [invoices, setInvoices] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [stock, setStock] = useState([]);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [showModal, setShowModal] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [searchParams] = useSearchParams();

    const GST_RATE = 18; // 18% GST

    const [formData, setFormData] = useState({
        bookingId: '',
        customerName: '',
        phoneNumber: '',
        vehicleNumber: '',
        vehicleModel: '',
        services: [],
        spareParts: [],
        laborCharges: 0,
        discount: 0,
        notes: ''
    });

    useEffect(() => {
        fetchData();

        // Check for booking from URL
        const bookingParam = searchParams.get('booking');
        if (bookingParam) {
            // Open modal with booking data
            setTimeout(() => {
                const booking = bookings.find(b => b.id === bookingParam);
                if (booking) {
                    openCreateModal(booking);
                }
            }, 1000);
        }
    }, [searchParams]);

    const fetchData = async () => {
        try {
            const [invoiceData, bookingData, stockData, serviceData] = await Promise.all([
                getInvoices(),
                getBookings(),
                getStock(),
                getActiveServices()
            ]);
            setInvoices(invoiceData);
            setBookings(bookingData.filter(b => b.status === 'Completed'));
            setStock(stockData);
            setServices(serviceData);
        } catch (error) {
            console.error('Error fetching data:', error);
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const openCreateModal = (booking = null) => {
        if (booking) {
            setFormData({
                bookingId: booking.id,
                customerName: booking.customerName,
                phoneNumber: booking.phoneNumber,
                vehicleNumber: booking.vehicleNumber,
                vehicleModel: booking.vehicleModel,
                services: booking.selectedServices || [],
                spareParts: [],
                laborCharges: 500,
                discount: 0,
                notes: ''
            });
        } else {
            setFormData({
                bookingId: '',
                customerName: '',
                phoneNumber: '',
                vehicleNumber: '',
                vehicleModel: '',
                services: [],
                spareParts: [],
                laborCharges: 0,
                discount: 0,
                notes: ''
            });
        }
        setShowModal(true);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleBookingSelect = (bookingId) => {
        const booking = bookings.find(b => b.id === bookingId);
        if (booking) {
            setFormData(prev => ({
                ...prev,
                bookingId: booking.id,
                customerName: booking.customerName,
                phoneNumber: booking.phoneNumber,
                vehicleNumber: booking.vehicleNumber,
                vehicleModel: booking.vehicleModel,
                services: booking.selectedServices || []
            }));
        }
    };

    const addSparePart = (partId) => {
        const part = stock.find(s => s.id === partId);
        if (part && part.quantityAvailable > 0) {
            setFormData(prev => {
                const existingPart = prev.spareParts.find(p => p.id === partId);
                if (existingPart) {
                    return {
                        ...prev,
                        spareParts: prev.spareParts.map(p =>
                            p.id === partId ? { ...p, quantity: p.quantity + 1 } : p
                        )
                    };
                }
                return {
                    ...prev,
                    spareParts: [...prev.spareParts, {
                        id: part.id,
                        name: part.partName,
                        partNumber: part.partNumber,
                        price: part.sellingPrice,
                        quantity: 1
                    }]
                };
            });
        }
    };

    const removeSparePart = (partId) => {
        setFormData(prev => ({
            ...prev,
            spareParts: prev.spareParts.filter(p => p.id !== partId)
        }));
    };

    const updatePartQuantity = (partId, quantity) => {
        setFormData(prev => ({
            ...prev,
            spareParts: prev.spareParts.map(p =>
                p.id === partId ? { ...p, quantity: parseInt(quantity) || 1 } : p
            )
        }));
    };

    const calculateTotals = () => {
        const servicesTotal = formData.services.reduce((sum, s) => sum + (s.price || 0), 0);
        const partsTotal = formData.spareParts.reduce((sum, p) => sum + (p.price * p.quantity), 0);
        const laborCharges = parseFloat(formData.laborCharges) || 0;
        const subtotal = servicesTotal + partsTotal + laborCharges;
        const discount = parseFloat(formData.discount) || 0;
        const taxableAmount = subtotal - discount;
        const gstAmount = (taxableAmount * GST_RATE) / 100;
        const totalAmount = taxableAmount + gstAmount;

        return {
            servicesTotal,
            partsTotal,
            laborCharges,
            subtotal,
            discount,
            taxableAmount,
            gstAmount,
            totalAmount
        };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.customerName || !formData.phoneNumber) {
            toast.error('Please fill customer details');
            return;
        }

        try {
            const totals = calculateTotals();

            const invoiceData = {
                ...formData,
                ...totals,
                gstRate: GST_RATE,
                paymentStatus: 'Unpaid'
            };

            const result = await addInvoice(invoiceData);

            // Reduce stock for spare parts used
            for (const part of formData.spareParts) {
                await reduceStock(part.id, part.quantity);
            }

            toast.success(`Invoice ${result.invoiceNumber} created successfully!`);
            setShowModal(false);
            fetchData();
        } catch (error) {
            console.error('Error creating invoice:', error);
            toast.error('Failed to create invoice');
        }
    };

    const updatePaymentStatus = async (invoiceId, status) => {
        try {
            await updateInvoice(invoiceId, { paymentStatus: status });
            toast.success(`Payment status updated to ${status}`);
            fetchData();
        } catch (error) {
            console.error('Error updating payment:', error);
            toast.error('Failed to update payment status');
        }
    };

    const generatePDF = (invoice) => {
        const doc = new jsPDF();

        // Header
        doc.setFillColor(26, 95, 180);
        doc.rect(0, 0, 210, 40, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(20);
        doc.text('SATHURAGIRI MOTOR WORKS', 105, 15, { align: 'center' });
        doc.setFontSize(10);
        doc.text('Maruti Authorised Service Station | ISO 9001:2015 Certified', 105, 22, { align: 'center' });
        doc.text('Cumbum Road, Theni – 625531 | Phone: +91 98765 43210', 105, 28, { align: 'center' });

        doc.setTextColor(0, 0, 0);

        // Invoice Details
        doc.setFontSize(14);
        doc.text('TAX INVOICE', 105, 50, { align: 'center' });

        doc.setFontSize(10);
        doc.text(`Invoice No: ${invoice.invoiceNumber}`, 15, 60);
        doc.text(`Date: ${new Date(invoice.createdAt?.toDate()).toLocaleDateString('en-IN')}`, 140, 60);

        // Customer Details
        doc.setFontSize(11);
        doc.text('Bill To:', 15, 75);
        doc.setFontSize(10);
        doc.text(`Customer: ${invoice.customerName}`, 15, 82);
        doc.text(`Phone: ${invoice.phoneNumber}`, 15, 88);
        doc.text(`Vehicle: ${invoice.vehicleNumber} - ${invoice.vehicleModel}`, 15, 94);

        // Services Table
        let yPos = 105;
        const tableData = [];

        invoice.services?.forEach(service => {
            tableData.push([service.name, '1', `₹${service.price?.toLocaleString()}`]);
        });

        invoice.spareParts?.forEach(part => {
            tableData.push([`${part.name} (${part.partNumber})`, part.quantity.toString(), `₹${(part.price * part.quantity).toLocaleString()}`]);
        });

        if (invoice.laborCharges > 0) {
            tableData.push(['Labor Charges', '1', `₹${invoice.laborCharges.toLocaleString()}`]);
        }

        doc.autoTable({
            startY: yPos,
            head: [['Description', 'Qty', 'Amount']],
            body: tableData,
            theme: 'striped',
            headStyles: { fillColor: [26, 95, 180] }
        });

        yPos = doc.lastAutoTable.finalY + 10;

        // Totals
        doc.text(`Subtotal: ₹${invoice.subtotal?.toLocaleString()}`, 140, yPos);
        yPos += 6;
        if (invoice.discount > 0) {
            doc.text(`Discount: -₹${invoice.discount?.toLocaleString()}`, 140, yPos);
            yPos += 6;
        }
        doc.text(`GST (${GST_RATE}%): ₹${invoice.gstAmount?.toLocaleString()}`, 140, yPos);
        yPos += 8;
        doc.setFontSize(12);
        doc.text(`Total: ₹${invoice.totalAmount?.toLocaleString()}`, 140, yPos);

        // Payment Status
        yPos += 15;
        doc.setFontSize(10);
        doc.text(`Payment Status: ${invoice.paymentStatus}`, 15, yPos);

        // Footer
        doc.setFontSize(8);
        doc.text('Thank you for choosing Sathuragiri Motor Works!', 105, 280, { align: 'center' });

        return doc;
    };

    const downloadPDF = (invoice) => {
        const doc = generatePDF(invoice);
        doc.save(`Invoice_${invoice.invoiceNumber}.pdf`);
        toast.success('Invoice downloaded!');
    };

    const printPDF = (invoice) => {
        const doc = generatePDF(invoice);
        doc.autoPrint();
        window.open(doc.output('bloburl'), '_blank');
    };

    const shareWhatsApp = (invoice) => {
        const message = `*SATHURAGIRI MOTOR WORKS*\n\nInvoice: ${invoice.invoiceNumber}\nCustomer: ${invoice.customerName}\nVehicle: ${invoice.vehicleNumber}\n\nTotal Amount: ₹${invoice.totalAmount?.toLocaleString()}\nPayment Status: ${invoice.paymentStatus}\n\nThank you for choosing us!`;

        const phoneNumber = invoice.phoneNumber.replace(/\D/g, '');
        const formattedPhone = phoneNumber.startsWith('91') ? phoneNumber : `91${phoneNumber}`;

        window.open(`https://wa.me/${formattedPhone}?text=${encodeURIComponent(message)}`, '_blank');
        toast.success('Opening WhatsApp...');
    };

    const formatDate = (timestamp) => {
        if (!timestamp) return 'N/A';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const filteredInvoices = invoices.filter(invoice => {
        const matchesSearch =
            invoice.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            invoice.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            invoice.vehicleNumber?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'all' || invoice.paymentStatus === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const totals = calculateTotals();

    return (
        <div className="admin-page">
            <ToastContainer position="top-right" />

            <div className="admin-header">
                <div>
                    <h1 className="admin-title">Billing & Invoices</h1>
                    <p className="admin-subtitle">Create invoices and manage payments</p>
                </div>
                <button className="btn btn-primary" onClick={() => openCreateModal()}>
                    <FaPlus /> Create Invoice
                </button>
            </div>

            {/* Filters */}
            <div className="filters-bar">
                <div className="search-bar">
                    <FaSearch />
                    <input
                        type="text"
                        placeholder="Search invoices..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="form-control"
                    />
                </div>
                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="form-select"
                    style={{ maxWidth: '150px' }}
                >
                    <option value="all">All Status</option>
                    <option value="Paid">Paid</option>
                    <option value="Unpaid">Unpaid</option>
                </select>
            </div>

            {/* Invoices Table */}
            {loading ? (
                <div className="text-center">
                    <div className="spinner" style={{ margin: '50px auto' }}></div>
                </div>
            ) : (
                <div className="card">
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Invoice #</th>
                                    <th>Customer</th>
                                    <th>Vehicle</th>
                                    <th>Date</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredInvoices.length > 0 ? (
                                    filteredInvoices.map((invoice) => (
                                        <tr key={invoice.id}>
                                            <td><strong>{invoice.invoiceNumber}</strong></td>
                                            <td>
                                                {invoice.customerName}
                                                <br />
                                                <small className="text-muted">{invoice.phoneNumber}</small>
                                            </td>
                                            <td>{invoice.vehicleNumber}</td>
                                            <td>{formatDate(invoice.createdAt)}</td>
                                            <td className="price-cell">₹{invoice.totalAmount?.toLocaleString()}</td>
                                            <td>
                                                <select
                                                    value={invoice.paymentStatus}
                                                    onChange={(e) => updatePaymentStatus(invoice.id, e.target.value)}
                                                    className={`status-select status-${invoice.paymentStatus.toLowerCase()}`}
                                                >
                                                    <option value="Paid">Paid</option>
                                                    <option value="Unpaid">Unpaid</option>
                                                </select>
                                            </td>
                                            <td>
                                                <div className="action-btns">
                                                    <button
                                                        className="btn btn-sm btn-secondary"
                                                        onClick={() => setSelectedInvoice(invoice)}
                                                        title="View"
                                                    >
                                                        <FaEye />
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-primary"
                                                        onClick={() => downloadPDF(invoice)}
                                                        title="Download PDF"
                                                    >
                                                        <FaDownload />
                                                    </button>
                                                    <button
                                                        className="btn btn-sm btn-success"
                                                        onClick={() => shareWhatsApp(invoice)}
                                                        title="Share via WhatsApp"
                                                        style={{ background: '#25D366' }}
                                                    >
                                                        <FaWhatsapp />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="text-center">
                                            <div className="empty-table">
                                                <FaFileInvoiceDollar />
                                                <p>No invoices found</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Create Invoice Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content modal-xl" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">Create Invoice</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <FaTimes />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="modal-body">
                                <div className="invoice-form-grid">
                                    {/* Left Column - Customer & Services */}
                                    <div className="invoice-left">
                                        {/* Select Booking or Manual Entry */}
                                        <div className="form-group">
                                            <label className="form-label">Select Completed Booking</label>
                                            <select
                                                value={formData.bookingId}
                                                onChange={(e) => handleBookingSelect(e.target.value)}
                                                className="form-select"
                                            >
                                                <option value="">-- Select a booking --</option>
                                                {bookings.map(booking => (
                                                    <option key={booking.id} value={booking.id}>
                                                        {booking.customerName} - {booking.vehicleNumber}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="form-row">
                                            <div className="form-group">
                                                <label className="form-label">Customer Name *</label>
                                                <input
                                                    type="text"
                                                    name="customerName"
                                                    value={formData.customerName}
                                                    onChange={handleChange}
                                                    className="form-control"
                                                    required
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Phone Number *</label>
                                                <input
                                                    type="tel"
                                                    name="phoneNumber"
                                                    value={formData.phoneNumber}
                                                    onChange={handleChange}
                                                    className="form-control"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="form-row">
                                            <div className="form-group">
                                                <label className="form-label">Vehicle Number</label>
                                                <input
                                                    type="text"
                                                    name="vehicleNumber"
                                                    value={formData.vehicleNumber}
                                                    onChange={handleChange}
                                                    className="form-control"
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Vehicle Model</label>
                                                <input
                                                    type="text"
                                                    name="vehicleModel"
                                                    value={formData.vehicleModel}
                                                    onChange={handleChange}
                                                    className="form-control"
                                                />
                                            </div>
                                        </div>

                                        {/* Add Spare Parts */}
                                        <div className="form-group">
                                            <label className="form-label">Add Spare Parts</label>
                                            <select
                                                onChange={(e) => {
                                                    if (e.target.value) addSparePart(e.target.value);
                                                    e.target.value = '';
                                                }}
                                                className="form-select"
                                            >
                                                <option value="">-- Select spare part --</option>
                                                {stock.filter(s => s.quantityAvailable > 0).map(part => (
                                                    <option key={part.id} value={part.id}>
                                                        {part.partName} - ₹{part.sellingPrice} (Stock: {part.quantityAvailable})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Selected Spare Parts */}
                                        {formData.spareParts.length > 0 && (
                                            <div className="selected-parts">
                                                <h4>Spare Parts Used</h4>
                                                {formData.spareParts.map(part => (
                                                    <div key={part.id} className="part-item">
                                                        <span>{part.name}</span>
                                                        <input
                                                            type="number"
                                                            min="1"
                                                            value={part.quantity}
                                                            onChange={(e) => updatePartQuantity(part.id, e.target.value)}
                                                            className="qty-input"
                                                        />
                                                        <span>₹{(part.price * part.quantity).toLocaleString()}</span>
                                                        <button
                                                            type="button"
                                                            className="btn btn-sm btn-danger"
                                                            onClick={() => removeSparePart(part.id)}
                                                        >
                                                            <FaTimes />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        <div className="form-row">
                                            <div className="form-group">
                                                <label className="form-label">Labor Charges (₹)</label>
                                                <input
                                                    type="number"
                                                    name="laborCharges"
                                                    value={formData.laborCharges}
                                                    onChange={handleChange}
                                                    className="form-control"
                                                    min="0"
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label className="form-label">Discount (₹)</label>
                                                <input
                                                    type="number"
                                                    name="discount"
                                                    value={formData.discount}
                                                    onChange={handleChange}
                                                    className="form-control"
                                                    min="0"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right Column - Summary */}
                                    <div className="invoice-right">
                                        <div className="invoice-summary">
                                            <h3>Invoice Summary</h3>

                                            {/* Services */}
                                            <div className="summary-section">
                                                <h4>Services</h4>
                                                {formData.services.map((service, i) => (
                                                    <div key={i} className="summary-item">
                                                        <span>{service.name}</span>
                                                        <span>₹{service.price?.toLocaleString()}</span>
                                                    </div>
                                                ))}
                                                {formData.services.length === 0 && (
                                                    <p className="text-muted">No services selected</p>
                                                )}
                                            </div>

                                            {/* Spare Parts */}
                                            {formData.spareParts.length > 0 && (
                                                <div className="summary-section">
                                                    <h4>Spare Parts</h4>
                                                    {formData.spareParts.map((part, i) => (
                                                        <div key={i} className="summary-item">
                                                            <span>{part.name} x{part.quantity}</span>
                                                            <span>₹{(part.price * part.quantity).toLocaleString()}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {/* Totals */}
                                            <div className="summary-totals">
                                                <div className="summary-item">
                                                    <span>Services Total</span>
                                                    <span>₹{totals.servicesTotal.toLocaleString()}</span>
                                                </div>
                                                <div className="summary-item">
                                                    <span>Parts Total</span>
                                                    <span>₹{totals.partsTotal.toLocaleString()}</span>
                                                </div>
                                                <div className="summary-item">
                                                    <span>Labor Charges</span>
                                                    <span>₹{totals.laborCharges.toLocaleString()}</span>
                                                </div>
                                                <div className="summary-item">
                                                    <span>Subtotal</span>
                                                    <span>₹{totals.subtotal.toLocaleString()}</span>
                                                </div>
                                                {totals.discount > 0 && (
                                                    <div className="summary-item text-success">
                                                        <span>Discount</span>
                                                        <span>-₹{totals.discount.toLocaleString()}</span>
                                                    </div>
                                                )}
                                                <div className="summary-item">
                                                    <span>GST ({GST_RATE}%)</span>
                                                    <span>₹{totals.gstAmount.toLocaleString()}</span>
                                                </div>
                                                <div className="summary-item total">
                                                    <span><strong>Total Amount</strong></span>
                                                    <span><strong>₹{totals.totalAmount.toLocaleString()}</strong></span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    <FaCheck /> Create Invoice
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Invoice View Modal */}
            {selectedInvoice && (
                <div className="modal-overlay" onClick={() => setSelectedInvoice(null)}>
                    <div className="modal-content modal-lg" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">Invoice {selectedInvoice.invoiceNumber}</h2>
                            <button className="modal-close" onClick={() => setSelectedInvoice(null)}>
                                <FaTimes />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="invoice-preview">
                                <div className="invoice-header-preview">
                                    <h2>SATHURAGIRI MOTOR WORKS</h2>
                                    <p>Maruti Authorised Service Station | ISO 9001:2015 Certified</p>
                                    <p>Cumbum Road, Theni – 625531</p>
                                </div>

                                <div className="invoice-details-grid">
                                    <div>
                                        <strong>Invoice #:</strong> {selectedInvoice.invoiceNumber}<br />
                                        <strong>Date:</strong> {formatDate(selectedInvoice.createdAt)}
                                    </div>
                                    <div>
                                        <strong>Customer:</strong> {selectedInvoice.customerName}<br />
                                        <strong>Phone:</strong> {selectedInvoice.phoneNumber}<br />
                                        <strong>Vehicle:</strong> {selectedInvoice.vehicleNumber}
                                    </div>
                                </div>

                                <table className="invoice-table">
                                    <thead>
                                        <tr>
                                            <th>Description</th>
                                            <th>Qty</th>
                                            <th>Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedInvoice.services?.map((service, i) => (
                                            <tr key={i}>
                                                <td>{service.name}</td>
                                                <td>1</td>
                                                <td>₹{service.price?.toLocaleString()}</td>
                                            </tr>
                                        ))}
                                        {selectedInvoice.spareParts?.map((part, i) => (
                                            <tr key={i}>
                                                <td>{part.name} ({part.partNumber})</td>
                                                <td>{part.quantity}</td>
                                                <td>₹{(part.price * part.quantity).toLocaleString()}</td>
                                            </tr>
                                        ))}
                                        {selectedInvoice.laborCharges > 0 && (
                                            <tr>
                                                <td>Labor Charges</td>
                                                <td>1</td>
                                                <td>₹{selectedInvoice.laborCharges.toLocaleString()}</td>
                                            </tr>
                                        )}
                                    </tbody>
                                    <tfoot>
                                        <tr>
                                            <td colSpan="2">Subtotal</td>
                                            <td>₹{selectedInvoice.subtotal?.toLocaleString()}</td>
                                        </tr>
                                        {selectedInvoice.discount > 0 && (
                                            <tr>
                                                <td colSpan="2">Discount</td>
                                                <td>-₹{selectedInvoice.discount?.toLocaleString()}</td>
                                            </tr>
                                        )}
                                        <tr>
                                            <td colSpan="2">GST ({GST_RATE}%)</td>
                                            <td>₹{selectedInvoice.gstAmount?.toLocaleString()}</td>
                                        </tr>
                                        <tr className="total-row">
                                            <td colSpan="2"><strong>Total Amount</strong></td>
                                            <td><strong>₹{selectedInvoice.totalAmount?.toLocaleString()}</strong></td>
                                        </tr>
                                    </tfoot>
                                </table>

                                <div className="invoice-footer-preview">
                                    <p>Payment Status: <span className={`badge ${selectedInvoice.paymentStatus === 'Paid' ? 'badge-paid' : 'badge-unpaid'}`}>
                                        {selectedInvoice.paymentStatus}
                                    </span></p>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                className="btn btn-secondary"
                                onClick={() => printPDF(selectedInvoice)}
                            >
                                <FaPrint /> Print
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={() => downloadPDF(selectedInvoice)}
                            >
                                <FaDownload /> Download PDF
                            </button>
                            <button
                                className="btn btn-success"
                                onClick={() => shareWhatsApp(selectedInvoice)}
                                style={{ background: '#25D366' }}
                            >
                                <FaWhatsapp /> WhatsApp
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BillingInvoice;
