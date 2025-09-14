import React, { useState, useMemo, useEffect } from 'react';

// --- SVG Icons (as components) ---
const PlusCircleIcon = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line>
    </svg>
);

const UploadIcon = ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line>
    </svg>
);

const EditIcon = ({ className = "w-4 h-4" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
    </svg>
);

const Trash2Icon = ({ className = "w-4 h-4" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
);

const EyeIcon = ({ className = "w-4 h-4" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle>
    </svg>
);

// --- Reusable Components ---
const Modal = ({ isOpen, onClose, title, children, size = 'lg' }) => {
    if (!isOpen) return null;
    const widthClass = size === '4xl' ? 'max-w-4xl' : 'max-w-lg';
    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
            <div className={`bg-gray-800 rounded-lg shadow-xl w-full ${widthClass} transform transition-all`}>
                <div className="px-6 py-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="text-lg font-semibold text-white">{title}</h3>
                     <button onClick={onClose} className="text-gray-400 hover:text-white">&times;</button>
                </div>
                <div className="p-6">{children}</div>
            </div>
        </div>
    );
};

const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, children }) => {
    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title}>
            <div className="space-y-4">
                <p className="text-gray-300">{children}</p>
                <div className="flex justify-end space-x-3 pt-4">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-600 rounded-md hover:bg-gray-500">Cancel</button>
                    <button onClick={onConfirm} className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700">Confirm</button>
                </div>
            </div>
        </Modal>
    );
};

const CustomerSelectModal = ({ isOpen, onClose, customers, onContinue }) => {
    const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
    const [selectedFile, setSelectedFile] = useState(null);

    useEffect(() => {
        if (customers.length > 0 && !selectedCustomerId) setSelectedCustomerId(customers[0].id);
    }, [customers, selectedCustomerId]);

    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Import CSV - Step 1">
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-300">Select Customer</label>
                    <select value={selectedCustomerId} onChange={(e) => setSelectedCustomerId(e.target.value)} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-white">
                        {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-300">Upload CSV File</label>
                    <input type="file" onChange={(e) => setSelectedFile(e.target.files[0])} className="mt-1 block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700" accept=".csv" />
                </div>
                <div className="flex justify-end space-x-3 pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-600 rounded-md hover:bg-gray-500">Cancel</button>
                    <button onClick={() => selectedFile && selectedCustomerId && onContinue(selectedCustomerId, selectedFile)} disabled={!selectedFile || !selectedCustomerId} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-not-allowed">Import</button>
                </div>
            </div>
        </Modal>
    );
};

const ColumnMappingModal = ({ isOpen, onClose, csvHeaders, onConfirm, initialMap, fields, title }: { isOpen: boolean, onClose: () => void, csvHeaders: string[], onConfirm: (map: any) => void, initialMap: any, fields: Record<string, string>, title: string }) => {
    const [currentMap, setCurrentMap] = useState(initialMap);

    useEffect(() => setCurrentMap(initialMap), [initialMap]);
    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title}>
            <div className="space-y-4">
                <p className="text-sm text-gray-400">Match the required fields with the column headers from your CSV.</p>
                {Object.entries(fields).map(([key, name]) => (
                    <div key={key} className="grid grid-cols-2 items-center gap-4">
                        <label className="font-medium text-gray-300">{name}</label>
                        <select value={currentMap[key] || ''} onChange={(e) => setCurrentMap(prev => ({ ...prev, [key]: e.target.value }))} className="w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-white">
                            <option value="">-- Select Column --</option>
                            {csvHeaders.map(header => <option key={header} value={header}>{header}</option>)}
                        </select>
                    </div>
                ))}
                <div className="flex justify-end space-x-3 pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-600 rounded-md hover:bg-gray-500">Cancel</button>
                    <button onClick={() => onConfirm(currentMap)} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">Process File</button>
                </div>
            </div>
        </Modal>
    );
};

