/**
 * Reports Page
 * Daily, Monthly, Yearly reports with PDF/Excel export
 */
import React, { useState, useEffect } from 'react';
import {
    FaChartLine, FaCalendarAlt, FaDownload, FaFileExcel,
    FaFilePdf, FaRupeeSign, FaWrench, FaBoxes, FaTruck
} from 'react-icons/fa';
import { getReportData, getBookings, getInvoices, getStock, getSuppliers } from '../../services/firestoreService';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './AdminPages.css';

const Reports = () => {
    const [loading, setLoading] = useState(false);
    const [reportType, setReportType] = useState('service');
    const [dateRange, setDateRange] = useState('monthly');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reportData, setReportData] = useState([]);
    const [summary, setSummary] = useState({});

    const reportTypes = [
        { value: 'service', label: 'Service Report', icon: <FaWrench /> },
        { value: 'revenue', label: 'Revenue Report', icon: <FaRupeeSign /> },
        { value: 'stock', label: 'Stock Usage Report', icon: <FaBoxes /> },
        { value: 'supplier', label: 'Supplier Report', icon: <FaTruck /> }
    ];

    const dateRanges = [
        { value: 'daily', label: 'Today' },
        { value: 'weekly', label: 'This Week' },
        { value: 'monthly', label: 'This Month' },
        { value: 'yearly', label: 'This Year' },
        { value: 'custom', label: 'Custom Range' }
    ];

    useEffect(() => {
        setDatesByRange(dateRange);
    }, [dateRange]);

    const setDatesByRange = (range) => {
        const today = new Date();
        let start = new Date();
        let end = today;

        switch (range) {
            case 'daily':
                start = today;
                break;
            case 'weekly':
                start.setDate(today.getDate() - 7);
                break;
            case 'monthly':
                start.setMonth(today.getMonth() - 1);
                break;
            case 'yearly':
                start.setFullYear(today.getFullYear() - 1);
                break;
            default:
                return;
        }

        setStartDate(start.toISOString().split('T')[0]);
        setEndDate(end.toISOString().split('T')[0]);
    };

    const generateReport = async () => {
        if (!startDate || !endDate) {
            toast.error('Please select date range');
            return;
        }

        setLoading(true);
        try {
            let data = [];
            let summaryData = {};

            switch (reportType) {
                case 'service':
                    data = await getBookings();
                    data = filterByDate(data);
                    summaryData = {
                        total: data.length,
                        pending: data.filter(b => b.status === 'Pending').length,
                        inProgress: data.filter(b => b.status === 'In Progress').length,
                        completed: data.filter(b => b.status === 'Completed').length,
                        totalEstimate: data.reduce((sum, b) => sum + (b.totalEstimate || 0), 0)
                    };
                    break;

                case 'revenue':
                    data = await getInvoices();
                    data = filterByDate(data);
                    summaryData = {
                        totalInvoices: data.length,
                        paidInvoices: data.filter(i => i.paymentStatus === 'Paid').length,
                        unpaidInvoices: data.filter(i => i.paymentStatus === 'Unpaid').length,
                        totalRevenue: data.filter(i => i.paymentStatus === 'Paid').reduce((sum, i) => sum + (i.totalAmount || 0), 0),
                        pendingAmount: data.filter(i => i.paymentStatus === 'Unpaid').reduce((sum, i) => sum + (i.totalAmount || 0), 0)
                    };
                    break;

                case 'stock':
                    data = await getStock();
                    summaryData = {
                        totalItems: data.length,
                        lowStock: data.filter(s => s.quantityAvailable <= s.minStockLevel).length,
                        totalValue: data.reduce((sum, s) => sum + (s.purchasePrice * s.quantityAvailable || 0), 0)
                    };
                    break;

                case 'supplier':
                    data = await getSuppliers();
                    const stockData = await getStock();
                    summaryData = {
                        totalSuppliers: data.length,
                        linkedItems: stockData.filter(s => s.supplierId).length
                    };
                    data = data.map(s => ({
                        ...s,
                        itemsSupplied: stockData.filter(stock => stock.supplierId === s.id).length
                    }));
                    break;
            }

            setReportData(data);
            setSummary(summaryData);
            toast.success('Report generated successfully');
        } catch (error) {
            console.error('Error generating report:', error);
            toast.error('Failed to generate report');
        } finally {
            setLoading(false);
        }
    };

    const filterByDate = (data) => {
        const start = new Date(startDate);
        const end = new Date(endDate);
        end.setHours(23, 59, 59);

        return data.filter(item => {
            const itemDate = item.createdAt?.toDate ? item.createdAt.toDate() : new Date(item.createdAt);
            return itemDate >= start && itemDate <= end;
        });
    };

    const formatDate = (timestamp) => {
        if (!timestamp) return 'N/A';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleDateString('en-IN');
    };

    const exportToPDF = () => {
        const doc = new jsPDF();

        // Header
        doc.setFillColor(26, 95, 180);
        doc.rect(0, 0, 210, 35, 'F');

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(18);
        doc.text('SATHURAGIRI MOTOR WORKS', 105, 15, { align: 'center' });
        doc.setFontSize(12);
        doc.text(`${reportTypes.find(r => r.value === reportType)?.label}`, 105, 25, { align: 'center' });

        doc.setTextColor(0, 0, 0);
        doc.setFontSize(10);
        doc.text(`Period: ${startDate} to ${endDate}`, 15, 45);
        doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, 15, 51);

        // Summary
        doc.setFontSize(12);
        doc.text('Summary:', 15, 65);

        let yPos = 72;
        Object.entries(summary).forEach(([key, value]) => {
            const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
            doc.text(`${label}: ${typeof value === 'number' && key.includes('Revenue') || key.includes('Amount') || key.includes('Value') ? '₹' + value.toLocaleString() : value}`, 20, yPos);
            yPos += 6;
        });

        // Table
        let tableData = [];
        let columns = [];

        switch (reportType) {
            case 'service':
                columns = ['Customer', 'Vehicle', 'Date', 'Status', 'Estimate'];
                tableData = reportData.map(b => [
                    b.customerName,
                    b.vehicleNumber,
                    formatDate(b.createdAt),
                    b.status,
                    `₹${b.totalEstimate?.toLocaleString() || 0}`
                ]);
                break;
            case 'revenue':
                columns = ['Invoice #', 'Customer', 'Date', 'Status', 'Amount'];
                tableData = reportData.map(i => [
                    i.invoiceNumber,
                    i.customerName,
                    formatDate(i.createdAt),
                    i.paymentStatus,
                    `₹${i.totalAmount?.toLocaleString() || 0}`
                ]);
                break;
            case 'stock':
                columns = ['Part Name', 'Part Number', 'Category', 'Quantity', 'Value'];
                tableData = reportData.map(s => [
                    s.partName,
                    s.partNumber,
                    s.category,
                    s.quantityAvailable,
                    `₹${(s.purchasePrice * s.quantityAvailable).toLocaleString() || 0}`
                ]);
                break;
            case 'supplier':
                columns = ['Supplier Name', 'Contact', 'Email', 'Items Supplied'];
                tableData = reportData.map(s => [
                    s.supplierName,
                    s.contactNumber,
                    s.email || '-',
                    s.itemsSupplied
                ]);
                break;
        }

        doc.autoTable({
            startY: yPos + 10,
            head: [columns],
            body: tableData,
            theme: 'striped',
            headStyles: { fillColor: [26, 95, 180] }
        });

        doc.save(`${reportType}_report_${startDate}_${endDate}.pdf`);
        toast.success('PDF exported successfully');
    };

    const exportToExcel = () => {
        let wsData = [];

        // Add header
        wsData.push([`SATHURAGIRI MOTOR WORKS - ${reportTypes.find(r => r.value === reportType)?.label}`]);
        wsData.push([`Period: ${startDate} to ${endDate}`]);
        wsData.push([]);

        // Add summary
        wsData.push(['SUMMARY']);
        Object.entries(summary).forEach(([key, value]) => {
            const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
            wsData.push([label, value]);
        });
        wsData.push([]);

        // Add data
        wsData.push(['DETAILED DATA']);

        switch (reportType) {
            case 'service':
                wsData.push(['Customer', 'Phone', 'Vehicle', 'Model', 'Date', 'Status', 'Estimate']);
                reportData.forEach(b => {
                    wsData.push([
                        b.customerName,
                        b.phoneNumber,
                        b.vehicleNumber,
                        b.vehicleModel,
                        formatDate(b.createdAt),
                        b.status,
                        b.totalEstimate || 0
                    ]);
                });
                break;
            case 'revenue':
                wsData.push(['Invoice #', 'Customer', 'Phone', 'Vehicle', 'Date', 'Status', 'Amount']);
                reportData.forEach(i => {
                    wsData.push([
                        i.invoiceNumber,
                        i.customerName,
                        i.phoneNumber,
                        i.vehicleNumber,
                        formatDate(i.createdAt),
                        i.paymentStatus,
                        i.totalAmount || 0
                    ]);
                });
                break;
            case 'stock':
                wsData.push(['Part Name', 'Part Number', 'Category', 'Supplier', 'Quantity', 'Min Level', 'Purchase Price', 'Selling Price']);
                reportData.forEach(s => {
                    wsData.push([
                        s.partName,
                        s.partNumber,
                        s.category,
                        s.supplierName || '-',
                        s.quantityAvailable,
                        s.minStockLevel,
                        s.purchasePrice,
                        s.sellingPrice
                    ]);
                });
                break;
            case 'supplier':
                wsData.push(['Supplier Name', 'Contact', 'Email', 'Address', 'Supplied Parts', 'Items Linked']);
                reportData.forEach(s => {
                    wsData.push([
                        s.supplierName,
                        s.contactNumber,
                        s.email || '-',
                        s.address || '-',
                        s.suppliedParts || '-',
                        s.itemsSupplied
                    ]);
                });
                break;
        }

        const ws = XLSX.utils.aoa_to_sheet(wsData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Report');
        XLSX.writeFile(wb, `${reportType}_report_${startDate}_${endDate}.xlsx`);
        toast.success('Excel exported successfully');
    };

    return (
        <div className="admin-page">
            <ToastContainer position="top-right" />

            <div className="admin-header">
                <div>
                    <h1 className="admin-title">Reports</h1>
                    <p className="admin-subtitle">Generate and export various reports</p>
                </div>
            </div>

            {/* Report Configuration */}
            <div className="card report-config">
                <h3><FaChartLine /> Generate Report</h3>

                <div className="config-grid">
                    {/* Report Type */}
                    <div className="config-section">
                        <label className="form-label">Report Type</label>
                        <div className="report-type-buttons">
                            {reportTypes.map(type => (
                                <button
                                    key={type.value}
                                    className={`report-type-btn ${reportType === type.value ? 'active' : ''}`}
                                    onClick={() => setReportType(type.value)}
                                >
                                    {type.icon} {type.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Date Range */}
                    <div className="config-section">
                        <label className="form-label">Date Range</label>
                        <div className="date-range-buttons">
                            {dateRanges.map(range => (
                                <button
                                    key={range.value}
                                    className={`date-range-btn ${dateRange === range.value ? 'active' : ''}`}
                                    onClick={() => setDateRange(range.value)}
                                >
                                    {range.label}
                                </button>
                            ))}
                        </div>

                        {dateRange === 'custom' && (
                            <div className="custom-date-range">
                                <div className="form-group">
                                    <label>Start Date</label>
                                    <input
                                        type="date"
                                        value={startDate}
                                        onChange={(e) => setStartDate(e.target.value)}
                                        className="form-control"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>End Date</label>
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="form-control"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <button
                    className="btn btn-primary btn-lg"
                    onClick={generateReport}
                    disabled={loading}
                >
                    {loading ? 'Generating...' : 'Generate Report'}
                </button>
            </div>

            {/* Report Results */}
            {reportData.length > 0 && (
                <>
                    {/* Summary Cards */}
                    <div className="report-summary">
                        {Object.entries(summary).map(([key, value]) => {
                            const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                            const isAmount = key.includes('Revenue') || key.includes('Amount') || key.includes('Value') || key.includes('Estimate');
                            return (
                                <div key={key} className="summary-card">
                                    <h4>{label}</h4>
                                    <p className={isAmount ? 'amount' : ''}>
                                        {isAmount ? `₹${value.toLocaleString()}` : value}
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    {/* Export Buttons */}
                    <div className="export-buttons">
                        <button className="btn btn-danger" onClick={exportToPDF}>
                            <FaFilePdf /> Export PDF
                        </button>
                        <button className="btn btn-success" onClick={exportToExcel}>
                            <FaFileExcel /> Export Excel
                        </button>
                    </div>

                    {/* Data Table */}
                    <div className="card">
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        {reportType === 'service' && (
                                            <>
                                                <th>Customer</th>
                                                <th>Vehicle</th>
                                                <th>Date</th>
                                                <th>Status</th>
                                                <th>Estimate</th>
                                            </>
                                        )}
                                        {reportType === 'revenue' && (
                                            <>
                                                <th>Invoice #</th>
                                                <th>Customer</th>
                                                <th>Date</th>
                                                <th>Status</th>
                                                <th>Amount</th>
                                            </>
                                        )}
                                        {reportType === 'stock' && (
                                            <>
                                                <th>Part Name</th>
                                                <th>Part Number</th>
                                                <th>Category</th>
                                                <th>Quantity</th>
                                                <th>Value</th>
                                            </>
                                        )}
                                        {reportType === 'supplier' && (
                                            <>
                                                <th>Supplier Name</th>
                                                <th>Contact</th>
                                                <th>Email</th>
                                                <th>Items Supplied</th>
                                            </>
                                        )}
                                    </tr>
                                </thead>
                                <tbody>
                                    {reportData.map((item, index) => (
                                        <tr key={index}>
                                            {reportType === 'service' && (
                                                <>
                                                    <td>{item.customerName}</td>
                                                    <td>{item.vehicleNumber}</td>
                                                    <td>{formatDate(item.createdAt)}</td>
                                                    <td><span className={`badge badge-${item.status.toLowerCase().replace(' ', '-')}`}>{item.status}</span></td>
                                                    <td>₹{item.totalEstimate?.toLocaleString() || 0}</td>
                                                </>
                                            )}
                                            {reportType === 'revenue' && (
                                                <>
                                                    <td>{item.invoiceNumber}</td>
                                                    <td>{item.customerName}</td>
                                                    <td>{formatDate(item.createdAt)}</td>
                                                    <td><span className={`badge badge-${item.paymentStatus.toLowerCase()}`}>{item.paymentStatus}</span></td>
                                                    <td>₹{item.totalAmount?.toLocaleString() || 0}</td>
                                                </>
                                            )}
                                            {reportType === 'stock' && (
                                                <>
                                                    <td>{item.partName}</td>
                                                    <td>{item.partNumber}</td>
                                                    <td>{item.category}</td>
                                                    <td className={item.quantityAvailable <= item.minStockLevel ? 'text-danger' : ''}>
                                                        {item.quantityAvailable}
                                                    </td>
                                                    <td>₹{(item.purchasePrice * item.quantityAvailable).toLocaleString()}</td>
                                                </>
                                            )}
                                            {reportType === 'supplier' && (
                                                <>
                                                    <td>{item.supplierName}</td>
                                                    <td>{item.contactNumber}</td>
                                                    <td>{item.email || '-'}</td>
                                                    <td>{item.itemsSupplied}</td>
                                                </>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default Reports;
