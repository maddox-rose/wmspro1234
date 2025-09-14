import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, onSnapshot } from 'firebase/firestore';
import { firebaseConfig } from '../firebase/credentials';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- SVG Icons ---
const ListIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>;
const UserIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>;
const BoxIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>;

const TabButton = ({ label, icon, onClick, active }) => (
    <button onClick={onClick} className={`flex flex-col items-center justify-center w-full pt-2 pb-1 text-xs ${active ? 'text-blue-400' : 'text-gray-400'}`}>
        {icon}
        <span>{label}</span>
    </button>
);

const OrdersPage = ({ orders, customers, products }) => {
    if (orders.length === 0) {
        return <div className="p-4 text-center text-gray-400">No active orders.</div>;
    }

    return (
        <div className="p-2 space-y-3">
            {orders.map(order => (
                <div key={order.id} className="bg-gray-800 rounded-lg shadow p-4 space-y-2">
                    <div className="flex justify-between items-center">
                        <h3 className="font-bold text-lg text-white">#{order.pickReference}</h3>
                        <span className={`px-2 py-1 text-xs rounded-full ${order.status === 'Pick Allocated' ? 'bg-yellow-500/20 text-yellow-300' : 'bg-green-500/20 text-green-300'}`}>
                            {order.status}
                        </span>
                    </div>
                    <p className="text-sm text-gray-300">{order.customerName}</p>
                    <p className="text-xs text-gray-400">{order.date}</p>
                    <div className="pt-2 border-t border-gray-700">
                        <p className="text-sm text-white">Total Pallets: {order.lineItems.length}</p>
                    </div>
                </div>
            ))}
        </div>
    );
};

const App = () => {
    const [activeTab, setActiveTab] = useState('Orders');
    const [orders, setOrders] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);

    useEffect(() => {
        const unsubOrders = onSnapshot(collection(db, 'orders'), snapshot => setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))));
        const unsubCustomers = onSnapshot(collection(db, 'customers'), snapshot => setCustomers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))));
        const unsubProducts = onSnapshot(collection(db, 'products'), snapshot => setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))));

        return () => {
            unsubOrders();
            unsubCustomers();
            unsubProducts();
        };
    }, []);

    const activeOrders = orders.filter(o => o.status !== 'Loaded' && o.status !== 'Left Site');

    return (
        <div className="h-screen flex flex-col">
            <header className="bg-gray-800 shadow-md">
                <h1 className="text-xl font-bold text-center text-white p-4">WMS Mobile</h1>
            </header>

            <main className="flex-grow overflow-y-auto pb-20">
                {activeTab === 'Orders' && <OrdersPage orders={activeOrders} customers={customers} products={products} />}
                {activeTab === 'Customers' && <div className="p-4 text-center">Customers Page (TBD)</div>}
                {activeTab === 'Inventory' && <div className="p-4 text-center">Inventory Page (TBD)</div>}
            </main>

            <footer className="fixed bottom-0 left-0 right-0 bg-gray-800 border-t border-gray-700 flex justify-around">
                <TabButton label="Orders" icon={<ListIcon />} onClick={() => setActiveTab('Orders')} active={activeTab === 'Orders'} />
                <TabButton label="Customers" icon={<UserIcon />} onClick={() => setActiveTab('Customers')} active={activeTab === 'Customers'} />
                <TabButton label="Inventory" icon={<BoxIcon />} onClick={() => setActiveTab('Inventory')} active={activeTab === 'Inventory'} />
            </footer>
        </div>
    );
};

export default App;
