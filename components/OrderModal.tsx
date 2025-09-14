import React, { useState, useMemo, useEffect } from 'react';
import Modal from './Modal';

const OrderModal = ({ 
    isOpen, 
    onClose, 
    order: existingOrder, 
    customers, 
    products, // These are the pallets
    orders, 
    onSave 
}) => {
    const isAmendMode = !!existingOrder;

    const [selectedCustomerId, setSelectedCustomerId] = useState('');
    const [selectedProductIds, setSelectedProductIds] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [orderDate, setOrderDate] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'sku', direction: 'ascending' });
    const [newPickReference, setNewPickReference] = useState('');

    const generatePickReference = () => {
        const today = new Date();
        const year = today.getFullYear().toString().slice(-2);
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        const prefix = `${day}${month}${year}`;
        const todaysOrdersCount = orders.filter(o => o.pickReference?.startsWith(prefix)).length;
        const nextId = (todaysOrdersCount + 1).toString().padStart(3, '0');
        return `${prefix}-${nextId}`;
    };

    useEffect(() => {
        if (isOpen) {
            setSearchTerm('');
            setSortConfig({ key: 'sku', direction: 'ascending' });

            if (isAmendMode && existingOrder) {
                setSelectedCustomerId(existingOrder.customerId);
                setOrderDate(existingOrder.date || new Date().toISOString().split('T')[0]);
                const initialProductIds = products
                    .filter(p => existingOrder.lineItems.some(item => item.sku === p.sku))
                    .map(p => p.id);
                setSelectedProductIds(initialProductIds);
                setNewPickReference(''); // Not needed for amend mode
            } else {
                setSelectedCustomerId(customers.length > 0 ? customers[0].id : '');
                setSelectedProductIds([]);
                setOrderDate(new Date().toISOString().split('T')[0]);
                setNewPickReference(generatePickReference());
            }
        } else {
          setSelectedCustomerId('');
          setSelectedProductIds([]);
          setOrderDate('');
          setSearchTerm('');
          setNewPickReference('');
        }
    }, [isOpen, isAmendMode, existingOrder, products, customers, orders]);

    const otherOrders = useMemo(() => {
        return isAmendMode ? orders.filter(o => o.id !== existingOrder.id) : orders;
    }, [orders, existingOrder, isAmendMode]);

    const availableProducts = useMemo(() => {
        if (!selectedCustomerId) return [];

        const allocatedSkus = new Set(otherOrders.flatMap(o => o.lineItems.map(item => item.sku)));
        
        const filtered = products.filter(p => {
            const isAllocated = allocatedSkus.has(p.sku);
            const isSelected = selectedProductIds.includes(p.id);
            const matchesSearch = (
                p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                p.sku.toLowerCase().includes(searchTerm.toLowerCase())
            );
            return p.customerId == selectedCustomerId && (!isAllocated || isSelected) && matchesSearch;
        });

        return filtered.sort((a, b) => {
            const keyA = a[sortConfig.key];
            const keyB = b[sortConfig.key];
            if (keyA < keyB) return sortConfig.direction === 'ascending' ? -1 : 1;
            if (keyA > keyB) return sortConfig.direction === 'ascending' ? 1 : -1;
            return a.sku < b.sku ? -1 : 1;
        });
    }, [products, otherOrders, selectedCustomerId, searchTerm, selectedProductIds, sortConfig]);

    const selectedProducts = useMemo(() => {
        return products.filter(p => selectedProductIds.includes(p.id)).sort((a,b) => a.sku > b.sku ? 1 : -1);
    }, [products, selectedProductIds]);

    const handlePalletSelect = (productId) => {
        setSelectedProductIds(prev => 
            prev.includes(productId) 
                ? prev.filter(id => id !== productId) 
                : [...prev, productId]
        );
    };

    const handleSave = () => {
        const customer = customers.find(c => c.id == selectedCustomerId);
        if (!customer) return;

        const lineItems = selectedProducts.map(p => ({
            sku: p.sku,
            productDescription: p.name,
            quantity: p.quantity,
            location: p.location,
        }));

        const orderData = {
            date: orderDate,
            customerId: customer.id,
            customerName: customer.name,
            lineItems,
            status: 'Pick Allocated',
            type: 'Outgoing',
        };

        if (isAmendMode) {
            onSave({ ...existingOrder, ...orderData });
        } else {
            onSave({ ...orderData, pickReference: newPickReference });
        }

        onClose();
    };
    
    const requestSort = (key) => {
        setSortConfig(current => ({
            key,
            direction: current.key === key && current.direction === 'ascending' ? 'descending' : 'ascending'
        }));
    };

    const getSortIndicator = (key) => {
        if (sortConfig.key !== key) return '';
        return sortConfig.direction === 'ascending' ? ' ▲' : ' ▼';
    };

    const title = useMemo(() => {
        if (isAmendMode) {
            return `Amend Order - Pick Ref #${existingOrder.pickReference}`;
        }
        return `Add Order - Pick Ref #${newPickReference}`;
    }, [isAmendMode, existingOrder, newPickReference]);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title} size="5xl">
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Customer</label>
                        <select 
                            value={selectedCustomerId} 
                            onChange={(e) => setSelectedCustomerId(e.target.value)} 
                            disabled={isAmendMode}
                            required 
                            className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-white disabled:bg-gray-600 disabled:text-gray-400"
                        >
                            <option value="">-- Select Customer --</option>
                            {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300">Order Date</label>
                        <input type="date" value={orderDate} onChange={e => setOrderDate(e.target.value)} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-white" />
                    </div>
                </div>

                {selectedCustomerId && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-700">
                        <div>
                             <input type="text" placeholder="Search pallets..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="block w-full bg-gray-700 border-gray-600 rounded-md px-4 py-2 text-white" />
                             <h4 className="font-semibold text-white mt-4">Available Pallets</h4>
                             <div className="max-h-96 overflow-y-auto mt-2 border border-gray-700 rounded-md">
                                <table className="min-w-full divide-y divide-gray-700">
                                    <thead className="bg-gray-700/50 sticky top-0">
                                        <tr>
                                            <th className="px-4 py-2"></th>
                                            <th onClick={() => requestSort('sku')} className="px-4 py-2 text-left text-xs font-medium text-gray-300 uppercase cursor-pointer">Stock Number{getSortIndicator('sku')}</th>
                                            <th onClick={() => requestSort('name')} className="px-4 py-2 text-left text-xs font-medium text-gray-300 uppercase cursor-pointer">Description{getSortIndicator('name')}</th>
                                            <th onClick={() => requestSort('quantity')} className="px-4 py-2 text-left text-xs font-medium text-gray-300 uppercase cursor-pointer">Qty{getSortIndicator('quantity')}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-700">
                                        {availableProducts.map(p => (
                                            <tr key={p.id} className={selectedProductIds.includes(p.id) ? 'bg-blue-900/50' : 'hover:bg-gray-700/50'}>
                                                <td className="px-4 py-2"><input type="checkbox" checked={selectedProductIds.includes(p.id)} onChange={() => handlePalletSelect(p.id)} className="bg-gray-800 border-gray-600 rounded"/></td>
                                                <td className="px-4 py-2 text-sm">{p.sku}</td>
                                                <td className="px-4 py-2 text-sm">{p.name}</td>
                                                <td className="px-4 py-2 text-sm">{p.quantity}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div>
                             <h4 className="font-semibold text-white mt-10">Selected Pallets</h4>
                             <div className="max-h-96 overflow-y-auto mt-2 border border-gray-700 rounded-md p-4 space-y-3">
                                {selectedProducts.length > 0 ? selectedProducts.map(p => (
                                    <div key={p.id} className="flex justify-between items-center text-sm p-2 bg-gray-700/50 rounded-md">
                                        <div>
                                            <p className="font-medium text-white">{p.name}</p>
                                            <p className="text-gray-400">{p.sku}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-white font-medium">Qty: {p.quantity}</p>
                                        </div>
                                    </div>
                                )) : (
                                    <p className="text-gray-400">No pallets selected.</p>
                                )}
                            </div>
                            {selectedProducts.length > 0 && (
                                <div className="text-right font-bold text-white mt-4 pr-2">
                                    Total Pallet Count: {selectedProducts.length}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-700">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-600 rounded-md hover:bg-gray-500">Cancel</button>
                    <button onClick={handleSave} disabled={!selectedCustomerId || selectedProductIds.length === 0} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-500">
                        {isAmendMode ? 'Save Changes' : 'Create Order'}
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default OrderModal;
