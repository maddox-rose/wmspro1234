
import React, { useState, useMemo, useEffect } from 'react';

// --- SVG Icons (as components) ---
const PackageIcon = ({ className = "w-6 h-6" }) => (
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
<line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line>
</svg>
);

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

const ClipboardIcon = ({ className = "w-4 h-4" }) => (
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
<rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
</svg>
);

// --- Reusable Components ---
const Modal = ({ isOpen, onClose, title, children, size = 'lg' }) => {
    if (!isOpen) return null;
    const widthClass = {
        'lg': 'max-w-lg',
        '4xl': 'max-w-4xl'
    }[size];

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

const ProductAuditModal = ({ isOpen, onClose, auditLog, sku, product, onLocationSave }) => {
    const [newLocation, setNewLocation] = useState(product?.location || '');

    useEffect(() => {
        if (product) {
            setNewLocation(product.location);
        }
    }, [product]);

    if (!isOpen || !product) return null;

    const productHistory = auditLog.filter(log => log.details.includes(`(Stock Number: ${sku})`) || log.details.includes(`Stock Number '${sku}'`));

    const handleSave = () => {
        onLocationSave(product, newLocation);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Pallet Info - Stock Number: ${sku}`}>
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <p><strong>Customer:</strong> {product.customerName}</p>
                    <p><strong>Total Qty:</strong> {product.quantity}</p>
                    <p className="col-span-2"><strong>Product Description:</strong> {product.name}</p>
                    <p><strong>Inbound Ref:</strong> {product.inboundRef}</p>
                    <div>
                        <label className="font-bold">Location:</label>
                        <input
                            type="text"
                            value={newLocation}
                            onChange={(e) => setNewLocation(e.target.value)}
                            className="bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:ring-blue-500 focus:border-blue-500 w-full px-2 py-1 mt-1"
                        />
                    </div>
                </div>

                <h4 className="font-semibold text-white mt-4 border-t border-gray-700 pt-4">History</h4>
                <div className="max-h-64 overflow-y-auto">
                    <ul className="space-y-3">
                        {productHistory.length > 0 ? productHistory.map(log => (
                            <li key={log.id} className="text-sm p-2 bg-gray-700/50 rounded-md">
                                <p className="font-semibold text-white">{log.action}</p>
                                <p className="text-gray-300">{log.details}</p>
                                <p className="text-xs text-gray-400 mt-1">{log.timestamp} by {log.user}</p>
                            </li>
                        )) : <p className="text-gray-400">No history found for this pallet.</p>}
                    </ul>
                </div>
            </div>
            <div className="flex justify-end pt-4 mt-4 border-t border-gray-700 space-x-3">
                <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-600 rounded-md hover:bg-gray-500">Cancel</button>
                <button onClick={handleSave} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">Save Location</button>
            </div>
        </Modal>
    );
};

const ProductForm = ({ onSave, onCancel, product, customers }) => {
    const [formData, setFormData] = useState({
        name: product?.name || '', sku: product?.sku || '', quantity: product?.quantity || 0, location: product?.location || '',
        inboundRef: product?.inboundRef || '', customerId: product?.customerId || (customers[0]?.id || '')
    });
    const handleChange = (e) => setFormData(prev => ({ ...prev, [e.target.name]: e.target.name === 'quantity' ? parseInt(e.target.value) || 0 : e.target.value }));

    return (
        <form onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-300">Customer</label>
                <select name="customerId" value={formData.customerId} onChange={handleChange} required className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-white">
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>
            <div><label className="block text-sm font-medium text-gray-300">Product Description</label><input type="text" name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-white" /></div>
            <div><label className="block text-sm font-medium text-gray-300">Stock Number</label><input type="text" name="sku" value={formData.sku} onChange={handleChange} required className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-white" /></div>
            <div><label className="block text-sm font-medium text-gray-300">Total Qty</label><input type="number" name="quantity" value={formData.quantity} onChange={handleChange} required className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-white" /></div>
            <div><label className="block text-sm font-medium text-gray-300">Location</label><input type="text" name="location" placeholder="Enter location" value={formData.location} onChange={handleChange} required className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:ring-blue-500 focus:border-blue-500" /></div>
            <div><label className="block text-sm font-medium text-gray-300">Inbound Ref</label><input type="text" name="inboundRef" placeholder="Enter inbound reference" value={formData.inboundRef} onChange={handleChange} className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:ring-blue-500 focus:border-blue-500" /></div>
            <div className="flex justify-end space-x-3 pt-4"><button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-600 rounded-md hover:bg-gray-500">Cancel</button><button type="submit" disabled={!customers.length} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-not-allowed">Save Product</button></div>
        </form>
    );
};


const InventoryPage = ({ products, customers, logAction, orders, auditLog, onAdd, onUpdate, onDelete, onBulkAdd }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [notification, setNotification] = useState({ message: '', type: '' });
    const [productToDelete, setProductToDelete] = useState(null);
    const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'ascending' });
    const [viewingProduct, setViewingProduct] = useState(null);
    const [allocationFilter, setAllocationFilter] = useState('all');

    const [isCustomerSelectModalOpen, setCustomerSelectModalOpen] = useState(false);
    const [isMappingModalOpen, setMappingModalOpen] = useState(false);
    const [csvHeaders, setCsvHeaders] = useState([]);
    const [csvFileContent, setCsvFileContent] = useState('');
    const [importCustomerId, setImportCustomerId] = useState(null);

    const allocationStatusMap = useMemo(() => {
        const statusMap = new Map();
        const statusOrder = ['Pick Allocated', 'Pending', 'Processing', 'Pick Started', 'Pick Completed', 'Loaded', 'Left Site'];
        orders.forEach(o => {
            o.lineItems.forEach(item => {
                if (item.sku) {
                    const currentStatus = statusMap.get(item.sku);
                    const currentStatusIndex = statusOrder.indexOf(currentStatus);
                    const newStatusIndex = statusOrder.indexOf(o.status);
                    if (!currentStatus || newStatusIndex > currentStatusIndex) {
                        statusMap.set(item.sku, o.status);
                    }
                }
            });
        });
        return statusMap;
    }, [orders]);

    const sortedAndFilteredProducts = useMemo(() => {
        let sortableProducts = [...products].filter(p => {
            const customerMatch = selectedCustomer === 'all' || p.customerId == selectedCustomer;
            const searchMatch = searchTerm === '' || Object.values(p).some(val => String(val).toLowerCase().includes(searchTerm.toLowerCase()));
            const allocationStatus = allocationStatusMap.get(p.sku);

            const isLoaded = allocationStatus === 'Loaded' || allocationStatus === 'Left Site';
            if (isLoaded) return false;

            const allocationMatch = allocationFilter === 'all' ||
                (allocationFilter === 'allocated' && allocationStatus) ||
                (allocationFilter === 'unallocated' && !allocationStatus);

            return customerMatch && searchMatch && allocationMatch;
        });

        if (sortConfig.key !== null) {
            sortableProducts.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableProducts;
    }, [products, searchTerm, selectedCustomer, sortConfig, allocationFilter, allocationStatusMap]);

    const requestSort = (key) => {
        let direction = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const openAddModal = () => { setEditingProduct(null); setIsModalOpen(true); };
    const openEditModal = (product) => { setEditingProduct(product); setIsModalOpen(true); };
    const showNotification = (message, type) => { setNotification({ message, type }); setTimeout(() => setNotification({ message: '', type: '' }), 5000); };

    const handleSaveProduct = async (productData) => {
        const customer = customers.find(c => c.id == productData.customerId);
        const productWithCustomer = { ...productData, customerName: customer ? customer.name : 'N/A' };

        if (editingProduct) {
            await onUpdate({ ...editingProduct, ...productWithCustomer });
        } else {
            await onAdd(productWithCustomer);
        }
        setIsModalOpen(false);
    };

    const handleDeleteProduct = (productId) => {
        setProductToDelete(products.find(p => p.id === productId));
    };

    const confirmDeleteProduct = async () => {
        if (productToDelete) {
            await onDelete(productToDelete.id);
            setProductToDelete(null);
        }
    };
    
    const handleLocationSave = async (product, newLocation) => {
        await onUpdate({ ...product, location: newLocation });
    };

    const processCsvData = (fileContent, map, customerId) => {
        setMappingModalOpen(false);
        const lines = fileContent.split('\n').filter(line => line.trim()).slice(1);
        const customer = customers.find(c => c.id == customerId);
        if (!customer) { showNotification('Invalid customer selected.', 'error'); return; }

        let newProducts = [];
        const header = fileContent.split('\n')[0].split(',').map(h => h.trim().replace(/"/g, ''));

        lines.forEach(line => {
            const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
            const row = Object.fromEntries(Object.entries(map).map(([key, val]) => [key, values[header.indexOf(val)]]));

            const descriptionParts = [row.productDescription, row.productDescription2, row.productDescription3].filter(Boolean);
            const fullDescription = descriptionParts.join(' - ');

            if (!row.stockNumber || !fullDescription) return;

            const existing = products.find(p => p.sku === row.stockNumber && p.customerId == customerId);
            if (existing) {
                // For simplicity, this example skips updates and focuses on adding new items.
                // A full implementation would handle updates here.
            } else {
                newProducts.push({
                    name: fullDescription, sku: row.stockNumber, quantity: parseInt(row.totalQty, 10) || 0,
                    location: 'INBAY', supplier: 'N/A', inboundRef: row.inboundRef || 'N/A', customerId: customer.id, customerName: customer.name
                });
            }
        });

        if (newProducts.length > 0) {
            onBulkAdd(newProducts);
            logAction('CSV Import', `Created: ${newProducts.length} for ${customer.name}.`);
            showNotification(`Import complete. ${newProducts.length} created.`, 'success');
        } else {
            showNotification('No new products to import.', 'info');
        }
    };

    const handleCustomerAndFileSelect = (customerId, file) => {
        setCustomerSelectModalOpen(false);
        setImportCustomerId(customerId);
        if (!file) return;

        const customer = customers.find(c => c.id == customerId);
        const reader = new FileReader();
        reader.onload = (e) => {
            const text = e.target.result;
            if (typeof text === 'string') {
                if (customer?.columnMap) {
                    showNotification('Existing map found. Processing file.', 'success');
                    processCsvData(text, customer.columnMap, customerId);
                } else {
                    setCsvFileContent(text);
                    const header = text.split('\n')[0].split(',').map(h => h.trim().replace(/"/g, ''));
                    setCsvHeaders(header);
                    setMappingModalOpen(true);
                }
            }
        };
        reader.readAsText(file);
    };

    const getSortIndicator = (key) => {
        if (sortConfig.key !== key) return '';
        return sortConfig.direction === 'ascending' ? '▲' : '▼';
    };

    const getRowClass = (product) => {
        const status = allocationStatusMap.get(product.sku);
        if (status === 'Pick Started' || status === 'Pick Completed') {
            return 'bg-green-900/40 hover:bg-green-800/50';
        }
        if (status) {
            return 'bg-amber-900/50 hover:bg-amber-800/50';
        }
        return 'hover:bg-gray-700/40';
    };

    return (
        <div className="bg-gray-800 rounded-lg shadow p-6">
            <ProductAuditModal isOpen={!!viewingProduct} onClose={() => setViewingProduct(null)} auditLog={auditLog} sku={viewingProduct?.sku} product={viewingProduct} onLocationSave={handleLocationSave} />
            <ConfirmationModal isOpen={!!productToDelete} onClose={() => setProductToDelete(null)} onConfirm={confirmDeleteProduct} title="Confirm Deletion">
                Are you sure you want to delete product "{productToDelete?.name}"? This action cannot be undone.
            </ConfirmationModal>
            <CustomerSelectModal isOpen={isCustomerSelectModalOpen} onClose={() => setCustomerSelectModalOpen(false)} customers={customers} onContinue={handleCustomerAndFileSelect} />
            <ColumnMappingModal isOpen={isMappingModalOpen} onClose={() => setMappingModalOpen(false)} csvHeaders={csvHeaders} initialMap={{}} onConfirm={(map) => processCsvData(csvFileContent, map, importCustomerId)} title="Map Inventory Columns" fields={{ stockNumber: 'Stock Number', productDescription: 'Product Description 1', productDescription2: 'Product Description 2 (Optional)', productDescription3: 'Product Description 3 (Optional)', orderNumber: 'Order Number', totalQty: 'Total Qty', inboundRef: 'Inbound Ref' }} />
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div className="w-full md:w-auto flex-grow flex flex-col sm:flex-row gap-4">
                    <input type="text" placeholder="Search inventory..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full sm:w-1/2 lg:w-1/3 px-4 py-2 bg-gray-700 border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <select value={selectedCustomer} onChange={(e) => setSelectedCustomer(e.target.value)} className="w-full sm:w-auto bg-gray-700 border-gray-600 text-white text-sm rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 px-4 py-2">
                        <option value="all">All Customers</option>{customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <select value={allocationFilter} onChange={(e) => setAllocationFilter(e.target.value)} className="w-full sm:w-auto bg-gray-700 border-gray-600 text-white text-sm rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 px-4 py-2">
                        <option value="all">All Pallets</option>
                        <option value="allocated">Allocated</option>
                        <option value="unallocated">Unallocated</option>
                    </select>
                </div>
                <div className="flex items-center gap-2 w-full md:w-auto">
                    <button onClick={() => setCustomerSelectModalOpen(true)} disabled={!customers.length} className="flex-1 md:flex-initial flex items-center justify-center gap-2 w-full md:w-auto px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-500 transition disabled:bg-gray-500 disabled:cursor-not-allowed"><UploadIcon /> Import</button>
                    <button onClick={openAddModal} className="flex-1 md:flex-initial flex items-center justify-center gap-2 w-full md:w-auto px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"><PlusCircleIcon className="w-5 h-5" /> Add Product</button>
                </div>
            </div>
            {notification.message && <div className={`mb-4 p-4 rounded-md text-sm ${notification.type === 'success' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>{notification.message}</div>}
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                    <thead className="bg-gray-700/50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"><button onClick={() => requestSort('customerName')} className="flex items-center gap-2">Customer {getSortIndicator('customerName')}</button></th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"><button onClick={() => requestSort('sku')} className="flex items-center gap-2">Stock Number {getSortIndicator('sku')}</button></th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"><button onClick={() => requestSort('location')} className="flex items-center gap-2">Location {getSortIndicator('location')}</button></th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"><button onClick={() => requestSort('name')} className="flex items-center gap-2">Product Description {getSortIndicator('name')}</button></th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"><button onClick={() => requestSort('quantity')} className="flex items-center gap-2">Total Qty {getSortIndicator('quantity')}</button></th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider"><button onClick={() => requestSort('inboundRef')} className="flex items-center gap-2">Inbound Ref {getSortIndicator('inboundRef')}</button></th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                        {sortedAndFilteredProducts.map(product => (
                            <tr key={product.id} className={getRowClass(product)}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{product.customerName}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 font-mono">{product.sku}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 font-mono">{product.location}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{product.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{product.quantity}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{product.inboundRef}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <div className="flex justify-end items-center space-x-3">
                                        <button onClick={() => setViewingProduct(product)} title="Pallet Info" className="text-gray-400 hover:text-white"><ClipboardIcon /></button>
                                        <button onClick={() => openEditModal(product)} className="text-blue-400 hover:text-blue-300"><EditIcon /></button>
                                        <button onClick={() => handleDeleteProduct(product.id)} className="text-red-400 hover:text-red-300"><Trash2Icon /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingProduct ? 'Edit Product' : 'Add New Product'}>
                <ProductForm onSave={handleSaveProduct} onCancel={() => setIsModalOpen(false)} product={editingProduct} customers={customers} />
            </Modal>
        </div>
    );
};

export default InventoryPage;
