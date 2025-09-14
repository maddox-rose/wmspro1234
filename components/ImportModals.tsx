import React, { useState, useEffect } from 'react';
import Modal from './Modal';

export const CustomerSelectModal = ({ isOpen, onClose, customers, onContinue }) => {
    const [selectedCustomerId, setSelectedCustomerId] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);

    useEffect(() => {
        if (isOpen) {
            // Reset file on open
            setSelectedFile(null);
            // Set default customer if not already set
            if (customers.length > 0 && !selectedCustomerId) {
                setSelectedCustomerId(customers[0].id);
            }
        }
    }, [isOpen, customers]);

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
                    <button onClick={() => selectedFile && selectedCustomerId && onContinue(selectedCustomerId, selectedFile)} disabled={!selectedFile || !selectedCustomerId} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-not-allowed">Continue</button>
                </div>
            </div>
        </Modal>
    );
};

export const ColumnMappingModal = ({ isOpen, onClose, csvHeaders, onConfirm, initialMap, fields, title }: { isOpen: boolean, onClose: () => void, csvHeaders: string[], onConfirm: (map: any) => void, initialMap: any, fields: Record<string, string>, title: string }) => {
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