
import React, { useState, useEffect } from 'react';

// --- SVG Icons (as components) ---
const PlusCircleIcon = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line>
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

interface MapConfigState {
    customer: any; // Consider creating a Customer type
    fields: Record<string, string>;
    title: string;
    mapType: string;
}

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

const CustomerMapSetupModal = ({ isOpen, onClose, customer, onSave, fields, title, mapType }: { isOpen: boolean, onClose: () => void, customer: any, onSave: (data: any) => void, fields: Record<string, string>, title: string, mapType: string }) => {
    const [csvHeaders, setCsvHeaders] = useState([]);
    const [currentMap, setCurrentMap] = useState(customer?.[mapType] || {});
    const [fileLoaded, setFileLoaded] = useState(false);

    useEffect(() => {
        if (isOpen && customer) {
            setCurrentMap(customer[mapType] || {});
            setFileLoaded(false);
            setCsvHeaders([]);
        }
    }, [isOpen, customer, mapType]);

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            if (e.target.result && typeof e.target.result === 'string') {
                const header = e.target.result.split('\n')[0].split(',').map(h => h.trim().replace(/"/g, ''));
                setCsvHeaders(header);
                setFileLoaded(true);
            }
        };
        reader.readAsText(file);
    };

    const handleSave = () => {
        onSave({ ...customer, [mapType]: currentMap });
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`${title} for ${customer?.name}`} size="4xl">
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-300">Upload sample CSV to auto-detect headers</label>
                    <input type="file" onChange={handleFileChange} className="mt-1 block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700" accept=".csv" />
                </div>
                {fileLoaded && (
                    <div className="space-y-3 pt-4">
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
                    </div>
                )}
                <div className="flex justify-end space-x-3 pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-600 rounded-md hover:bg-gray-500">Cancel</button>
                    <button onClick={handleSave} disabled={!fileLoaded} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-500">Save Map</button>
                </div>
            </div>
        </Modal>
    );
};

const AddEditCustomerModal = ({ isOpen, onClose, onSave, customer }) => {
    const [name, setName] = useState('');

    useEffect(() => {
        if(customer) {
            setName(customer.name);
        } else {
            setName('');
        }
    }, [customer]);
    
    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...customer, name });
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={customer ? 'Edit Customer' : 'Add New Customer'}>
            <form onSubmit={handleSubmit} className="space-y-4">
                 <div>
                    <label className="block text-sm font-medium text-gray-300">Customer Name</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-white"/>
                </div>
                <div className="flex justify-end space-x-3 pt-4">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-600 rounded-md hover:bg-gray-500">Cancel</button>
                    <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">Save</button>
                </div>
            </form>
        </Modal>
    )
}


const CustomersPage = ({ customers, onAddCustomer, onUpdateCustomer, onDeleteCustomer, logAction }) => {
    const [isAddEditModalOpen, setAddEditModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState<any | null>(null);
    const [customerToDelete, setCustomerToDelete] = useState(null);
    const [isMapModalOpen, setMapModalOpen] = useState(false);
    const [mapConfig, setMapConfig] = useState<MapConfigState>({ customer: null, fields: {}, title: '', mapType: '' });

    const openAddModal = () => {
        setEditingCustomer(null);
        setAddEditModalOpen(true);
    };

    const openEditModal = (customer) => {
        setEditingCustomer(customer);
        setAddEditModalOpen(true);
    };
    
    const handleSaveCustomer = async (customerData) => {
        if (customerData.id) { // Editing
            await onUpdateCustomer(customerData);
        } else { // Adding
            await onAddCustomer({ name: customerData.name });
        }
        setAddEditModalOpen(false);
    };

    const handleDeleteCustomer = (customer) => {
        setCustomerToDelete(customer);
    };

    const confirmDelete = async () => {
        if (customerToDelete) {
            await onDeleteCustomer(customerToDelete.id);
            setCustomerToDelete(null);
        }
    };

    const openMapModal = (customer, type) => {
        if (type === 'inventory') {
            setMapConfig({
                customer,
                fields: { stockNumber: 'Stock Number', productDescription: 'Product Description 1', productDescription2: 'Product Description 2 (Optional)', productDescription3: 'Product Description 3 (Optional)', orderNumber: 'Order Number', totalQty: 'Total Qty', inboundRef: 'Inbound Ref' },
                title: 'Inventory CSV Column Map',
                mapType: 'columnMap'
            });
        } else { // order
            setMapConfig({
                customer,
                fields: { pickReference: 'Pick Reference', productDescription: 'Product Description', qty: 'Qty', productionNumber: 'Production Number', sku: 'Stock Number', orderNumber: 'Order Number' },
                title: 'Order CSV Column Map',
                mapType: 'orderColumnMap'
            });
        }
        setMapModalOpen(true);
    };

    const handleSaveMap = async (customerWithMap) => {
        await onUpdateCustomer(customerWithMap);
    };

    return (
        <div className="bg-gray-800 rounded-lg shadow p-6">
            <AddEditCustomerModal isOpen={isAddEditModalOpen} onClose={() => setAddEditModalOpen(false)} onSave={handleSaveCustomer} customer={editingCustomer} />
            <ConfirmationModal isOpen={!!customerToDelete} onClose={() => setCustomerToDelete(null)} onConfirm={confirmDelete} title="Confirm Deletion">
                Are you sure you want to delete the customer "{customerToDelete?.name}"?
            </ConfirmationModal>
            {mapConfig.customer && (
                <CustomerMapSetupModal isOpen={isMapModalOpen} onClose={() => setMapModalOpen(false)} onSave={handleSaveMap} {...mapConfig} />
            )}
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-white">Manage Customers</h2>
                <button onClick={openAddModal} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    <PlusCircleIcon className="w-5 h-5" /> Add Customer
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                    <thead className="bg-gray-700/50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Customer Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Inventory Map</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Order Map</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                        {customers.map(customer => (
                            <tr key={customer.id} className="hover:bg-gray-700/40">
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{customer.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <button onClick={() => openMapModal(customer, 'inventory')} className={`text-xs px-2 py-1 rounded ${customer.columnMap ? 'bg-green-600 text-white' : 'bg-gray-600 text-gray-300'}`}>
                                        {customer.columnMap ? 'Configured' : 'Set Up'}
                                    </button>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <button onClick={() => openMapModal(customer, 'order')} className={`text-xs px-2 py-1 rounded ${customer.orderColumnMap ? 'bg-green-600 text-white' : 'bg-gray-600 text-gray-300'}`}>
                                        {customer.orderColumnMap ? 'Configured' : 'Set Up'}
                                    </button>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <div className="flex justify-end items-center space-x-3">
                                        <button onClick={() => openEditModal(customer)} className="text-blue-400 hover:text-blue-300"><EditIcon /></button>
                                        <button onClick={() => handleDeleteCustomer(customer)} className="text-red-400 hover:text-red-300"><Trash2Icon /></button>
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

export default CustomersPage;
