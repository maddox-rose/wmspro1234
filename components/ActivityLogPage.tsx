
import React from 'react';

const ActivityLogPage = ({ logs }) => {
    return (
        <div className="bg-gray-800 p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-bold text-white mb-4">Activity Log</h2>
            <div className="overflow-x-auto">
                <table className="min-w-full bg-gray-900 rounded-lg">
                    <thead>
                        <tr>
                            <th className="py-3 px-4 text-left text-gray-400 font-bold uppercase">Timestamp</th>
                            <th className="py-3 px-4 text-left text-gray-400 font-bold uppercase">User</th>
                            <th className="py-3 px-4 text-left text-gray-400 font-bold uppercase">Action</th>
                            <th className="py-3 px-4 text-left text-gray-400 font-bold uppercase">Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.map((log) => (
                            <tr key={log.id} className="border-b border-gray-700">
                                <td className="py-3 px-4 text-white">{new Date(log.timestamp.seconds * 1000).toLocaleString()}</td>
                                <td className="py-3 px-4 text-white">{log.user}</td>
                                <td className="py-3 px-4 text-white">{log.action}</td>
                                <td className="py-3 px-4 text-white">{log.details}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ActivityLogPage;