const AddOrderModal = ({ isOpen, onClose, customers, products, onSave }) => {
    const [customerId, setCustomerId] = useState(customers[0]?.id || '');
    const [pickReference, setPickReference] = useState('');
    const [lineItems, setLineItems] = useState([{ sku: '', quantity: 1, productionNumber: '', orderNumber: '' }]);

    const customerProducts = useMemo(() => products.filter(p => p.customerId == customerId), [products, customerId]);

    const handleLineChange = (index, field, value) => {
        const newLines = [...lineItems];
        newLines[index][field] = value;
        setLineItems(newLines);
    };

    const addLine = () => setLineItems([...lineItems, { sku: '', quantity: 1, productionNumber: '', orderNumber: '' }]);
    const removeLine = (index) => setLineItems(lineItems.filter((_, i) => i !== index));

    const handleSubmit = (e) => {
        e.preventDefault();
        const customer = customers.find(c => c.id == customerId);
        const newOrder = {
            type: 'Outgoing',
            status: 'Pick Allocated',
            lineItems: lineItems.map(item => ({...item, location: products.find(p => p.sku === item.sku)?.location || 'N/A' })),
            date: new Date().toISOString().split('T')[0],
            customerId: customer.id,
            customerName: customer.name,
            pickReference,
        };
        onSave(newOrder);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add New Order" size="4xl">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <select value={customerId} onChange={e => setCustomerId(e.target.value)} className="w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white">
                        {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <input type="text" placeholder="Pick Reference" value={pickReference} onChange={e => setPickReference(e.target.value)} required className="w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white" />
                </div>
                <h4 className="font-semibold text-white pt-2">Pallets</h4>
                <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                    {lineItems.map((line, index) => (
                        <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-center">
                            <select value={line.sku} onChange={e => handleLineChange(index, 'sku', e.target.value)} required className="w-full bg-gray-700 text-white text-sm rounded">
                                <option value="">Select SKU</option>
                                {customerProducts.map(p => <option key={p.id} value={p.sku}>{p.sku} - {p.name}</option>)}
                            </select>
                             <input type="text" placeholder="Prod Number" value={line.productionNumber} onChange={e => handleLineChange(index, 'productionNumber', e.target.value)} required className="w-full bg-gray-700 text-white text-sm rounded" />
                             <input type="text" placeholder="Order Number" value={line.orderNumber} onChange={e => handleLineChange(index, 'orderNumber', e.target.value)} required className="w-full bg-gray-700 text-white text-sm rounded" />
                            <div className="flex items-center gap-2">
                                <input type="number" value={line.quantity} min="1" readOnly className="w-full bg-gray-600 text-white text-sm rounded" />
                                <button type="button" onClick={() => removeLine(index)} className="text-red-400 hover:text-red-300 p-1"><Trash2Icon className="w-4 h-4" /></button>
                            </div>
                        </div>
                    ))}
                </div>
                 <button type="button" onClick={addLine} className="text-sm text-blue-400 hover:text-blue-300">Add Pallet</button>
                <div className="flex justify-end space-x-3 pt-4"><button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-600 rounded-md hover:bg-gray-500">Cancel</button><button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">Save Order</button></div>
            </form>
        </Modal>
    );
}

const AmendOrderModal = ({ isOpen, onClose, order, products, onSave }) => {
    const [lineItems, setLineItems] = useState([]);

    useEffect(() => {
        if(order) setLineItems(order.lineItems);
    }, [order]);
    
    const customerProducts = useMemo(() => products.filter(p => p.customerId == order?.customerId), [products, order]);

    const handleLineChange = (index, field, value) => {
        const newLines = lineItems.map((item, i) => {
            if (i === index) {
                return { ...item, [field]: value };
            }
            return item;
        });
        setLineItems(newLines);
    };

    const addLine = () => setLineItems([...lineItems, { sku: '', quantity: 1, productionNumber: '', orderNumber: '' }]);
    const removeLine = (index) => setLineItems(lineItems.filter((_, i) => i !== index));

    const handleSubmit = (e) => {
        e.preventDefault();
        const updatedOrder = { ...order, lineItems: lineItems.map(item => ({...item, location: products.find(p => p.sku === item.sku)?.location || 'N/A' })) };
        onSave(updatedOrder);
        onClose();
    };

    if(!order) return null;

     return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Amend Order #${order.pickReference}`} size="4xl">
            <form onSubmit={handleSubmit} className="space-y-4">
                <h4 className="font-semibold text-white pt-2">Pallets</h4>
                <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                    {lineItems.map((line, index) => (
                        <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-center">
                            <select value={line.sku} onChange={e => handleLineChange(index, 'sku', e.target.value)} required className="w-full bg-gray-700 text-white text-sm rounded">
                                <option value="">Select SKU</option>
                                {customerProducts.map(p => <option key={p.id} value={p.sku}>{p.sku} - {p.name}</option>)}
                            </select>
                             <input type="text" placeholder="Prod Number" value={line.productionNumber} onChange={e => handleLineChange(index, 'productionNumber', e.target.value)} required className="w-full bg-gray-700 text-white text-sm rounded" />
                             <input type="text" placeholder="Order Number" value={line.orderNumber} onChange={e => handleLineChange(index, 'orderNumber', e.target.value)} required className="w-full bg-gray-700 text-white text-sm rounded" />
                            <div className="flex items-center gap-2">
                                <input type="number" value={line.quantity} min="1" readOnly className="w-full bg-gray-600 text-white text-sm rounded" />
                                <button type="button" onClick={() => removeLine(index)} className="text-red-400 hover:text-red-300 p-1"><Trash2Icon className="w-4 h-4" /></button>
                            </div>
                        </div>
                    ))}
                </div>
                 <button type="button" onClick={addLine} className="text-sm text-blue-400 hover:text-blue-300">Add Pallet</button>
                <div className="flex justify-end space-x-3 pt-4"><button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-600 rounded-md hover:bg-gray-500">Cancel</button><button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">Update Order</button></div>
            </form>
        </Modal>
    );

}


