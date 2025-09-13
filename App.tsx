
import React, { useState, useEffect, useCallback } from 'react';
import CustomersPage from './components/CustomersPage';
import InventoryPage from './components/InventoryPage';
import { ActiveOrdersPage, CompletedOrdersPage } from './components/OrdersPage';
import AuditPage from './components/AuditPage';
import DashboardPage from './components/DashboardPage';
import WarehouseConfigPage from './components/WarehouseConfigPage'; // Import the new component
import * as firestoreService from './services/firestoreService';
import { firebaseConfig } from './firebase/credentials';

// --- SVG Icons (as components) ---
const HomeIcon = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline>
  </svg>
);

const PackageIcon = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line>
  </svg>
);

const ShoppingCartIcon = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
    </svg>
);

const UsersIcon = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
    </svg>
);

const HistoryIcon = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M3 3v5h5"></path><path d="M3.05 13A9 9 0 1 0 6 5.3L3 8"></path>
    </svg>
);

const SettingsIcon = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 0 2.4l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1 0-2.4l.15-.08a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle>
    </svg>
);

const UserCircleIcon = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="10" r="3"></circle><path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662"></path>
  </svg>
);

type PageConfig = {
    title: string;
    component: React.ComponentType<any>;
    icon: React.ComponentType<{ className?: string }>;
    section?: 'Orders' | 'Management';
};

// Helper to safely log Firestore errors without crashing on circular structures
const logServiceError = (context: string, error: any) => {
    // A simplified logger that avoids serializing complex Firestore error objects.
    const message = error?.message || 'An unknown error occurred.';
    const code = error?.code || 'N/A';
    console.error(`[Firestore Error] Context: ${context} | Code: ${code} | Message: ${message}`);
    // We intentionally do not log the full 'error' object to prevent circular structure issues.
};

