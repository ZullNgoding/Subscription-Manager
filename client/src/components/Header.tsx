import React from 'react';

interface HeaderProps {
  activeTab: 'dashboard' | 'subscriptions' | 'savings';
  setActiveTab: (tab: 'dashboard' | 'subscriptions' | 'savings') => void;
}

const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  return (
    <header className="bg-primary text-primary-foreground p-4 shadow-md">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-2xl font-bold">B2B Subscription Manager</h1>
        <nav className="flex space-x-4">
          <button 
            className={`px-3 py-2 rounded ${activeTab === 'dashboard' ? 'bg-primary-foreground text-primary' : 'hover:bg-primary-foreground/20'}`}
            onClick={() => setActiveTab('dashboard')}
          >
            Dashboard
          </button>
          <button 
            className={`px-3 py-2 rounded ${activeTab === 'subscriptions' ? 'bg-primary-foreground text-primary' : 'hover:bg-primary-foreground/20'}`}
            onClick={() => setActiveTab('subscriptions')}
          >
            Subscriptions
          </button>
          <button 
            className={`px-3 py-2 rounded ${activeTab === 'savings' ? 'bg-primary-foreground text-primary' : 'hover:bg-primary-foreground/20'}`}
            onClick={() => setActiveTab('savings')}
          >
            Savings
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;