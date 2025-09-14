
import React, { useState, useEffect, useMemo } from 'react';
import ImportBackupModal from './ImportBackupModal';
import Modal from './Modal';

// --- SVG Icons (as components) ---
const MapIcon = ({ className = "w-12 h-12 mx-auto" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon>
        <line x1="8" y1="2" x2="8" y2="18"></line>
        <line x1="16" y1="6" x2="16" y2="22"></line>
    </svg>
);

const SettingsIcon = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 0 2l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l-.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1 0 2l.15-.08a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path><circle cx="12" cy="12" r="3"></circle></svg>
);

const EditIcon = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
    </svg>
);

// --- Page Specific Components ---

const AddRackingModal = ({ isOpen, onClose, onAddRack }) => {
    const [aisleName, setAisleName] = useState('');
    const [shelfCount, setShelfCount] = useState('');
    const [binCount, setBinCount] = useState('');

    const handleSubmit = () => {
        const shelves = parseInt(shelfCount, 10);
        const binsPerShelf = parseInt(binCount, 10);
        const aisle = aisleName.trim().toUpperCase();

        if (!/^[A-Z]$/.test(aisle) || isNaN(shelves) || isNaN(binsPerShelf) || shelves <= 0 || binsPerShelf <= 0) {
            onAddRack({ error: 'Please fill out all fields with valid values.' });
            return;
        }

        onAddRack({ aisle, shelves, binsPerShelf });
        setAisleName('');
        setShelfCount('');
        setBinCount('');
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add Racking">
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Aisle Name (Single Letter)</label>
                    <input type="text" value={aisleName} onChange={e => setAisleName(e.target.value)} placeholder="e.g., A" maxLength={1} className="w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:ring-blue-500 focus:border-blue-500 p-3"/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Number of Shelves (Max 26)</label>
                    <input type="number" value={shelfCount} onChange={e => setShelfCount(e.target.value)} placeholder="e.g., 5" className="w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:ring-blue-500 focus:border-blue-500 p-3" min={1} max={26}/>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Bins per Shelf</label>
                    <input type="number" value={binCount} onChange={e => setBinCount(e.target.value)} placeholder="e.g., 9" className="w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:ring-blue-500 focus:border-blue-500 p-3" min={1}/>
                </div>
                <div className="flex justify-end pt-4">
                    <button onClick={handleSubmit} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-md">
                        Add Rack Configuration
                    </button>
                </div>
            </div>
        </Modal>
    );
};