const App = () => {
    const [activePage, setActivePage] = useState('dashboard');
    const [products, setProducts] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [auditLog, setAuditLog] = useState([]);
    const [layout, setLayout] = useState(null);
    const [locationConfigs, setLocationConfigs] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<{ message: string, code?: string } | null>(null);
    const [isOnline, setIsOnline] = useState(navigator.onLine);

    const pages: { [key: string]: PageConfig } = {
        dashboard: { title: 'Dashboard', component: DashboardPage, icon: HomeIcon },
        inventory: { title: 'Inventory', component: InventoryPage, icon: PackageIcon },
        activeOrders: { title: 'Active Orders', component: ActiveOrdersPage, icon: ShoppingCartIcon, section: 'Orders' },
        completedOrders: { title: 'Completed Orders', component: CompletedOrdersPage, icon: ShoppingCartIcon, section: 'Orders' },
        customers: { title: 'Customers', component: CustomersPage, icon: UsersIcon, section: 'Management' },
        warehouseConfig: { title: 'Warehouse Config', component: WarehouseConfigPage, icon: SettingsIcon, section: 'Management' },
        audit: { title: 'Audit Trail', component: AuditPage, icon: HistoryIcon, section: 'Management' },
    };

    const logAction = useCallback(async (action, details) => {
        try {
            const newLogEntry = {
                action,
                details,
                user: 'Admin'
            };
            const addedLog = await firestoreService.addAuditLog(newLogEntry);
            setAuditLog(prev => [addedLog, ...prev]);
        } catch (error) {
            logServiceError('addAuditLog', error);
        }
    }, []);

    const fetchData = useCallback(async () => {
        setError(null);
        setLoading(true);
        try {
            const [customersData, productsData, ordersData, auditLogData, layoutData, locationConfigsData] = await Promise.all([
                firestoreService.fetchCustomers(),
                firestoreService.fetchProducts(),
                firestoreService.fetchOrders(),
                firestoreService.fetchAuditLog(),
                firestoreService.fetchLayout(),
                firestoreService.fetchLocationConfigs()
            ]);
            setCustomers(customersData);
            setProducts(productsData);
            setOrders(ordersData);
            setAuditLog(auditLogData);
            setLayout(layoutData);
            setLocationConfigs(locationConfigsData);
            setError(null);
            setIsOnline(true);
        } catch (err: any) {
            logServiceError('fetchInitialData', err);
            setError({ message: "Connection to Database Failed.", code: err.code });
            setIsOnline(false);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();

        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [fetchData]);

    // --- Customer Handlers ---
    const handleAddCustomer = async (customer) => {
        try {
            const newCustomer = await firestoreService.addCustomer(customer);
            setCustomers(prev => [newCustomer, ...prev]);
            logAction('Created Customer', `New customer added: ${customer.name}`);
        } catch (error) { logServiceError('addCustomer', error); }
    };
    const handleUpdateCustomer = async (customer) => {
        try {
            await firestoreService.updateCustomer(customer);
            setCustomers(prev => prev.map(c => c.id === customer.id ? customer : c));
            logAction('Updated Customer', `Customer updated: ${customer.name} (ID: ${customer.id})`);
        } catch (error) { logServiceError('updateCustomer', error); }
    };
    const handleDeleteCustomer = async (id) => {
        try {
            const customerToDelete = customers.find(c => c.id === id);
            await firestoreService.deleteCustomer(id);
            setCustomers(prev => prev.filter(c => c.id !== id));
            logAction('Deleted Customer', `Customer deleted: ${customerToDelete?.name} (ID: ${id})`);
        } catch (error) { logServiceError('deleteCustomer', error); }
    };

    // --- Product Handlers ---
    const handleAddProduct = async (product) => {
        try {
            const newProduct = await firestoreService.addProduct(product);
            setProducts(prev => [newProduct, ...prev]);
            logAction('Created Product', `New product added: ${product.name || product.sku}`);
        } catch (error) { logServiceError('addProduct', error); }
    };
    const handleUpdateProduct = async (product) => {
        try {
            await firestoreService.updateProduct(product);
            setProducts(prev => prev.map(p => p.id === product.id ? product : p));
            logAction('Updated Product', `Product updated: ${product.name || product.sku} (ID: ${product.id})`);
        } catch (error) { logServiceError('updateProduct', error); }
    };
    const handleDeleteProduct = async (id) => {
        try {
            const productToDelete = products.find(p => p.id === id);
            await firestoreService.deleteProduct(id);
            setProducts(prev => prev.filter(p => p.id !== id));
            logAction('Deleted Product', `Product deleted: ${productToDelete?.name || productToDelete?.sku} (ID: ${id})`);
        } catch (error) { logServiceError('deleteProduct', error); }
    };
    const handleBulkAddProducts = async (newProducts) => {
        try {
            const addedProducts = await firestoreService.addMultipleProducts(newProducts);
            setProducts(prev => [...addedProducts, ...prev]);
            logAction('Bulk Add Products', `Added ${addedProducts.length} new products via CSV import.`);
        } catch (error) {
            logServiceError('bulkAddProducts', error);
        }
    };
    
    // --- Order Handlers ---
    const handleAddOrder = async (order) => {
        try {
            const newOrder = await firestoreService.addOrder(order);
            setOrders(prev => [newOrder, ...prev]);
            logAction('Created Order', `New order added: #${order.pickReference}`);
        } catch (error) { logServiceError('addOrder', error); }
    };
    const handleUpdateOrder = async (order) => {
        try {
            await firestoreService.updateOrder(order);
            setOrders(prev => prev.map(o => o.id === order.id ? order : o));
            logAction('Updated Order', `Order updated: #${order.pickReference} (ID: ${order.id})`);
        } catch (error) { logServiceError('updateOrder', error); }
    };
    const handleDeleteOrder = async (id) => {
        try {
            const orderToDelete = orders.find(o => o.id === id);
            await firestoreService.deleteOrder(id);
            setOrders(prev => prev.filter(o => o.id !== id));
            logAction('Deleted Order', `Order deleted: #${orderToDelete?.pickReference} (ID: ${id})`);
        } catch (error) { logServiceError('deleteOrder', error); }
    };

    // --- Config Handlers ---
    const handleUpdateLayout = async (newLayout) => {
        try {
            await firestoreService.updateLayout(newLayout);
            setLayout({ ...newLayout });
            logAction('Updated Layout', 'Warehouse layout configuration was updated.');
        } catch (error) {
            logServiceError('updateLayout', error);
        }
    };
    const handleUpdateLocationConfigs = async (newConfigs) => {
        try {
            await firestoreService.updateLocationConfigs(newConfigs);
            setLocationConfigs({ ...newConfigs });
            logAction('Updated Location Configs', 'Location naming convention was updated.');
        } catch (error) {
            logServiceError('updateLocationConfigs', error);
        }
    };

    const pageProps = {
        dashboard: {
        },
        inventory: {
            products, customers, orders, auditLog, logAction,
            onAdd: handleAddProduct,
            onUpdate: handleUpdateProduct,
            onDelete: handleDeleteProduct,
            onBulkAdd: handleBulkAddProducts,
        },
        customers: {
            customers, logAction,
            onAdd: handleAddCustomer,
            onUpdate: handleUpdateCustomer,
            onDelete: handleDeleteCustomer,
        },
        activeOrders: {
            allOrders: orders, customers, products, logAction,
            onAdd: handleAddOrder,
            onUpdate: handleUpdateOrder,
            onDelete: handleDeleteOrder,
        },
        completedOrders: {
            allOrders: orders, customers, products, logAction,
            onAdd: handleAddOrder,
            onUpdate: handleUpdateOrder,
            onDelete: handleDeleteOrder,
        },
        warehouseConfig: {
            layout,
            locationConfigs,
            onUpdateLayout: handleUpdateLayout,
            onUpdateLocationConfigs: handleUpdateLocationConfigs,
            logAction,
        },
        audit: {
            auditLog
        }
    };
    
    if (loading) {
        return <div className="flex justify-center items-center h-screen bg-gray-900 text-white">Loading...</div>;
    }

    if (error) {
        const isDefaultConfig = firebaseConfig.apiKey.includes("YOUR_") || firebaseConfig.projectId.includes("YOUR_");
        return (
            <div className="flex flex-col justify-center items-center h-screen bg-gray-900 text-center px-4">
                <h2 className="text-2xl font-bold text-red-400 mb-4">{error.message}</h2>
                {isDefaultConfig ? (
                    <p className="text-gray-400 mb-6 max-w-md">
                        It looks like the default Firebase configuration is being used. Please update the placeholder values in the <strong>firebase/credentials.ts</strong> file with your own project's configuration from the Firebase console.
                    </p>
                ) : (
                    <div className="text-gray-400 mb-6 max-w-2xl text-left bg-gray-800 p-6 rounded-lg border border-gray-700">
                        {error.code === 'unavailable' && (
                             <p className="text-yellow-200 bg-yellow-900/50 p-4 rounded-md mb-4 text-sm">
                                <strong>Specific Error Detected: "unavailable".</strong> This is the most common error and it almost always points to an issue with your <strong>API Key Restrictions</strong>. Please check this first.
                            </p>
                        )}
                         {error.code === 'permission-denied' && (
                             <p className="text-yellow-200 bg-yellow-900/50 p-4 rounded-md mb-4 text-sm">
                                <strong>Specific Error Detected: "permission-denied".</strong> This error means your request reached Firestore, but was blocked by your <strong>Security Rules</strong>.
                            </p>
                        )}
                        <p className="font-semibold text-white mb-3">This can happen for a few common reasons:</p>
                        <ul className="list-disc list-inside space-y-4">
                             <li>
                                <strong>API Key Restrictions (Most Likely Cause):</strong> Your API key might be restricted. Go to the <a href={`https://console.cloud.google.com/apis/credentials?project=${firebaseConfig.projectId}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Google Cloud Console</a>, find your API key, and ensure it has no "HTTP referrers" restrictions or that your development domain (like `localhost`) is explicitly allowed.
                            </li>
                            <li><strong>Cloud Firestore API Not Enabled:</strong> Ensure the Firestore API is enabled for your project. Visit <a href={`https://console.cloud.google.com/apis/library/firestore.googleapis.com?project=${firebaseConfig.projectId}`} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">this link</a> to check and enable it.</li>
                            <li>
                                <strong>Security Rules:</strong> Your Firestore security rules might be blocking access. For development, you can set them to allow all reads and writes in your Firebase Console under Firestore Database &gt; Rules.
                                <pre className="bg-gray-900 p-2 rounded-md text-xs mt-2 text-gray-300 overflow-x-auto">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}`}
                                </pre>
                            </li>
                            <li><strong>Network Issues:</strong> A firewall, proxy, or ad-blocker might be blocking the connection to `firestore.googleapis.com`.</li>
                        </ul>
                    </div>
                )}
                <button
                    onClick={fetchData}
                    className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-blue-500"
                >
                    Retry Connection
                </button>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gray-900 text-white">
            {/* Sidebar Navigation */}
            <aside className="w-64 bg-gray-900 text-gray-300 flex flex-col border-r border-gray-700/50">
                <div className="h-16 flex items-center justify-center text-2xl font-bold text-white border-b border-gray-700/50">
                    <div className="flex items-center gap-x-2">
                        <span>WMS Pro</span>
                        <span
                            className={`w-3 h-3 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}
                            title={isOnline ? 'Status: Online' : 'Status: Offline'}
                        ></span>
                    </div>
                </div>
                <nav className="flex-1 px-4 py-6 space-y-4">
                    {/* Main Nav */}
                    <ul className="space-y-2">
                        {Object.entries(pages).map(([key, page]) => !page.section && (
                            <li key={key}>
                                <button onClick={() => setActivePage(key)} className={`flex items-center w-full px-4 py-2 rounded-md transition-colors duration-200 ${activePage === key ? 'bg-blue-600 text-white' : 'hover:bg-gray-700'}`}>
                                    <page.icon className="w-5 h-5 mr-3" />
                                    <span>{page.title}</span>
                                </button>
                            </li>
                        ))}
                    </ul>

                    {/* Sections */}
                    {['Orders', 'Management'].map(section => (
                        <div key={section}>
                            <h3 className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">{section}</h3>
                            <ul className="space-y-2">
                                {Object.entries(pages).map(([key, page]) => page.section === section && (
                                    <li key={key}>
                                        <button onClick={() => setActivePage(key)} className={`flex items-center w-full px-4 py-2 rounded-md transition-colors duration-200 ${activePage === key ? 'bg-blue-600 text-white' : 'hover:bg-gray-700'}`}>
                                            <page.icon className="w-5 h-5 mr-3" />
                                            <span>{page.title}</span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </nav>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="bg-gray-900 border-b border-gray-700/50">
                    <div className="flex justify-between items-center px-6 py-4">
                        <h1 className="text-2xl font-semibold text-white">{pages[activePage].title}</h1>
                        <div className="flex items-center space-x-3">
                            <UserCircleIcon className="w-7 h-7 text-gray-400" />
                            <span className="text-white font-medium">Admin User</span>
                        </div>
                    </div>
                </header>

                <main className="flex-1 p-6 overflow-y-auto">
                    {React.createElement(pages[activePage].component, pageProps[activePage])}
                </main>
            </div>
        </div>
    );
};

export default App;
