/**
 * Firebase Configuration
 * Sathuragiri Motor Works - Service Center Management System
 */
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getDatabase } from 'firebase/database';
import { getAnalytics } from 'firebase/analytics';

// Firebase configuration - Sathuragiri Motor Works
const firebaseConfig = {
  apiKey: "AIzaSyBgUC5tv0QR9C9edXkfEwWFsNbh0WecAto",
  authDomain: "sathuragiri-motor-works.firebaseapp.com",
  databaseURL: "https://sathuragiri-motor-works-default-rtdb.firebaseio.com",
  projectId: "sathuragiri-motor-works",
  storageBucket: "sathuragiri-motor-works.firebasestorage.app",
  messagingSenderId: "301708566480",
  appId: "1:301708566480:web:2ccd1ff01a7db7d62723d5",
  measurementId: "G-8539B352GF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app);
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

export default app;
