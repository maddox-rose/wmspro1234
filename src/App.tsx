import React, { useState, useEffect } from 'react';
import LoginPage from '../components/LoginPage';
import DashboardPage from '../components/DashboardPage';
import OrdersPage from '../components/OrdersPage';
import InventoryPage from '../components/InventoryPage';
import CustomersPage from '../components/CustomersPage';
import AuditPage from '../components/AuditPage';
import SettingsPage from '../components/SettingsPage';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import Loader from '../components/Loader';
import * as firestoreService from '../services/firestoreService';

const App = () => {
    const [user, setUser] = useState(null);
    const [currentPage, setCurrentPage] = useState('dashboard');
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [productsData, ordersData, customersData] = await Promise.all([
                firestoreService.fetchProducts(),
                firestoreService.fetchOrders(),
                firestoreService.fetchCustomers(),
            ]);
            setProducts(productsData || []);
            setOrders(ordersData || []);
            setCustomers(customersData || []);
            setError('');
        } catch (err) {
            console.error(err);
            setError('Failed to fetch data. Please check the console for more details.');
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = (authenticatedUser) => {
        setUser(authenticatedUser);
    };

    const handleLogout = () => {
        setUser(null);
        setProducts([]);
        setOrders([]);
        setCustomers([]);
        setCurrentPage('dashboard');
    };
    
    const handleNavigate = (page) => {
        setCurrentPage(page);
    };

    const renderPage = () => {
        if (loading) {
            return <Loader />;
        }
        if (error) {
            return <div className="p-8 text-red-400">{error}</div>;
        }
        switch (currentPage) {
            case 'dashboard':
                return <DashboardPage products={products} orders={orders} customers={customers} />;
            case 'orders':
                return <OrdersPage orders={orders} customers={customers} products={products} onRefresh={fetchData} />;
            case 'inventory':
                return <InventoryPage products={products} onRefresh={fetchData} />;
            case 'customers':
                return <CustomersPage customers={customers} onRefresh={fetchData} />;
            case 'audit':
                return <AuditPage />;
            case 'settings':
                return <SettingsPage />;
            default:
                return <DashboardPage products={products} orders={orders} customers={customers} />;
        }
    };

    if (!user) {
        return <LoginPage onLogin={handleLogin} />;
    }

    return (
        <div className="flex h-screen bg-gray-900 text-white">
            <Sidebar onNavigate={handleNavigate} currentPage={currentPage} />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header 
                    title={currentPage.charAt(0).toUpperCase() + currentPage.slice(1)} 
                    user={user} 
                    onLogout={handleLogout}
                    onSettingsClick={() => handleNavigate('settings')}
                />
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-900 p-6">
                    {renderPage()}
                </main>
            </div>
        </div>
    );
};

export default App;
