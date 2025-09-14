import React from 'react';

const NavLink = ({ text, onClick, isActive, icon }) => (
    <button 
        onClick={onClick} 
        className={`flex items-center w-full px-4 py-3 text-left transition-colors duration-200 focus:outline-none ${isActive ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'}`}>
        {icon && React.cloneElement(icon, { className: "w-6 h-6 mr-3" })}
        <span>{text}</span>
    </button>
);

const Sidebar = ({ onNavigate, currentPage }) => {
    const navLinks = [
        { page: 'dashboard', text: 'Dashboard' },
        { page: 'orders', text: 'Orders' },
        { page: 'inventory', text: 'Inventory' },
        { page: 'customers', text: 'Customers' },
        { page: 'audit', text: 'Audit' },
    ];

    return (
        <div className="w-56 bg-gray-800 text-white h-screen flex flex-col">
            <div className="p-5 border-b border-gray-700">
                <h1 className="text-2xl font-bold">Warehouse</h1>
            </div>
            <nav className="flex-grow py-4">
                {navLinks.map(link => (
                    <NavLink 
                        key={link.page}
                        text={link.text} 
                        onClick={() => onNavigate(link.page)}
                        isActive={currentPage === link.page}
                    />
                ))}
            </nav>
        </div>
    );
};

export default Sidebar;
