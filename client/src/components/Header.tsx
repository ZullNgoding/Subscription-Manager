import React from 'react';
import { User } from '../types';

interface HeaderProps {
  activeTab: 'dashboard' | 'subscriptions' | 'savings';
  setActiveTab: (tab: 'dashboard' | 'subscriptions' | 'savings') => void;
  onLogout: () => void;
  user: User | null;
}

const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, onLogout, user }) => {
  return (
    <header className="bg-primary text-primary-foreground p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold">B2B Subscription Manager</h1>
        <div className="flex items-center space-x-4">
          <nav className="flex space-x-4">
            <button
              className={`px-3 py-2 rounded ${
                activeTab === 'dashboard'
                  ? 'bg-primary-foreground text-primary'
                  : 'hover:bg-primary-foreground/20'
              }`}
              onClick={() => setActiveTab('dashboard')}
            >
              Dashboard
            </button>
            <button
              className={`px-3 py-2 rounded ${
                activeTab === 'subscriptions'
                  ? 'bg-primary-foreground text-primary'
                  : 'hover:bg-primary-foreground/20'
              }`}
              onClick={() => setActiveTab('subscriptions')}
            >
              Subscriptions
            </button>
            <button
              className={`px-3 py-2 rounded ${
                activeTab === 'savings'
                  ? 'bg-primary-foreground text-primary'
                  : 'hover:bg-primary-foreground/20'
              }`}
              onClick={() => setActiveTab('savings')}
            >
              Savings
            </button>
          </nav>
          {user && (
            <div className="flex items-center space-x-4">
              <span className="text-sm">{user.email}</span>
              <span className={`px-2 py-1 rounded text-xs ${
                user.subscriptionStatus === 'premium'
                  ? 'bg-yellow-500 text-black'
                  : 'bg-gray-600 text-white'
              }`}>
                {user.subscriptionStatus}
              </span>
              <button
                onClick={onLogout}
                className="px-3 py-2 rounded hover:bg-primary-foreground/20"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
