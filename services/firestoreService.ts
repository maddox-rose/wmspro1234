
import { db, persistencePromise } from '../firebase/config';
import { 
    collection, 
    getDocs, 
    addDoc, 
    updateDoc, 
    deleteDoc, 
    doc,
    writeBatch,
    setDoc,
    getDoc,
    query,
    where,
    orderBy,
    Timestamp
} from "firebase/firestore";

// --- Utility to convert Firestore Timestamps to JS Dates ---
const convertTimestamps = (data) => {
    if (data === null || typeof data !== 'object') {
        return data;
    }

    if (data instanceof Timestamp) {
        return data.toDate();
    }

    if (Array.isArray(data)) {
        return data.map(item => convertTimestamps(item));
    }

    const convertedData = {};
    for (const key in data) {
        if (data.hasOwnProperty(key)) {
            convertedData[key] = convertTimestamps(data[key]);
        }
    }
    return convertedData;
};


const getDocsWithId = (snapshot) => {
    // Add serverTimestamps: 'estimate' to handle offline cases gracefully.
    // This prevents circular reference errors when fetching data with pending server timestamps.
    return snapshot.docs.map(doc => {
        try {
            return { 
                id: doc.id, 
                ...convertTimestamps(doc.data({ serverTimestamps: 'estimate' })) 
            }
        } catch (e) {
            const message = e?.message || 'An unknown error occurred.';
            console.error(`Error processing document ${doc.id}: ${message}`);
            // Return a document with an error flag to prevent a crash and help with debugging
            return { id: doc.id, _error: true, message: message };
        }
    });
}

// --- Centralized Error Handler ---
const handleFirestoreError = (error, context) => {
    // Log a simplified, safe-to-serialize error message.
    const message = error?.message || 'An unknown Firestore error occurred.';
    const code = error?.code || 'N/A';
    console.error(`[Firestore Service] Error in ${context}: (${code}) ${message}`);

    // Create and throw a new, simple error to prevent circular structure issues.
    // The calling code (e.g., in App.tsx) will catch this simplified error.
    const simpleError = new Error(message);
    // FIX: The standard Error object doesn't have a `code` property. Cast to `any` to dynamically add it for the app's error handling.
    (simpleError as any).code = code;
    throw simpleError;
};

// --- Authentication ---
export const authenticateUser = async (username, password) => {
    try {
        await persistencePromise;
        const usersRef = collection(db, "users");
        const q = query(usersRef, where("username", "==", username));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            console.log("Authentication failed: User not found.");
            return null;
        }

        const userDoc = querySnapshot.docs[0];
        const userData = convertTimestamps(userDoc.data({ serverTimestamps: 'estimate' }));
        
        if (userData.password === password) {
            const { password, ...userToReturn } = { id: userDoc.id, ...userData };
            return userToReturn;
        } else {
            console.log("Authentication failed: Incorrect password.");
            return null;
        }
    } catch (error) {
        handleFirestoreError(error, 'authenticateUser');
        return null; // Ensure null is returned on error to prevent crash
    }
};

// Users
export const fetchUsers = async () => {
    try {
        await persistencePromise;
        const snapshot = await getDocs(collection(db, "users"));
        return getDocsWithId(snapshot);
    } catch (error) {
        handleFirestoreError(error, 'fetchUsers');
    }
};
export const addUser = async (user) => {
    try {
        await persistencePromise;
        const docRef = await addDoc(collection(db, "users"), user);
        return { id: docRef.id, ...user };
    } catch (error) {
        handleFirestoreError(error, 'addUser');
    }
};
export const updateUser = async (user) => {
    try {
        await persistencePromise;
        const { id, ...data } = user;
        return updateDoc(doc(db, "users", id), data);
    } catch (error) {
        handleFirestoreError(error, 'updateUser');
    }
};
export const deleteUser = async (id) => {
    try {
        await persistencePromise;
        return deleteDoc(doc(db, "users", id));
    } catch (error) {
        handleFirestoreError(error, 'deleteUser');
    }
};

// Customers
export const fetchCustomers = async () => {
    try {
        await persistencePromise;
        const snapshot = await getDocs(collection(db, "customers"));
        return getDocsWithId(snapshot);
    } catch (error) {
        handleFirestoreError(error, 'fetchCustomers');
    }
};
export const addCustomer = async (customer) => {
    try {
        await persistencePromise;
        const docRef = await addDoc(collection(db, "customers"), customer);
        return { id: docRef.id, ...customer };
    } catch (error) {
        handleFirestoreError(error, 'addCustomer');
    }
};
export const updateCustomer = async (customer) => {
    try {
        await persistencePromise;
        const { id, ...data } = customer;
        return updateDoc(doc(db, "customers", id), data);
    } catch (error) {
        handleFirestoreError(error, 'updateCustomer');
    }
};
export const deleteCustomer = async (id) => {
    try {
        await persistencePromise;
        return deleteDoc(doc(db, "customers", id));
    } catch (error) {
        handleFirestoreError(error, 'deleteCustomer');
    }
};

