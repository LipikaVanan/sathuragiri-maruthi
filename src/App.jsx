/**
 * Main App Component
 * Routes configuration for the entire application
 */
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';

// User Components
import Navbar from './components/user/Navbar';
import Footer from './components/user/Footer';

// User Pages
import Home from './pages/user/Home';
import About from './pages/user/About';
import Services from './pages/user/Services';
import BookService from './pages/user/BookService';
import Contact from './pages/user/Contact';
import Login from './pages/user/Login';
import Signup from './pages/user/Signup';
import MyBookings from './pages/user/MyBookings';
import Profile from './pages/user/Profile';

// Admin Components
import AdminLayout from './components/admin/AdminLayout';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import Dashboard from './pages/admin/Dashboard';
import ServicesManagement from './pages/admin/ServicesManagement';
import StockManagement from './pages/admin/StockManagement';
import SupplierManagement from './pages/admin/SupplierManagement';
import BookingsManagement from './pages/admin/BookingsManagement';
import BillingInvoice from './pages/admin/BillingInvoice';
import Reports from './pages/admin/Reports';
import Settings from './pages/admin/Settings';

// User Layout - wraps public pages with Navbar and Footer
const UserLayout = ({ children }) => (
    <>
        <Navbar />
        <main className="main-content">{children}</main>
        <Footer />
    </>
);

// Protected Route for authenticated users
const ProtectedRoute = ({ children }) => {
    const { currentUser, loading } = useAuth();

    if (loading) {
        return (
            <div className="loading-screen">
                <div className="spinner"></div>
            </div>
        );
    }

    if (!currentUser) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

const App = () => {
    return (
        <Routes>
            {/* Public User Routes */}
            <Route path="/" element={<UserLayout><Home /></UserLayout>} />
            <Route path="/about" element={<UserLayout><About /></UserLayout>} />
            <Route path="/services" element={<UserLayout><Services /></UserLayout>} />
            <Route path="/book-service" element={<UserLayout><BookService /></UserLayout>} />
            <Route path="/contact" element={<UserLayout><Contact /></UserLayout>} />

            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Protected User Routes */}
            <Route path="/my-bookings" element={
                <ProtectedRoute>
                    <UserLayout><MyBookings /></UserLayout>
                </ProtectedRoute>
            } />
            <Route path="/profile" element={
                <ProtectedRoute>
                    <UserLayout><Profile /></UserLayout>
                </ProtectedRoute>
            } />

            {/* Admin Login */}
            <Route path="/admin/login" element={<AdminLogin />} />

            {/* Admin Routes - Protected by AdminLayout */}
            <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="services" element={<ServicesManagement />} />
                <Route path="stock" element={<StockManagement />} />
                <Route path="suppliers" element={<SupplierManagement />} />
                <Route path="bookings" element={<BookingsManagement />} />
                <Route path="billing" element={<BillingInvoice />} />
                <Route path="reports" element={<Reports />} />
                <Route path="settings" element={<Settings />} />
            </Route>

            {/* Catch all - redirect to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

export default App;
