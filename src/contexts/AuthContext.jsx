/**
 * Authentication Context
 * Provides authentication state and methods throughout the app
 * Supports Email/Password and Google Sign-In
 */
import React, { createContext, useContext, useState, useEffect } from 'react';
import {
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
    updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [userProfile, setUserProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    // Google Auth Provider
    const googleProvider = new GoogleAuthProvider();

    // Save user profile to Firestore
    const saveUserProfile = async (user, additionalData = {}) => {
        try {
            const userRef = doc(db, 'users', user.uid);
            const userSnap = await getDoc(userRef);

            if (!userSnap.exists()) {
                // New user - create profile
                const userData = {
                    uid: user.uid,
                    email: user.email,
                    displayName: user.displayName || additionalData.displayName || '',
                    photoURL: user.photoURL || '',
                    phoneNumber: additionalData.phoneNumber || '',
                    createdAt: new Date(),
                    role: 'user' // Default role
                };
                await setDoc(userRef, userData);
                setUserProfile(userData);
            } else {
                // Existing user - fetch profile
                setUserProfile(userSnap.data());
            }
        } catch (error) {
            console.error('Error saving user profile:', error);
        }
    };

    // Sign in with email and password
    const login = async (email, password) => {
        try {
            const result = await signInWithEmailAndPassword(auth, email, password);
            await saveUserProfile(result.user);
            return { success: true, user: result.user };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    // Sign up with email and password
    const signup = async (email, password, displayName = '', phoneNumber = '') => {
        try {
            const result = await createUserWithEmailAndPassword(auth, email, password);

            // Update display name
            if (displayName) {
                await updateProfile(result.user, { displayName });
            }

            // Save user profile to Firestore
            await saveUserProfile(result.user, { displayName, phoneNumber });

            return { success: true, user: result.user };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    // Sign in with Google
    const signInWithGoogle = async () => {
        try {
            const result = await signInWithPopup(auth, googleProvider);
            await saveUserProfile(result.user);
            return { success: true, user: result.user };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    // Logout
    const logout = async () => {
        try {
            await signOut(auth);
            setUserProfile(null);
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    // Fetch user profile from Firestore
    const fetchUserProfile = async (uid) => {
        try {
            const userRef = doc(db, 'users', uid);
            const userSnap = await getDoc(userRef);
            if (userSnap.exists()) {
                setUserProfile(userSnap.data());
            }
        } catch (error) {
            console.error('Error fetching user profile:', error);
        }
    };

    // Listen for auth state changes
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setCurrentUser(user);
            if (user) {
                await fetchUserProfile(user.uid);
            } else {
                setUserProfile(null);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const value = {
        currentUser,
        userProfile,
        login,
        signup,
        signInWithGoogle,
        logout,
        loading
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