// Products
export const fetchProducts = async () => {
    try {
        await persistencePromise;
        const snapshot = await getDocs(collection(db, "products"));
        return getDocsWithId(snapshot);
    } catch (error) {
        handleFirestoreError(error, 'fetchProducts');
    }
};
export const addProduct = async (product) => {
    try {
        await persistencePromise;
        const docRef = await addDoc(collection(db, "products"), product);
        return { id: docRef.id, ...product };
    } catch (error) {
        handleFirestoreError(error, 'addProduct');
    }
};
export const addMultipleProducts = async (products) => {
    try {
        await persistencePromise;
        const batch = writeBatch(db);
        const addedProducts = [];
        products.forEach((product) => {
            const docRef = doc(collection(db, "products"));
            batch.set(docRef, product);
            addedProducts.push({ id: docRef.id, ...product });
        });
        await batch.commit();
        return addedProducts;
    } catch (error) {
        handleFirestoreError(error, 'addMultipleProducts');
    }
};
export const updateProduct = async (product) => {
    try {
        await persistencePromise;
        const { id, ...data } = product;
        return updateDoc(doc(db, "products", id), data);
    } catch (error) {
        handleFirestoreError(error, 'updateProduct');
    }
};
export const deleteProduct = async (id) => {
    try {
        await persistencePromise;
        return deleteDoc(doc(db, "products", id));
    } catch (error) {
        handleFirestoreError(error, 'deleteProduct');
    }
};

// Orders
export const fetchOrders = async () => {
    try {
        await persistencePromise;
        const snapshot = await getDocs(collection(db, "orders"));
        return getDocsWithId(snapshot);
    } catch (error) {
        handleFirestoreError(error, 'fetchOrders');
    }
};
export const addOrder = async (order) => {
    try {
        await persistencePromise;
        const docRef = await addDoc(collection(db, "orders"), order);
        return { id: docRef.id, ...order };
    } catch (error) {
        handleFirestoreError(error, 'addOrder');
    }
};
export const updateOrder = async (order) => {
    try {
        await persistencePromise;
        const { id, ...data } = order;
        return updateDoc(doc(db, "orders", id), data);
    } catch (error) {
        handleFirestoreError(error, 'updateOrder');
    }
};
export const deleteOrder = async (id) => {
    try {
        await persistencePromise;
        return deleteDoc(doc(db, "orders", id));
    } catch (error) {
        handleFirestoreError(error, 'deleteOrder');
    }
};

// Audit Log
export const fetchAuditLog = async () => {
    try {
        await persistencePromise;
        const q = query(collection(db, "auditLog"), orderBy("timestamp", "desc"));
        const snapshot = await getDocs(q);
        return getDocsWithId(snapshot);
    } catch (error) {
        handleFirestoreError(error, 'fetchAuditLog');
    }
};
export const addAuditLog = async (logEntry) => {
    try {
        await persistencePromise;
        const logWithTimestamp = {
            ...logEntry,
            timestamp: new Date()
        };
        const docRef = await addDoc(collection(db, "auditLog"), logWithTimestamp);

        return {
            id: docRef.id,
            ...logWithTimestamp
        };
    } catch (error) {
        handleFirestoreError(error, 'addAuditLog');
    }
};

// Singleton Configs (Layout, Location Configs)
const fetchConfig = async (collectionName) => {
    await persistencePromise;
    const docRef = doc(db, collectionName, "main");
    try {
        const docSnap = await getDoc(docRef);
        // Add serverTimestamps: 'estimate' to handle offline cases gracefully
        if (docSnap.exists()) {
             try {
                return convertTimestamps(docSnap.data({ serverTimestamps: 'estimate' }));
            } catch (e) {
                const message = e?.message || 'An unknown error occurred.';
                console.error(`Error processing config document '${collectionName}': ${message}`);
                // Return a config with an error flag
                return { _error: true, message: message };
            }
        }
        return null;
    } catch (error) {
        // If we're offline and the document doesn't exist in the cache, getDoc() will throw an 'unavailable' error.
        // We catch this and treat it as if the document doesn't exist, allowing the app to load.
        if (error.code === 'unavailable') {
            console.warn(`Could not fetch config '${collectionName}' while offline (not in cache). Returning null.`);
            return null;
        }
        // For any other type of error, use our handler to throw a simple error.
        handleFirestoreError(error, `fetchConfig:${collectionName}`);
    }
};

const updateConfig = async (collectionName, data) => {
    try {
        await persistencePromise;
        return setDoc(doc(db, collectionName, "main"), data);
    } catch (error) {
        handleFirestoreError(error, `updateConfig:${collectionName}`);
    }
};

export const fetchLayout = async () => fetchConfig("layout");
export const updateLayout = async (layout) => updateConfig("layout", layout);
export const fetchLocationConfigs = async () => fetchConfig("locationConfigs");
export const updateLocationConfigs = async (configs) => updateConfig("locationConfigs", configs);