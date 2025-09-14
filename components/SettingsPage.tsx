
import React, { useState } from 'react';
import CustomersPage from './CustomersPage';
import WarehouseConfigPage from './WarehouseConfigPage';
import UserManagementPage from './UserManagementPage';
import AuditPage from './AuditPage';

const SettingsPage = (props) => {
    const [activeTab, setActiveTab] = useState('customers');

    const tabs = {
        customers: { title: 'Customers', component: CustomersPage },
        userManagement: { title: 'User Management', component: UserManagementPage },
        warehouseConfig: { title: 'Warehouse Config', component: WarehouseConfigPage },
        audit: { title: 'Audit Trail', component: AuditPage },
    };

    const ActiveComponent = tabs[activeTab].component;

    return (
        <div className="space-y-6">
            <div className="flex border-b border-gray-700">
                {Object.entries(tabs).map(([key, tab]) => (
                    <button
                        key={key}
                        onClick={() => setActiveTab(key)}
                        className={`px-4 py-2 text-sm font-medium transition-colors duration-200 
                            ${activeTab === key 
                                ? 'border-b-2 border-blue-500 text-white' 
                                : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        {tab.title}
                    </button>
                ))}
            </div>

            <div>
                <ActiveComponent {...props} />
            </div>
        </div>
    );
};

export default SettingsPage;
