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

// --- Pie Chart Component ---
const PieChart = ({ data, colors, size = 150 }) => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    if (total === 0) {
        return (
            <div style={{ width: size, height: size }} className="relative flex items-center justify-center">
                <svg className="w-full h-full" viewBox="0 0 36 36">
                    <circle
                        cx="18" cy="18" r="15.915"
                        className="stroke-current text-gray-700"
                        strokeWidth="4" fill="transparent"
                    />
                </svg>
                <div className="absolute text-center">
                    <span className="block text-xs text-gray-400">No Data</span>
                </div>
            </div>
        );
    }

    let accumulated = 0;
    const paths = data.map((item, index) => {
        const percentage = (item.value / total) * 100;
        const strokeDasharray = `${percentage} ${100 - percentage}`;
        const strokeDashoffset = 25 - accumulated;
        accumulated += percentage;

        return (
            <circle
                key={index}
                cx="18" cy="18" r="15.915"
                className={`stroke-current ${colors[index]}`}
                strokeWidth="4"
                strokeDasharray={strokeDasharray}
                strokeDashoffset={strokeDashoffset}
                fill="transparent"
            />
        );
    });

    return <div style={{ width: size, height: size }}><svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">{paths}</svg></div>;
};

// --- Dashboard Component ---
const DashboardPage = ({ products, orders, customers, layout, locationConfigs }) => {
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

    const warehouseStats = useMemo(() => {
        const numberToLetter = (n) => String.fromCharCode(64 + n);
        let totalLocations = 0;
        if (layout?.aisles) {
            layout.aisles.forEach(aisle => {
                aisle.racks.forEach(rack => {
                    for (let i = 0; i < rack.shelves; i++) {
                        for (let j = 0; j < rack.binsPerShelf; j++) {
                            const shelfLetter = numberToLetter(i + 1);
                            const binNumber = String(j + 1).padStart(2, '0');
                            const locId = `${aisle.name}${shelfLetter}${binNumber}`;
                            if (!locationConfigs?.[locId]?.isLocked) {
                                totalLocations++;
                            }
                        }
                    }
                });
            });
        }
        const occupiedLocations = activeProducts.filter(p => p.location && p.location !== 'INBAY' && p.location !== 'N/A').length;
        const emptyLocations = totalLocations > occupiedLocations ? totalLocations - occupiedLocations : 0;
        return { totalLocations, occupiedLocations, emptyLocations };
    }, [layout, locationConfigs, activeProducts]);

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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Total Pallets in Warehouse" value={totalPallets.toLocaleString()} icon={<PackageIcon />} color="bg-blue-500/20 text-blue-400" />
                <StatCard title="Pending/Processing Orders" value={pendingOrders} icon={<ShoppingCartIcon className="w-6 h-6"/>} color="bg-yellow-500/20 text-yellow-400" />
                <div className="bg-gray-800 p-6 rounded-lg shadow-md flex items-center space-x-4">
                    <PieChart 
                        data={[
                            { value: warehouseStats.occupiedLocations },
                            { value: warehouseStats.emptyLocations }
                        ]}
                        colors={['text-blue-500', 'text-gray-700']}
                        size={70}
                    />
                    <div>
                        <p className="text-sm text-gray-400">Warehouse Capacity</p>
                        <p className="text-2xl font-bold text-white">
                            {warehouseStats.totalLocations > 0 ? `${Math.round((warehouseStats.occupiedLocations / warehouseStats.totalLocations) * 100)}%` : 'N/A'}
                        </p>
                        <div className="flex items-center gap-x-4 text-xs mt-1">
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500"></span>Occupied: {warehouseStats.occupiedLocations.toLocaleString()}</span>
                            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-gray-600"></span>Empty: {warehouseStats.emptyLocations.toLocaleString()}</span>
                        </div>
                    </div>
                </div>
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
