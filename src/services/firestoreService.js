/**
 * Firestore Service
 * Handles all database operations for the application
 */
import {
    collection,
    doc,
    getDocs,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    limit,
    Timestamp,
    increment
} from 'firebase/firestore';
import { db } from '../config/firebase';

// Collection names
const COLLECTIONS = {
    SERVICES: 'services',
    STOCK: 'stock',
    SUPPLIERS: 'suppliers',
    BOOKINGS: 'serviceBookings',
    INVOICES: 'invoices',
    PAYMENTS: 'payments',
    REPORTS: 'reports'
};

// ==================== SERVICES ====================
export const getServices = async () => {
    try {
        const querySnapshot = await getDocs(collection(db, COLLECTIONS.SERVICES));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting services:', error);
        throw error;
    }
};

export const getActiveServices = async () => {
    try {
        const q = query(
            collection(db, COLLECTIONS.SERVICES),
            where('active', '==', true)
        );
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting active services:', error);
        throw error;
    }
};

export const addService = async (serviceData) => {
    try {
        const docRef = await addDoc(collection(db, COLLECTIONS.SERVICES), {
            ...serviceData,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now()
        });
        return docRef.id;
    } catch (error) {
        console.error('Error adding service:', error);
        throw error;
    }
};

export const updateService = async (id, serviceData) => {
    try {
        await updateDoc(doc(db, COLLECTIONS.SERVICES, id), {
            ...serviceData,
            updatedAt: Timestamp.now()
        });
    } catch (error) {
        console.error('Error updating service:', error);
        throw error;
    }
};

export const deleteService = async (id) => {
    try {
        await deleteDoc(doc(db, COLLECTIONS.SERVICES, id));
    } catch (error) {
        console.error('Error deleting service:', error);
        throw error;
    }
};

// ==================== STOCK ====================
export const getStock = async () => {
    try {
        const querySnapshot = await getDocs(collection(db, COLLECTIONS.STOCK));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting stock:', error);
        throw error;
    }
};

export const getLowStockItems = async () => {
    try {
        const querySnapshot = await getDocs(collection(db, COLLECTIONS.STOCK));
        const allStock = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        return allStock.filter(item => item.quantityAvailable <= item.minStockLevel);
    } catch (error) {
        console.error('Error getting low stock items:', error);
        throw error;
    }
};

export const addStockItem = async (stockData) => {
    try {
        const docRef = await addDoc(collection(db, COLLECTIONS.STOCK), {
            ...stockData,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now()
        });
        return docRef.id;
    } catch (error) {
        console.error('Error adding stock item:', error);
        throw error;
    }
};

export const updateStockItem = async (id, stockData) => {
    try {
        await updateDoc(doc(db, COLLECTIONS.STOCK, id), {
            ...stockData,
            updatedAt: Timestamp.now()
        });
    } catch (error) {
        console.error('Error updating stock item:', error);
        throw error;
    }
};

export const reduceStock = async (id, quantity) => {
    try {
        await updateDoc(doc(db, COLLECTIONS.STOCK, id), {
            quantityAvailable: increment(-quantity),
            updatedAt: Timestamp.now()
        });
    } catch (error) {
        console.error('Error reducing stock:', error);
        throw error;
    }
};

export const deleteStockItem = async (id) => {
    try {
        await deleteDoc(doc(db, COLLECTIONS.STOCK, id));
    } catch (error) {
        console.error('Error deleting stock item:', error);
        throw error;
    }
};

// ==================== SUPPLIERS ====================
export const getSuppliers = async () => {
    try {
        const querySnapshot = await getDocs(collection(db, COLLECTIONS.SUPPLIERS));
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting suppliers:', error);
        throw error;
    }
};

export const addSupplier = async (supplierData) => {
    try {
        const docRef = await addDoc(collection(db, COLLECTIONS.SUPPLIERS), {
            ...supplierData,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now()
        });
        return docRef.id;
    } catch (error) {
        console.error('Error adding supplier:', error);
        throw error;
    }
};

export const updateSupplier = async (id, supplierData) => {
    try {
        await updateDoc(doc(db, COLLECTIONS.SUPPLIERS, id), {
            ...supplierData,
            updatedAt: Timestamp.now()
        });
    } catch (error) {
        console.error('Error updating supplier:', error);
        throw error;
    }
};

export const deleteSupplier = async (id) => {
    try {
        await deleteDoc(doc(db, COLLECTIONS.SUPPLIERS, id));
    } catch (error) {
        console.error('Error deleting supplier:', error);
        throw error;
    }
};

// ==================== BOOKINGS ====================
export const getBookings = async () => {
    try {
        const querySnapshot = await getDocs(
            query(collection(db, COLLECTIONS.BOOKINGS), orderBy('createdAt', 'desc'))
        );
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting bookings:', error);
        throw error;
    }
};

