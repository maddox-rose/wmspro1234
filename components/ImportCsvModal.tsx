
import React, { useState, useEffect } from 'react';
import Modal from './Modal';

const ImportCsvModal = ({
    isOpen,
    onClose,
    onImport,
    title = "Import CSV",
    customers = [],
    fields,
}) => {
    const [step, setStep] = useState(1);
    const [selectedCustomerId, setSelectedCustomerId] = useState('');
    const [file, setFile] = useState(null);
    const [fileHeaders, setFileHeaders] = useState([]);
    const [headerMapping, setHeaderMapping] = useState({});
    const [isParsing, setIsParsing] = useState(false);

    useEffect(() => {
        if (customers.length > 0) {
            setSelectedCustomerId(customers[0].id);
        }
    }, [customers]);

    useEffect(() => {
        // Reset state when modal is reopened
        if (isOpen) {
            setStep(1);
            setFile(null);
            setFileHeaders([]);
            setHeaderMapping({});
            if (customers.length > 0) {
                setSelectedCustomerId(customers[0].id);
            }
        }
    }, [isOpen]);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setIsParsing(true);
            // For simplicity, we're using a basic header extraction.
            // A more robust solution would use a library like PapaParse.
            const reader = new FileReader();
            reader.onload = (event) => {
                const text = event.target.result;
                const firstLine = text.split('\n')[0].trim();
                const headers = firstLine.split(',').map(h => h.trim().replace(/^"|"$/g, ''));
                setFileHeaders(headers);
                // Auto-map headers if names match
                const newMapping = {};
                Object.keys(fields).forEach(key => {
                    const matchingHeader = headers.find(h => h.toLowerCase() === fields[key].toLowerCase());
                    if (matchingHeader) {
                        newMapping[key] = matchingHeader;
                    }
                });
                setHeaderMapping(newMapping);
                setIsParsing(false);
                setStep(2);
            };
            reader.readAsText(selectedFile);
        }
    };
    
    const handleMappingChange = (fieldKey, csvHeader) => {
        setHeaderMapping(prev => ({ ...prev, [fieldKey]: csvHeader }));
    };

    const handleImportClick = () => {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event.target.result;
            const lines = text.split('\n').slice(1);
            const data = lines.map(line => {
                const values = line.split(',');
                const obj = {};
                Object.keys(headerMapping).forEach(fieldKey => {
                    const csvHeader = headerMapping[fieldKey];
                    const headerIndex = fileHeaders.indexOf(csvHeader);
                    if (headerIndex !== -1) {
                        obj[fieldKey] = values[headerIndex]?.trim().replace(/^"|"$/g, '');
                    }
                });
                return obj;
            }).filter(obj => Object.keys(obj).length > 0); // Filter out empty lines

            onImport({
                customerId: selectedCustomerId,
                data: data,
            });
            onClose();
        };
        reader.readAsText(file);
    };

    const isMappingComplete = () => {
        return Object.keys(fields).every(key => headerMapping[key]);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title} size="3xl">
            <div className="space-y-6">
                {/* Step 1: Upload */}
                {step === 1 && (
                    <div className="space-y-4">
                        {customers.length > 0 && (
                             <div>
                                <label className="block text-sm font-medium text-gray-300">Select Customer</label>
                                <select 
                                    value={selectedCustomerId} 
                                    onChange={(e) => setSelectedCustomerId(e.target.value)} 
                                    className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-white"
                                >
                                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                        )}
                        <div>
                            <label className="block text-sm font-medium text-gray-300">Upload CSV File</label>
                            <input 
                                type="file" 
                                onChange={handleFileChange} 
                                className="mt-1 block w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700" 
                                accept=".csv" 
                            />
                        </div>
                         {isParsing && <p className="text-sm text-blue-400">Parsing file...</p>}
                    </div>
                )}

                {/* Step 2: Map Headers */}
                {step === 2 && (
                    <div className="space-y-4">
                        <p className="text-sm text-gray-400">Match the required fields with the column headers from your CSV.</p>
                        <div className="max-h-80 overflow-y-auto pr-2">
                            {Object.entries(fields).map(([key, name]) => (
                                <div key={key} className="grid grid-cols-2 items-center gap-4 py-2 border-b border-gray-700">
                                    <label className="text-sm font-medium text-gray-300">{name}</label>
                                    <select 
                                        value={headerMapping[key] || ''} 
                                        onChange={(e) => handleMappingChange(key, e.target.value)}
                                        className="w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-white"
                                    >
                                        <option value="">Select a header</option>
                                        {fileHeaders.map(h => <option key={h} value={h}>{h}</option>)}
                                    </select>
                                </div>
                            ))}
                        </div>
                         <div className="flex justify-end pt-4">
                            <button onClick={() => setStep(1)} className="mr-3 px-4 py-2 text-sm font-medium text-gray-300 bg-gray-600 hover:bg-gray-500 rounded-md">Back</button>
                            <button onClick={handleImportClick} disabled={!isMappingComplete()} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md disabled:bg-gray-500 disabled:cursor-not-allowed">
                                Import
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default ImportCsvModal;