const ConfigureLocationsModal = ({ isOpen, onClose, layout, locationConfigs, onUpdateConfig }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedLocation, setSelectedLocation] = useState(null);
    const [maxPallets, setMaxPallets] = useState('');
    const [isLocked, setIsLocked] = useState(false);
    const numberToLetter = (n) => String.fromCharCode(64 + n);

    const allLocations = useMemo(() => {
        if (!layout?.aisles) return [];
        const locations = [];
        layout.aisles.forEach(aisle => {
            aisle.racks.forEach(rack => {
                for (let i = 0; i < rack.shelves; i++) {
                    for (let j = 0; j < rack.binsPerShelf; j++) {
                        const shelfLetter = numberToLetter(i + 1);
                        const binNumber = String(j + 1).padStart(2, '0');
                        locations.push(`${aisle.name}${shelfLetter}${binNumber}`);
                    }
                }
            });
        });
        return locations;
    }, [layout]);

    const filteredLocations = useMemo(() => {
        if (!searchTerm) return allLocations;
        return allLocations.filter(loc => loc.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [allLocations, searchTerm]);

    useEffect(() => {
        if (selectedLocation) {
            setMaxPallets(locationConfigs?.[selectedLocation]?.maxPallets || '');
            setIsLocked(locationConfigs?.[selectedLocation]?.isLocked || false);
        } else {
            setMaxPallets('');
            setIsLocked(false);
        }
    }, [selectedLocation, locationConfigs]);

    const handleSave = () => {
        if (!selectedLocation) return;
        const pallets = parseInt(maxPallets, 10);
        onUpdateConfig(selectedLocation, { 
            maxPallets: isNaN(pallets) ? 0 : pallets,
            isLocked: isLocked 
        });
        setSelectedLocation(null);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Configure Locations" size="7xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex flex-col md:col-span-1">
                    <input
                        type="text"
                        placeholder="Search for a location..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:ring-blue-500 focus:border-blue-500 p-3 mb-4"
                    />
                    <div className="overflow-y-auto h-96 border border-gray-700 rounded-lg">
                        {filteredLocations.map(loc => (
                            <button
                                key={loc}
                                onClick={() => setSelectedLocation(loc)}
                                className={`w-full text-left p-3 text-sm font-mono ${selectedLocation === loc ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}
                            >
                                {loc}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="bg-gray-900/50 rounded-lg p-6 flex flex-col justify-center md:col-span-2">
                    {selectedLocation ? (
                        <div className="space-y-6">
                            <h3 className="text-xl font-semibold text-white">
                                Editing: <span className="font-mono bg-gray-700 px-2 py-1 rounded">{selectedLocation}</span>
                            </h3>
                            <div className="flex justify-between items-center">
                                <label className="text-sm font-medium text-gray-400">Max Pallets</label>
                                <input
                                    type="number"
                                    value={maxPallets}
                                    onChange={(e) => setMaxPallets(e.target.value)}
                                    placeholder="e.g., 4"
                                    className="w-1/2 bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:ring-blue-500 focus:border-blue-500 p-2 text-center"
                                    min={0}
                                />
                            </div>
                             <div className="flex justify-between items-center">
                                <label className="text-sm font-medium text-gray-400">
                                    Location Locked
                                    <span className="block text-xs text-gray-500">Prevents use if racking is damaged.</span>
                                </label>
                                <label htmlFor="lock-toggle" className="inline-flex relative items-center cursor-pointer">
                                    <input type="checkbox" id="lock-toggle" className="sr-only peer" checked={isLocked} onChange={e => setIsLocked(e.target.checked)} />
                                    <div className="w-11 h-6 bg-gray-600 rounded-full peer peer-focus:ring-4 peer-focus:ring-blue-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                                </label>
                            </div>
                            <div className="pt-4">
                                <button onClick={handleSave} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-md">
                                    Save Configuration
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center text-gray-500">
                            <p>Select a location from the list to configure its properties.</p>
                        </div>
                    )}
                </div>
            </div>
        </Modal>
    );
};

const WarehouseConfigPage = ({ products, customers, logAction, onBulkAdd, onAddCustomer, locationConfigs, onUpdateLocationConfigs, layout, onUpdateLayout }) => {
    const [notification, setNotification] = useState({ message: '', type: '' });
    const [isAddRackingModalOpen, setIsAddRackingModalOpen] = useState(false);
    const [isConfigureLocationsModalOpen, setIsConfigureLocationsModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const numberToLetter = (n) => String.fromCharCode(64 + n);

    const { palletCountsByLocation, palletsByLocation } = useMemo(() => {
        const counts = {};
        const locations = {};
        return products.reduce((acc, product) => {
            // Ensure we only count pallets with a valid, non-transitional location
            if (product.location && product.location !== 'INBAY' && product.location !== 'N/A') {
                acc.palletCountsByLocation[product.location] = (acc.palletCountsByLocation[product.location] || 0) + 1;
                if (!acc.palletsByLocation[product.location]) {
                    acc.palletsByLocation[product.location] = [];
                }
                acc.palletsByLocation[product.location].push(product);
            }
            return acc;
        }, { palletCountsByLocation: {}, palletsByLocation: {} });
    }, [products]);

    const showNotification = (message, type = 'success') => {
        setNotification({ message, type });
        setTimeout(() => setNotification({ message: '', type: '' }), 5000);
    };

    const handleAddRack = ({ aisle, shelves, binsPerShelf, error }) => {
        if (error) {
            showNotification(error, 'error');
            return;
        }

        const newAisles = JSON.parse(JSON.stringify(layout?.aisles || []));
        let aisleExists = false;

        for (let i = 0; i < newAisles.length; i++) {
            if (newAisles[i].name === aisle) {
                aisleExists = true;
                if (newAisles[i].racks.length >= 26) {
                    showNotification('Cannot add more than 26 racks to an aisle.', 'error');
                    return;
                }
                const rackNumber = newAisles[i].racks.length + 1;
                newAisles[i].racks.push({ name: rackNumber, shelves, binsPerShelf });
                logAction('Warehouse Layout Updated', `Rack '${numberToLetter(rackNumber)}' was added to Aisle '${aisle}'.`);
                break;
            }
        }

        if (!aisleExists) {
            newAisles.push({ name: aisle, racks: [{ name: 1, shelves, binsPerShelf }] });
            logAction('Warehouse Layout Updated', `Aisle '${aisle}' was created with a new rack.`);
        }

        onUpdateLayout({ aisles: newAisles.sort((a, b) => a.name.localeCompare(b.name)) });
    };

    const handleUpdateLocationConfig = (locationId, config) => {
        const newConfigs = {
            ...(locationConfigs || {}),
            [locationId]: { ...(locationConfigs?.[locationId] || {}), ...config }
        };
        onUpdateLocationConfigs(newConfigs);
        showNotification(`Configuration saved for ${locationId}.`);
    };

    const handleBackupImport = async (importedData) => {
        console.log("--- Starting Pallet Backup Import ---");
        let newProducts = [];
        let skippedCount = 0;
        let localCustomers = [...customers];

        for (const row of importedData) {
            const { CustomerName, StockNumber, InboundRef } = row;

            if (!CustomerName || !StockNumber) {
                console.warn("SKIPPED: Missing Customer Name or Stock Number.", row);
                continue;
            }

            let customer = localCustomers.find(c => c.name.trim().toLowerCase() === CustomerName.trim().toLowerCase());
            
            if (!customer) {
                console.log(`CUSTOMER NOT FOUND: "${CustomerName}". Creating new customer...`);
                const newCustomer = await onAddCustomer({ name: CustomerName, contact: 'N/A', address: 'N/A' });
                if (newCustomer) {
                    console.log(`NEW CUSTOMER CREATED: "${newCustomer.name}" with ID ${newCustomer.id}`);
                    localCustomers.push(newCustomer); // Add to local cache for this session
                    customer = newCustomer;
                } else {
                    console.error(`ERROR: Failed to create new customer "${CustomerName}". Skipping row.`);
                    continue;
                }
            }

            const existingProduct = products.find(p =>
                p.sku === StockNumber &&
                p.customerId === customer.id &&
                p.inboundRef === InboundRef
            );

            if (existingProduct) {
                console.log("DUPLICATE FOUND: A pallet with the same Stock Number, Customer, and Inbound Ref already exists.", existingProduct);
                skippedCount++;
            } else {
                const description = [row.ProductDescription1, row.ProductDescription2, row.ProductDescription3].filter(Boolean).join(' - ');
                const newPallet = {
                    name: description || 'N/A',
                    sku: StockNumber,
                    quantity: parseInt(row.TotalQty, 10) || 0,
                    location: row.Location || 'INBAY',
                    inboundRef: InboundRef || 'N/A',
                    customerId: customer.id,
                    customerName: customer.name
                };
                newProducts.push(newPallet);
                console.log("Pallet is unique. Added to import queue:", newPallet);
            }
        }

        console.log("--- Import Processing Finished ---");

        if (newProducts.length > 0) {
            await onBulkAdd(newProducts);
            logAction('Pallet Backup Import', `Imported ${newProducts.length} new pallets.`);
            showNotification(`Successfully imported ${newProducts.length} pallets. ${skippedCount} duplicates were skipped.`);
        } else {
            let message = 'No new pallets were imported.';
            if (skippedCount > 0) message += ` ${skippedCount} duplicates were found and skipped.`;
            showNotification(message, 'info');
        }
    };

    return (
        <>
            {notification.message && (
                 <div className={`fixed top-24 right-5 py-2 px-4 rounded-lg shadow-lg transition-opacity duration-300 z-[101] ${notification.type === 'success' ? 'bg-green-600 text-white' : 'bg-yellow-500 text-black'}`}>
                     <p>{notification.message}</p>
                 </div>
            )}

            <AddRackingModal
                isOpen={isAddRackingModalOpen}
                onClose={() => setIsAddRackingModalOpen(false)}
                onAddRack={handleAddRack}
            />

            <ConfigureLocationsModal
                isOpen={isConfigureLocationsModalOpen}
                onClose={() => setIsConfigureLocationsModalOpen(false)}
                layout={layout}
                locationConfigs={locationConfigs}
                onUpdateConfig={handleUpdateLocationConfig}
            />

            <ImportBackupModal
                isOpen={isImportModalOpen}
                onClose={() => setIsImportModalOpen(false)}
                onImport={handleBackupImport}
                title="Import Pallet Backup"
                expectedHeaders={[
                    { key: 'CustomerName', label: 'Customer Name' },
                    { key: 'StockNumber', label: 'Stock Number' },
                    { key: 'ProductDescription1', label: 'Product Description 1' },
                    { key: 'ProductDescription2', label: 'Product Description 2' },
                    { key: 'ProductDescription3', label: 'Product Description 3' },
                    { key: 'TotalQty', label: 'Total Qty' },
                    { key: 'Location', label: 'Location' },
                    { key: 'InboundRef', label: 'Inbound Ref' },
                ]}
            />

            <div className="bg-gray-800 rounded-lg shadow-xl p-8 min-h-[calc(100vh - 12rem)]">
                <div className="flex justify-between items-center border-b border-gray-700 pb-4 mb-6">
                    <h2 className="text-2xl font-semibold text-white">Warehouse Visualizer</h2>
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={() => setIsImportModalOpen(true)}
                            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-md flex items-center gap-2"
                        >
                            Import Pallet Backup
                        </button>
                        <button 
                            onClick={() => setIsAddRackingModalOpen(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md flex items-center gap-2"
                        >
                            <SettingsIcon className="w-5 h-5" />
                            Add Racking
                        </button>
                        <button 
                            onClick={() => setIsConfigureLocationsModalOpen(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md flex items-center gap-2"
                        >
                            <EditIcon className="w-5 h-5" />
                            Configure Locations
                        </button>
                    </div>
                </div>
                 <div className="space-y-6">
                     {layout?.aisles?.length > 0 ? layout.aisles.map(aisle => (
                         <div key={aisle.name} className="bg-gray-700/50 p-4 rounded-lg">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold text-white">Aisle {aisle.name}</h3>
                            </div>
                             <div className="space-y-4">
                                 {aisle.racks.map(rack => (
                                     <div key={rack.name} className="relative group bg-gray-600 p-2 rounded-lg">
                                        <div className="space-y-1">
                                            {[...Array(rack.shelves)].slice().reverse().map((_, shelfIndex) => (
                                                <div key={shelfIndex} className="flex flex-wrap gap-0.5">
                                                    {[...Array(rack.binsPerShelf)].map((_, binIndex) => {
                                                        const shelfLetter = numberToLetter(rack.shelves - shelfIndex);
                                                        const binNumber = String(binIndex + 1).padStart(2, '0');
                                                        const locId = `${aisle.name}${shelfLetter}${binNumber}`;
                                                        
                                                        const isLocked = locationConfigs?.[locId]?.isLocked;
                                                        const currentPallets = palletCountsByLocation[locId] || 0;
                                                        const palletsInLocation = palletsByLocation[locId] || [];
                                                        const maxPallets = locationConfigs?.[locId]?.maxPallets || 1;

                                                        let binColor = 'bg-blue-500'; // Default: Empty (Blue)
                                                        let titleText = `Empty (0/${maxPallets})`;

                                                        if (isLocked) {
                                                            binColor = 'bg-black';
                                                            titleText = 'LOCKED';
                                                        } else if (currentPallets > 0) {
                                                            const palletDetails = palletsInLocation.map(p => `\n - ${p.customerName}: ${p.sku}`).join('');
                                                            
                                                            if (currentPallets > maxPallets) {
                                                                binColor = 'bg-red-500'; // Over capacity
                                                                titleText = `Over Capacity (${currentPallets}/${maxPallets})${palletDetails}`;
                                                            } else if (currentPallets === 1) {
                                                                binColor = 'bg-green-500'; // 1 Pallet
                                                                titleText = `1 Pallet (${currentPallets}/${maxPallets})${palletDetails}`;
                                                            } else if (currentPallets === 2) {
                                                                binColor = 'bg-yellow-500'; // 2 Pallets
                                                                titleText = `2 Pallets (${currentPallets}/${maxPallets})${palletDetails}`;
                                                            } else {
                                                                // Fallback for locations with > 2 pallets but not over capacity
                                                                binColor = 'bg-purple-500'; 
                                                                titleText = `Occupied (${currentPallets}/${maxPallets})${palletDetails}`;
                                                            }
                                                        }

                                                        const finalTitle = `${locId} - ${titleText}`;


                                                        return (
                                                            <div key={locId} className={`${binColor} w-3 h-3 rounded-sm`} title={finalTitle}></div>
                                                        );
                                                    })}
                                                </div>
                                            ))}
                                        </div>
                                     </div>
                                 ))}
                             </div>
                         </div>
                     )) : (
                         <div className="text-center py-20 text-gray-500">
                             <MapIcon />
                             <p className="mt-2">Warehouse layout is empty.</p>
                             <p className="text-sm">Start by adding an aisle and racking.</p>
                         </div>
                     )}
                 </div>
            </div>
        </>
    );
};

export default WarehouseConfigPage;
