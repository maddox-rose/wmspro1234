
import React, { useState } from 'react';

const UserCircleIcon = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="10" r="3"></circle><path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662"></path>
    </svg>
);
  
const Header = ({ title, user, onLogout, onSettingsClick }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const getDisplayName = () => {
        if (!user) {
            return "User";
        }
        if (user.firstName && user.lastName) {
            return `${user.firstName} ${user.lastName}`;
        }
        if (user.name) {
            return user.name;
        }
        if (user.username) {
            return user.username;
        }
        return "User";
    };

    const displayName = getDisplayName();

    return (
        <header className="flex items-center justify-between h-16 px-6 bg-gray-900 border-b border-gray-700/50">
            <h1 className="text-xl font-semibold text-white">{title}</h1>
            <div className="relative">
                <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="flex items-center gap-3 text-white focus:outline-none">
                    <span className="hidden sm:inline">{displayName}</span>
                    <UserCircleIcon className="w-8 h-8" />
                </button>

                {isMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-md shadow-lg py-1 z-50 text-white ring-1 ring-black ring-opacity-5">
                        <div className="px-4 py-2 border-b border-gray-700">
                            <p className="text-sm font-medium truncate">{displayName}</p>
                            {user?.username && displayName !== user.username && (
                                <p className="text-xs text-gray-400 truncate">{user.username}</p>
                            )}
                        </div>
                        <div className="py-1">
                            <button 
                                onClick={() => { onSettingsClick(); setIsMenuOpen(false); }}
                                className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-700"
                            >
                                Settings
                            </button>
                            <button 
                                onClick={() => { onLogout(); setIsMenuOpen(false); }}
                                className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-700"
                            >
                                Log Out
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;
