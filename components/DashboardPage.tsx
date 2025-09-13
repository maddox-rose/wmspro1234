
import React from 'react';

const DashboardPage = () => {
    return (
        <div className="bg-gray-800 rounded-lg shadow p-6">
            <h1 className="text-2xl font-bold text-white mb-4">Dashboard</h1>
            <div className="bg-gray-700/50 p-8 rounded-lg text-center">
                <h2 className="text-xl font-semibold text-white">Welcome to WMS Pro</h2>
                <p className="text-gray-400 mt-2">
                    This is your main dashboard. Key metrics and alerts will be displayed here in the future.
                </p>
                <p className="text-gray-400 mt-1">
                    Select a page from the side navigation to manage inventory, orders, and customers.
                </p>
            </div>
        </div>
    );
};

export default DashboardPage;
