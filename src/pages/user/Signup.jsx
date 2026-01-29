/**
 * User Signup Page
 * Email/Password and Google Sign-Up
 */
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaCar, FaUser, FaEnvelope, FaLock, FaPhone, FaUserPlus, FaGoogle } from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './Auth.css';

const Signup = () => {
    const [formData, setFormData] = useState({
        displayName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const { signup, signInWithGoogle } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleEmailSignup = async (e) => {
        e.preventDefault();

        const { displayName, email, phone, password, confirmPassword } = formData;

        if (!displayName || !email || !password) {
            toast.error('Please fill all required fields');
            return;
        }

        if (password !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        setLoading(true);

        try {
            const result = await signup(email, password, displayName, phone);

            if (result.success) {
                toast.success('Account created successfully!');
                navigate('/');
            } else {
                // Parse Firebase error messages
                let errorMsg = result.error;
                if (errorMsg.includes('email-already-in-use')) {
                    errorMsg = 'This email is already registered';
                } else if (errorMsg.includes('invalid-email')) {
                    errorMsg = 'Invalid email address';
                } else if (errorMsg.includes('weak-password')) {
                    errorMsg = 'Password is too weak';
                }
                toast.error(errorMsg);
            }
        } catch (error) {
            toast.error('Signup failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignup = async () => {
        setGoogleLoading(true);

        try {
            const result = await signInWithGoogle();

            if (result.success) {
                toast.success('Welcome to Sathuragiri Motor Works!');
                navigate('/');
            } else {
                toast.error(result.error || 'Google sign-up failed');
            }
        } catch (error) {
            toast.error('Google sign-up failed. Please try again.');
        } finally {
            setGoogleLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <ToastContainer position="top-right" />

            <div className="auth-card signup-card">
                <div className="auth-header">
                    <Link to="/" className="auth-logo">
                        <FaCar />
                    </Link>
                    <h1 className="auth-title">Create Account</h1>
                    <p className="auth-subtitle">Join us for easy service bookings</p>
                </div>

                {/* Google Sign Up */}
                <button
                    className="btn-google"
                    onClick={handleGoogleSignup}
                    disabled={googleLoading}
                >
                    <FaGoogle />
                    {googleLoading ? 'Signing up...' : 'Sign up with Google'}
                </button>

                <div className="auth-divider">
                    <span>or sign up with email</span>
                </div>

                <form onSubmit={handleEmailSignup} className="auth-form">
                    <div className="form-group">
                        <label className="form-label">
                            <FaUser /> Full Name *
                        </label>
                        <input
                            type="text"
                            name="displayName"
                            value={formData.displayName}
                            onChange={handleChange}
                            className="form-control"
                            placeholder="Enter your full name"
                            required
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">
                                <FaEnvelope /> Email *
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="form-control"
                                placeholder="Enter your email"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                <FaPhone /> Phone
                            </label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className="form-control"
                                placeholder="Enter your phone"
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">
                                <FaLock /> Password *
                            </label>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className="form-control"
                                placeholder="Create password"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">
                                <FaLock /> Confirm Password *
                            </label>
                            <input
                                type="password"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                className="form-control"
                                placeholder="Confirm password"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary btn-lg btn-block"
                        disabled={loading}
                    >
                        {loading ? 'Creating Account...' : <><FaUserPlus /> Create Account</>}
                    </button>
                </form>

                <div className="auth-footer">
                    <p>
                        Already have an account? <Link to="/login">Sign In</Link>
                    </p>
                    <p>
                        <Link to="/">← Back to Home</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
