/**
 * User Login Page
 * Email/Password and Google Sign-In
 */
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaCar, FaEnvelope, FaLock, FaSignInAlt, FaGoogle } from 'react-icons/fa';
import { useAuth } from '../../contexts/AuthContext';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './Auth.css';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const { login, signInWithGoogle } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Redirect to previous page or home after login
    const from = location.state?.from?.pathname || '/';

    const handleEmailLogin = async (e) => {
        e.preventDefault();

        if (!email || !password) {
            toast.error('Please enter both email and password');
            return;
        }

        setLoading(true);

        try {
            const result = await login(email, password);

            if (result.success) {
                toast.success('Login successful!');
                navigate(from, { replace: true });
            } else {
                toast.error(result.error || 'Invalid credentials');
            }
        } catch (error) {
            toast.error('Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setGoogleLoading(true);

        try {
            const result = await signInWithGoogle();

            if (result.success) {
                toast.success('Welcome back!');
                navigate(from, { replace: true });
            } else {
                toast.error(result.error || 'Google sign-in failed');
            }
        } catch (error) {
            toast.error('Google sign-in failed. Please try again.');
        } finally {
            setGoogleLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <ToastContainer position="top-right" />

            <div className="auth-card">
                <div className="auth-header">
                    <Link to="/" className="auth-logo">
                        <FaCar />
                    </Link>
                    <h1 className="auth-title">Welcome Back</h1>
                    <p className="auth-subtitle">Sign in to your account</p>
                </div>

                {/* Google Sign In */}
                <button
                    className="btn-google"
                    onClick={handleGoogleLogin}
                    disabled={googleLoading}
                >
                    <FaGoogle />
                    {googleLoading ? 'Signing in...' : 'Continue with Google'}
                </button>

                <div className="auth-divider">
                    <span>or sign in with email</span>
                </div>

                <form onSubmit={handleEmailLogin} className="auth-form">
                    <div className="form-group">
                        <label className="form-label">
                            <FaEnvelope /> Email Address
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="form-control"
                            placeholder="Enter your email"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">
                            <FaLock /> Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="form-control"
                            placeholder="Enter your password"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary btn-lg btn-block"
                        disabled={loading}
                    >
                        {loading ? 'Signing in...' : <><FaSignInAlt /> Sign In</>}
                    </button>
                </form>

                <div className="auth-footer">
                    <p>
                        Don't have an account? <Link to="/signup">Sign Up</Link>
                    </p>
                    <p>
                        <Link to="/">← Back to Home</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
