import React, { useState, useEffect } from 'react';
import Modal from './Modal';

const AddEditCustomerModal = ({ isOpen, onClose, onSave, customer }) => {
    const [name, setName] = useState('');

    useEffect(() => {
        if (isOpen) {
            setName(customer ? customer.name : '');
        }
    }, [isOpen, customer]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name.trim()) return; // Basic validation
        onSave({ ...customer, name });
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={customer ? 'Edit Customer' : 'Add New Customer'}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="customerName" className="block text-sm font-medium text-gray-300">Customer Name</label>
                    <input 
                        id="customerName" 
                        type="text" 
                        value={name} 
                        onChange={(e) => setName(e.target.value)} 
                        required 
                        className="mt-1 block w-full bg-gray-700 border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-white"
                    />
                </div>
                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-700">
                    <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-300 bg-gray-600 rounded-md hover:bg-gray-500">Cancel</button>
                    <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">Save</button>
                </div>
            </form>
        </Modal>
    );
};

export default AddEditCustomerModal;
