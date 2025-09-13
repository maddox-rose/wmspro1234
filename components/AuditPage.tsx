
import React, { useState, useMemo } from 'react';

const AuditPage = ({ auditLog }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState({ key: 'timestamp', direction: 'descending' });

    const sortedAndFilteredLogs = useMemo(() => {
        let filteredLogs = [...auditLog].filter(log =>
            Object.values(log).some(val => String(val).toLowerCase().includes(searchTerm.toLowerCase()))
        );

        if (sortConfig.key !== null) {
            filteredLogs.sort((a, b) => {
                let aValue = a[sortConfig.key];
                let bValue = b[sortConfig.key];

                // Timestamps are already Date objects from firestoreService
                if (aValue < bValue) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (aValue > bValue) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return filteredLogs;
    }, [auditLog, searchTerm, sortConfig]);

    const requestSort = (key) => {
        let direction = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        } else if (sortConfig.key === key && sortConfig.direction === 'descending') {
            direction = 'ascending'
        }
        setSortConfig({ key, direction });
    };

    const getSortIndicator = (key) => {
        if (sortConfig.key !== key) return '';
        return sortConfig.direction === 'ascending' ? '▲' : '▼';
    };

    return (
        <div className="bg-gray-800 rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-white">System Audit Trail</h2>
                <input
                    type="text"
                    placeholder="Search logs..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-1/3 px-4 py-2 bg-gray-700 border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                    <thead className="bg-gray-700/50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                <button onClick={() => requestSort('timestamp')} className="flex items-center gap-2">Timestamp {getSortIndicator('timestamp')}</button>
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                <button onClick={() => requestSort('user')} className="flex items-center gap-2">User {getSortIndicator('user')}</button>
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                                <button onClick={() => requestSort('action')} className="flex items-center gap-2">Action {getSortIndicator('action')}</button>
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Details</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                        {sortedAndFilteredLogs.map(log => (
                            <tr key={log.id} className="hover:bg-gray-700/40">
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{log.timestamp?.toLocaleString() || 'N/A'}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{log.user}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-white font-semibold">{log.action}</td>
                                <td className="px-6 py-4 text-sm text-gray-300">{log.details}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AuditPage;