export const getBookingsByStatus = async (status) => {
    try {
        const q = query(
            collection(db, COLLECTIONS.BOOKINGS),
            where('status', '==', status),
            orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting bookings by status:', error);
        throw error;
    }
};

export const addBooking = async (bookingData) => {
    try {
        const docRef = await addDoc(collection(db, COLLECTIONS.BOOKINGS), {
            ...bookingData,
            status: 'Pending',
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now()
        });
        return docRef.id;
    } catch (error) {
        console.error('Error adding booking:', error);
        throw error;
    }
};

export const updateBookingStatus = async (id, status) => {
    try {
        await updateDoc(doc(db, COLLECTIONS.BOOKINGS, id), {
            status,
            updatedAt: Timestamp.now()
        });
    } catch (error) {
        console.error('Error updating booking status:', error);
        throw error;
    }
};

export const updateBooking = async (id, bookingData) => {
    try {
        await updateDoc(doc(db, COLLECTIONS.BOOKINGS, id), {
            ...bookingData,
            updatedAt: Timestamp.now()
        });
    } catch (error) {
        console.error('Error updating booking:', error);
        throw error;
    }
};

export const getUserBookings = async (userEmail) => {
    try {
        const q = query(
            collection(db, COLLECTIONS.BOOKINGS),
            where('email', '==', userEmail),
            orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting user bookings:', error);
        throw error;
    }
};

// ==================== INVOICES ====================
export const getInvoices = async () => {
    try {
        const querySnapshot = await getDocs(
            query(collection(db, COLLECTIONS.INVOICES), orderBy('createdAt', 'desc'))
        );
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting invoices:', error);
        throw error;
    }
};

export const getInvoiceById = async (id) => {
    try {
        const docRef = await getDoc(doc(db, COLLECTIONS.INVOICES, id));
        if (docRef.exists()) {
            return { id: docRef.id, ...docRef.data() };
        }
        return null;
    } catch (error) {
        console.error('Error getting invoice:', error);
        throw error;
    }
};

export const generateInvoiceNumber = async () => {
    try {
        const querySnapshot = await getDocs(collection(db, COLLECTIONS.INVOICES));
        const count = querySnapshot.size + 1;
        const date = new Date();
        const year = date.getFullYear().toString().slice(-2);
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        return `SMW${year}${month}${count.toString().padStart(4, '0')}`;
    } catch (error) {
        console.error('Error generating invoice number:', error);
        throw error;
    }
};

export const addInvoice = async (invoiceData) => {
    try {
        const invoiceNumber = await generateInvoiceNumber();
        const docRef = await addDoc(collection(db, COLLECTIONS.INVOICES), {
            ...invoiceData,
            invoiceNumber,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now()
        });
        return { id: docRef.id, invoiceNumber };
    } catch (error) {
        console.error('Error adding invoice:', error);
        throw error;
    }
};

export const updateInvoice = async (id, invoiceData) => {
    try {
        await updateDoc(doc(db, COLLECTIONS.INVOICES, id), {
            ...invoiceData,
            updatedAt: Timestamp.now()
        });
    } catch (error) {
        console.error('Error updating invoice:', error);
        throw error;
    }
};

// ==================== PAYMENTS ====================
export const getPayments = async () => {
    try {
        const querySnapshot = await getDocs(
            query(collection(db, COLLECTIONS.PAYMENTS), orderBy('createdAt', 'desc'))
        );
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting payments:', error);
        throw error;
    }
};

export const addPayment = async (paymentData) => {
    try {
        const docRef = await addDoc(collection(db, COLLECTIONS.PAYMENTS), {
            ...paymentData,
            createdAt: Timestamp.now()
        });
        return docRef.id;
    } catch (error) {
        console.error('Error adding payment:', error);
        throw error;
    }
};

// ==================== REPORTS ====================
export const getDashboardStats = async () => {
    try {
        const [bookings, invoices, stock] = await Promise.all([
            getDocs(collection(db, COLLECTIONS.BOOKINGS)),
            getDocs(collection(db, COLLECTIONS.INVOICES)),
            getDocs(collection(db, COLLECTIONS.STOCK))
        ]);

        const allBookings = bookings.docs.map(doc => doc.data());
        const allInvoices = invoices.docs.map(doc => doc.data());
        const allStock = stock.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        const totalBookings = allBookings.length;
        const pendingBookings = allBookings.filter(b => b.status === 'Pending').length;
        const completedBookings = allBookings.filter(b => b.status === 'Completed').length;
        const inProgressBookings = allBookings.filter(b => b.status === 'In Progress').length;

        const totalRevenue = allInvoices
            .filter(inv => inv.paymentStatus === 'Paid')
            .reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);

        const lowStockItems = allStock.filter(
            item => item.quantityAvailable <= item.minStockLevel
        );

        return {
            totalBookings,
            pendingBookings,
            completedBookings,
            inProgressBookings,
            totalRevenue,
            lowStockCount: lowStockItems.length,
            lowStockItems
        };
    } catch (error) {
        console.error('Error getting dashboard stats:', error);
        throw error;
    }
};

export const getReportData = async (type, startDate, endDate) => {
    try {
        const start = Timestamp.fromDate(new Date(startDate));
        const end = Timestamp.fromDate(new Date(endDate));

        switch (type) {
            case 'service':
                const bookingsQ = query(
                    collection(db, COLLECTIONS.BOOKINGS),
                    where('createdAt', '>=', start),
                    where('createdAt', '<=', end)
                );
                const bookingsSnapshot = await getDocs(bookingsQ);
                return bookingsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            case 'revenue':
                const invoicesQ = query(
                    collection(db, COLLECTIONS.INVOICES),
                    where('createdAt', '>=', start),
                    where('createdAt', '<=', end)
                );
                const invoicesSnapshot = await getDocs(invoicesQ);
                return invoicesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

            case 'stock':
                return await getStock();

            case 'supplier':
                return await getSuppliers();

            default:
                return [];
        }
    } catch (error) {
        console.error('Error getting report data:', error);
        throw error;
    }
};

export { COLLECTIONS };