export const ActiveOrdersPage = ({ allOrders, customers, logAction, products, onAdd, onUpdate, onDelete }) => {
    const activeOrders = allOrders.filter(o => o.status !== 'Loaded' && o.status !== 'Left Site');
    return <OrdersDisplayPage allOrders={allOrders} orders={activeOrders} customers={customers} logAction={logAction} products={products} title="Active Orders" onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete} />;
};

export const CompletedOrdersPage = ({ allOrders, customers, logAction, products, onAdd, onUpdate, onDelete }) => {
    const completedOrders = allOrders.filter(o => o.status === 'Loaded' || o.status === 'Left Site');
    return <OrdersDisplayPage allOrders={allOrders} orders={completedOrders} customers={customers} logAction={logAction} products={products} title="Completed Orders" onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete} />;
};

const OrdersDisplayPage = ({ allOrders, orders, customers, products, title, onAdd, onUpdate, onDelete, logAction }) => {
    const [isCustomerSelectModalOpen, setCustomerSelectModalOpen] = useState(false);
    const [isMappingModalOpen, setMappingModalOpen] = useState(false);
    const [csvHeaders, setCsvHeaders] = useState([]);
    const [csvFileContent, setCsvFileContent] = useState('');
    const [importCustomerId, setImportCustomerId] = useState(null);
    const [notification, setNotification] = useState({ message: '', type: '' });
    const [viewingOrder, setViewingOrder] = useState(null);
    const [orderToDelete, setOrderToDelete] = useState(null);
    const [isAddOrderModalOpen, setIsAddOrderModalOpen] = useState(false);
    const [amendingOrder, setAmendingOrder] = useState(null);

    const showNotification = (message, type) => { setNotification({ message, type }); setTimeout(() => setNotification({ message: '', type: '' }), 5000); };

    const processOrderCsvData = (fileContent, map, customerId) => {
        setMappingModalOpen(false);
        const lines = fileContent.split('\n').filter(line => line.trim()).slice(1);
        const customer = customers.find(c => c.id == customerId);
        if (!customer) { showNotification('Invalid customer selected.', 'error'); return; }

        const header = fileContent.split('\n')[0].split(',').map(h => h.trim().replace(/\"/g, ''));

        const lineItems = lines.map(line => {
            const values = line.split(',').map(v => v.trim().replace(/\"/g, ''));
            const row = Object.fromEntries(Object.entries(map).map(([key, val]) => [key, values[header.indexOf(val)]]));
            const product = products.find(p => p.sku === row.sku && p.customerId == customerId) || {};
            return { ...row, sku: row.sku || 'N/A', location: product.location || 'N/A' };
        });

        if (lineItems.length === 0) {
            showNotification('CSV contains no valid order lines.', 'error');
            return;
        }

        const firstRow = lineItems[0];
        const newOrder = {
            type: 'Outgoing',
            status: 'Pick Allocated',
            lineItems: lineItems,
            date: new Date().toISOString().split('T')[0],
            customerId: customer.id,
            customerName: customer.name,
            pickReference: firstRow.pickReference,
            productionNumber: firstRow.productionNumber,
            orderNumber: firstRow.orderNumber,
        };

        onAdd(newOrder);
        showNotification(`Import complete. New order #${newOrder.orderNumber} added.`, 'success');
    };

    const handleCustomerAndFileSelectForOrder = (customerId, file) => {
        setCustomerSelectModalOpen(false);
        setImportCustomerId(customerId);
        if (!file) return;

        const customer = customers.find(c => c.id == customerId);
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target.result;
            if (typeof text === 'string') {
                if (customer?.orderColumnMap) {
                    showNotification('Existing order map found. Processing file.', 'success');
                    processOrderCsvData(text, customer.orderColumnMap, customerId);
                } else {
                    setCsvFileContent(text);
                    const header = text.split('\n')[0].split(',').map(h => h.trim().replace(/\"/g, ''));
                    setCsvHeaders(header);
                    setMappingModalOpen(true);
                }
            }
        };
        reader.readAsText(file);
    };

    const handleDeleteOrder = (orderId) => {
        setOrderToDelete(allOrders.find(o => o.id === orderId));
    };

    const handleStatusChange = async (order, newStatus) => {
        await onUpdate({...order, status: newStatus});
    };

    const confirmDeleteOrder = async () => {
        if (orderToDelete) {
            await onDelete(orderToDelete.id);
            setOrderToDelete(null);
        }
    };

    const handleAddOrder = async (newOrderData) => {
        await onAdd(newOrderData);
        setIsAddOrderModalOpen(false);
    };

    const handleUpdateOrder = async (updatedOrder) => {
        await onUpdate(updatedOrder);
        setAmendingOrder(null);
    };

    return (
        <div className="bg-gray-800 rounded-lg shadow p-6">
            <AddOrderModal isOpen={isAddOrderModalOpen} onClose={() => setIsAddOrderModalOpen(false)} customers={customers} products={products} onSave={handleAddOrder} />
            {amendingOrder && <AmendOrderModal isOpen={!!amendingOrder} onClose={() => setAmendingOrder(null)} order={amendingOrder} products={products} onSave={handleUpdateOrder} />}
            <ConfirmationModal isOpen={!!orderToDelete} onClose={() => setOrderToDelete(null)} onConfirm={confirmDeleteOrder} title="Confirm Deletion">
                Are you sure you want to delete order #{orderToDelete?.pickReference}? This action will deallocate the associated pallets and cannot be undone.
            </ConfirmationModal>
            <CustomerSelectModal isOpen={isCustomerSelectModalOpen} onClose={() => setCustomerSelectModalOpen(false)} customers={customers} onContinue={handleCustomerAndFileSelectForOrder} />
            <ColumnMappingModal isOpen={isMappingModalOpen} onClose={() => setMappingModalOpen(false)} csvHeaders={csvHeaders} initialMap={{}} onConfirm={(map) => processOrderCsvData(csvFileContent, map, importCustomerId)} title="Map Order Columns" fields={{ pickReference: 'Pick Reference', productDescription: 'Product Description', qty: 'Qty', productionNumber: 'Production Number', sku: 'Stock Number', orderNumber: 'Order Number' }} />

            {viewingOrder && (
                <Modal isOpen={!!viewingOrder} onClose={() => setViewingOrder(null)} title={`Order Details - Pick Ref #${viewingOrder.pickReference}`} size="4xl">
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <p><strong>Customer:</strong> {viewingOrder.customerName}</p>
                            <p><strong>Pick Reference:</strong> {viewingOrder.pickReference}</p>
                        </div>
                        <h4 className="font-semibold text-white mt-4 border-t border-gray-700 pt-4">Pallets ({viewingOrder.lineItems.length})</h4>
                        <div className="max-h-64 overflow-y-auto">
                            <table className="min-w-full divide-y divide-gray-700">
                                <thead className="bg-gray-700/50 sticky top-0">
                                    <tr>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-300 uppercase">Production Number</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-300 uppercase">Stock Number</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-300 uppercase">Location</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-700">
                                    {[...viewingOrder.lineItems].sort((a, b) => {
                                        const prodNumComp = String(a.productionNumber).localeCompare(String(b.productionNumber), undefined, { numeric: true });
                                        if (prodNumComp !== 0) return prodNumComp;
                                        return String(a.location).localeCompare(String(b.location), undefined, { numeric: true });
                                    }).map((item, index) => (
                                        <tr key={index}>
                                            <td className="px-4 py-2 text-sm">{item.productionNumber}</td>
                                            <td className="px-4 py-2 text-sm">{item.sku}</td>
                                            <td className="px-4 py-2 text-sm">{item.location}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex justify-end pt-4">
                            <button onClick={() => setViewingOrder(null)} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">Close</button>
                        </div>
                    </div>
                </Modal>
            )}

            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-white">{title}</h2>
                <div className="flex items-center gap-2">
                    <button onClick={() => setIsAddOrderModalOpen(true)} disabled={!customers.length} className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition disabled:bg-gray-500 disabled:cursor-not-allowed">
                        <PlusCircleIcon className="w-5 h-5" /> Add Order
                    </button>
                    <button onClick={() => setCustomerSelectModalOpen(true)} disabled={!customers.length} className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition disabled:bg-gray-500 disabled:cursor-not-allowed">
                        <UploadIcon /> Import Orders
                    </button>
                </div>
            </div>
            {notification.message && <div className={`mb-4 p-4 rounded-md text-sm ${notification.type === 'success' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>{notification.message}</div>}
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                    <thead className="bg-gray-700/50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Pick Reference</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Customer</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Type</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Total Pallets</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Date</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                        {orders.map(order => (
                            <tr key={order.id} className="hover:bg-gray-700/40">
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-mono">#{order.pickReference}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{order.customerName}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{order.type}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <select value={order.status} onChange={(e) => handleStatusChange(order, e.target.value)} className="bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:ring-blue-500 focus:border-blue-500 text-xs">
                                        <option>Pick Allocated</option>
                                        <option>Pick Started</option>
                                        <option>Pick Completed</option>
                                        <option>Loaded</option>
                                        <option>Left Site</option>
                                    </select>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{order.lineItems.length}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{order.date}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <div className="flex justify-end items-center space-x-3">
                                        <button onClick={() => setViewingOrder(order)} title="View" className="text-blue-400 hover:text-blue-300"><EyeIcon /></button>
                                        <button onClick={() => setAmendingOrder(order)} disabled={order.status !== 'Pick Allocated'} title="Amend" className="text-yellow-400 hover:text-yellow-300 disabled:opacity-50 disabled:cursor-not-allowed"><EditIcon /></button>
                                        <button onClick={() => handleDeleteOrder(order.id)} title="Delete" className="text-red-400 hover:text-red-300"><Trash2Icon /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
