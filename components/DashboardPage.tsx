import React, { useState, useMemo } from 'react';

// --- SVG Icons (as components) ---
const PackageIcon = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line>
  </svg>
);

const ShoppingCartIcon = ({ className = "w-4 h-4" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
  </svg>
);

// --- Dashboard Component ---
const DashboardPage = ({ products, orders, customers }) => {
    const [selectedCustomer, setSelectedCustomer] = useState('all');

    const dispatchedSkus = useMemo(() => {
        const skus = new Set();
        orders
            .filter(o => o.status === 'Loaded' || o.status === 'Left Site')
            .forEach(o => {
                o.lineItems.forEach(item => {
                    if (item.sku) skus.add(item.sku);
                });
            });
        return skus;
    }, [orders]);
    
    const activeProducts = useMemo(() => products.filter(p => !dispatchedSkus.has(p.sku)), [products, dispatchedSkus]);

    const filteredProducts = useMemo(() => 
        selectedCustomer === 'all' 
            ? activeProducts 
            : activeProducts.filter(p => p.customerId === parseInt(selectedCustomer)),
        [activeProducts, selectedCustomer]
    );

    const filteredOrders = useMemo(() =>
        selectedCustomer === 'all'
            ? orders
            : orders.filter(o => o.customerId === parseInt(selectedCustomer)),
        [orders, selectedCustomer]
    );

    const totalPallets = filteredProducts.length;
    const pendingOrders = filteredOrders.filter(o => !['Loaded', 'Left Site'].includes(o.status)).length;

    const StatCard = ({ title, value, icon, color }) => (
        <div className="bg-gray-800 p-6 rounded-lg shadow-md flex items-center space-x-4">
            <div className={`p-3 rounded-full ${color}`}>{icon}</div>
            <div>
                <p className="text-sm text-gray-400">{title}</p>
                <p className="text-2xl font-bold text-white">{value}</p>
            </div>
        </div>
    );

    const renderOrderList = (orderType) => {
        const relevantOrders = filteredOrders.filter(o => o.type === orderType).sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
        if (relevantOrders.length === 0) {
            return <p className="text-gray-400">No recent {orderType.toLowerCase()} orders.</p>
        }
        return (
            <ul className="space-y-3">
                {relevantOrders.map(o => (
                    <li key={o.id} className="flex justify-between items-center text-sm">
                        <div><p className="text-gray-200">Pick Ref #{o.pickReference || o.id} ({o.customerName})</p><p className="text-gray-400 text-xs">{o.lineItems.length} pallets</p></div>
                        <span className={`px-2 py-1 text-xs rounded-full ${o.status === 'Completed' || o.status === 'Shipped' ? 'bg-green-500/20 text-green-400' : o.status === 'Processing' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-gray-500/20 text-gray-400'}`}>{o.status}</span>
                    </li>
                ))}
            </ul>
        );
    };

    const inboundInbays = filteredProducts
        .filter(p => p.location === 'INBAY' && p.inboundRef && p.inboundRef !== 'N/A')
        .reduce((acc, product) => {
            acc[product.inboundRef] = (acc[product.inboundRef] || 0) + 1;
            return acc;
        }, {});

    return (
        <div className="space-y-8">
            <div className="bg-gray-800 p-4 rounded-lg shadow-md flex items-center gap-4">
                <label htmlFor="customer-filter" className="text-sm font-medium text-gray-300">Filter by Customer:</label>
                <select id="customer-filter" value={selectedCustomer} onChange={(e) => setSelectedCustomer(e.target.value)} className="bg-gray-700 border-gray-600 text-white text-sm rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                    <option value="all">All Customers</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <StatCard title="Total Pallets in Warehouse" value={totalPallets.toLocaleString()} icon={<PackageIcon />} color="bg-blue-500/20 text-blue-400" />
                <StatCard title="Pending/Processing Orders" value={pendingOrders} icon={<ShoppingCartIcon className="w-6 h-6"/>} color="bg-yellow-500/20 text-yellow-400" />
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-800 p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-white mb-4">Inbound</h3>
                     {Object.keys(inboundInbays).length > 0 ? (
                        <ul className="space-y-3">
                           {Object.entries(inboundInbays).map(([ref, count]) => (
                               <li key={ref} className="flex justify-between items-center text-sm">
                                   <p className="text-gray-200">Ref #{ref}</p>
                                   <p className="text-gray-400">{count} pallets at INBAY</p>
                               </li>
                           ))}
                        </ul>
                    ) : ( <p className="text-gray-400">No inbound pallets at INBAY.</p> )}
                </div>
                 <div className="bg-gray-800 p-6 rounded-lg shadow-md">
                    <h3 className="text-lg font-semibold text-white mb-4">Outbound</h3>
                    {renderOrderList('Outgoing')}
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;
