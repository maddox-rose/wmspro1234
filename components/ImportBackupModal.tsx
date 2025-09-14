
import React, { useState } from 'react';
import Modal from './Modal';

const ImportBackupModal = ({ isOpen, onClose, onImport, expectedHeaders, title }) => {
    const [file, setFile] = useState(null);
    const [headers, setHeaders] = useState([]);
    const [mapping, setMapping] = useState({});
    const [step, setStep] = useState(1);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        setFile(selectedFile);
        setStep(1);
        setMapping({});
        setHeaders([]);
        if (selectedFile) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const text = event.target.result;
                const firstLine = text.split('\n')[0];
                const fileHeaders = firstLine.split(',').map(h => h.trim());
                setHeaders(fileHeaders);
                setStep(2);
            };
            reader.readAsText(selectedFile);
        }
    };

    const handleMappingChange = (modelField, csvHeader) => {
        setMapping(prev => ({ ...prev, [modelField]: csvHeader }));
    };

    const handleProcessImport = () => {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const text = event.target.result;
            const lines = text.split('\n').slice(1);
            const importedData = lines.map(line => {
                const values = line.split(',').map(v => v.trim());
                const row = {};
                expectedHeaders.forEach(modelField => {
                    const csvHeader = mapping[modelField.key];
                    const csvHeaderIndex = headers.indexOf(csvHeader);
                    if (csvHeader && csvHeaderIndex !== -1) {
                        row[modelField.key] = values[csvHeaderIndex];
                    }
                });
                return row;
            });
            onImport(importedData);
            onClose();
        };
        reader.readAsText(file);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title}>
            {step === 1 && (
                <div className="p-4">
                    <label className="block text-sm font-medium text-gray-400 mb-2">Upload CSV File</label>
                    <input type="file" accept=".csv" onChange={handleFileChange} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"/>
                    <p className="mt-2 text-xs text-gray-500">Your CSV should include headers for at least the following fields: {expectedHeaders.map(h => h.label).join(', ')}.</p>
                </div>
            )}
            {step === 2 && (
                <div>
                    <div className="p-4">
                        <h4 className="text-lg font-semibold text-white mb-2">Map Fields to CSV Headers</h4>
                        <p className="text-sm text-gray-400 mb-4">Match the required fields to the corresponding columns from your uploaded CSV file.</p>
                        <div className="space-y-3">
                            {expectedHeaders.map(field => (
                                <div key={field.key} className="grid grid-cols-2 gap-4 items-center">
                                    <span className="font-medium text-gray-300">{field.label}</span>
                                    <select onChange={(e) => handleMappingChange(field.key, e.target.value)} className="w-full bg-gray-700 border-gray-600 rounded-md shadow-sm text-white focus:ring-blue-500 focus:border-blue-500 p-2">
                                        <option value="">Select CSV Header...</option>
                                        {headers.map(header => (
                                            <option key={header} value={header}>{header}</option>
                                        ))}
                                    </select>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="px-4 py-3 bg-gray-700/50 flex justify-end">
                        <button onClick={handleProcessImport} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md">
                            Process Import
                        </button>
                    </div>
                </div>
            )}
        </Modal>
    );
};

export default ImportBackupModal;
