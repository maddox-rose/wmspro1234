
import React, { useState, useEffect } from 'react';
import { fetchUsers, addUser, updateUser } from '../services/firestoreService';

const UserManagementPage = () => {
    const [users, setUsers] = useState([]);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    useEffect(() => {
        const loadUsers = async () => {
            const fetchedUsers = await fetchUsers();
            setUsers(fetchedUsers);
        };
        loadUsers();
    }, []);

    const openEditModal = (user) => {
        setSelectedUser(user);
        setIsEditModalOpen(true);
    };

    const closeEditModal = () => {
        setIsEditModalOpen(false);
        setSelectedUser(null);
    };

    const openAddModal = () => {
        setIsAddModalOpen(true);
    };

    const closeAddModal = () => {
        setIsAddModalOpen(false);
    };

    const handleSave = async (userToSave) => {
        if (userToSave.id) {
            await updateUser(userToSave);
            setUsers(users.map(user => user.id === userToSave.id ? userToSave : user));
        } else {
            const newUser = await addUser(userToSave);
            setUsers([...users, newUser]);
        }
        closeEditModal();
        closeAddModal();
    };

    return (
        <div className="bg-gray-800 p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">User Management</h2>
                <button 
                    onClick={openAddModal}
                    className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded"
                >
                    Add User
                </button>
            </div>
            
            <table className="min-w-full bg-gray-900 rounded-lg">
                <thead>
                    <tr>
                        <th className="py-3 px-4 text-left text-gray-400 font-bold uppercase">Username</th>
                        <th className="py-3 px-4 text-left text-gray-400 font-bold uppercase">First Name</th>
                        <th className="py-3 px-4 text-left text-gray-400 font-bold uppercase">Last Name</th>
                        <th className="py-3 px-4 text-left text-gray-400 font-bold uppercase">Role</th>
                        <th className="py-3 px-4 text-left text-gray-400 font-bold uppercase">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map((user) => (
                        <tr key={user.id} className="border-b border-gray-700">
                            <td className="py-3 px-4 text-white">{user.username}</td>
                            <td className="py-3 px-4 text-white">{user.firstName}</td>
                            <td className="py-3 px-4 text-white">{user.lastName}</td>
                            <td className="py-3 px-4 text-white">{user.role}</td>
                            <td className="py-3 px-4">
                                <button 
                                    onClick={() => openEditModal(user)}
                                    className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded"
                                >
                                    Settings
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {isEditModalOpen && (
                <UserSettingsModal 
                    user={selectedUser} 
                    onClose={closeEditModal} 
                    onSave={handleSave} 
                />
            )}

            {isAddModalOpen && (
                <UserSettingsModal 
                    user={null} 
                    onClose={closeAddModal} 
                    onSave={handleSave} 
                />
            )}
        </div>
    );
};

const UserSettingsModal = ({ user, onClose, onSave }) => {
    const [formData, setFormData] = useState(user || { username: '', firstName: '', lastName: '', role: 'Viewer', password: '' });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
            <div className="bg-gray-800 p-6 rounded-lg shadow-md w-1/3">
                <h3 className="text-xl font-bold text-white mb-4">{user ? 'Edit User' : 'Add User'}</h3>
                <form onSubmit={handleSubmit}>
                     <div className="mb-4">
                        <label className="block text-gray-400 mb-2" htmlFor="username">Username</label>
                        <input type="text" id="username" name="username" value={formData.username} onChange={handleChange} className="w-full bg-gray-700 text-white p-2 rounded" />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-400 mb-2" htmlFor="firstName">First Name</label>
                        <input type="text" id="firstName" name="firstName" value={formData.firstName} onChange={handleChange} className="w-full bg-gray-700 text-white p-2 rounded" />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-400 mb-2" htmlFor="lastName">Last Name</label>
                        <input type="text" id="lastName" name="lastName" value={formData.lastName} onChange={handleChange} className="w-full bg-gray-700 text-white p-2 rounded" />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-400 mb-2" htmlFor="password">Password</label>
                        <input type="password" id="password" name="password" value={formData.password} onChange={handleChange} className="w-full bg-gray-700 text-white p-2 rounded" />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-400 mb-2" htmlFor="role">Role</label>
                        <select id="role" name="role" value={formData.role} onChange={handleChange} className="w-full bg-gray-700 text-white p-2 rounded">
                            <option>Admin</option>
                            <option>Editor</option>
                            <option>Viewer</option>
                        </select>
                    </div>
                    <div className="flex justify-end">
                        <button type="button" onClick={onClose} className="mr-2 bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded">
                            Cancel
                        </button>
                        <button type="submit" className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded">
                            Save
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default UserManagementPage;
