import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LandingPage from './components/LandingPage';
import Header from './components/Header';
import ClientSelector from './components/ClientSelector';
import DashboardTab from './components/DashboardTab';
import SubscriptionTab from './components/SubscriptionTab';
import SavingsTab from './components/SavingsTab';
import PremiumModal from './components/PremiumModal';
import Footer from './components/Footer';
import { Client, SavingsRecord } from './types';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center p-8 bg-card rounded-lg shadow-md max-w-md">
            <h2 className="text-xl font-semibold mb-4 text-red-600">Something went wrong</h2>
            <p className="text-muted-foreground mb-4">Please refresh the page.</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:shadow-md"
            >
              Reload App
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const MainApp: React.FC = () => {
  const { user, logout } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [savingsRecords, setSavingsRecords] = useState<SavingsRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'subscriptions' | 'savings'>('dashboard');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPremiumModal, setShowPremiumModal] = useState(false);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data: clientsData } = await axios.get<Client[]>('/api/clients');
      const { data: savingsData } = await axios.get<SavingsRecord[]>('/api/savings');

      setClients(clientsData);
      setSavingsRecords(savingsData);

      if (clientsData.length > 0) {
        setSelectedClientId(clientsData[0].client_id);
      }
    } catch (err: any) {
      console.error('Fetch error:', err);
      if (err.response?.status === 403 && err.response?.data?.upgradeRequired) {
        setShowPremiumModal(true);
      } else {
        setError('Failed to load data. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const selectedClient = clients.find(c => c.client_id === selectedClientId);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-foreground text-lg">Loading B2B Subscription Manager...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <Header activeTab={activeTab} setActiveTab={setActiveTab} onLogout={logout} user={user} />

        {error && (
          <div className="alert alert-error mx-4 mt-4">
            <p className="font-semibold">Error: {error}</p>
            <button onClick={() => fetchData()} className="ml-2 underline hover:no-underline">
              Retry
            </button>
          </div>
        )}

        <main className="container flex-grow">
          <ClientSelector
            clients={clients}
            selectedClientId={selectedClientId}
            onClientChange={setSelectedClientId}
            user={user}
            onUpgradeClick={() => setShowPremiumModal(true)}
          />

          {selectedClient ? (
            <div className="mt-6 space-y-6">
              {activeTab === 'dashboard' && <DashboardTab client={selectedClient} savingsRecords={savingsRecords} onClientUpdate={fetchData} />}
              {activeTab === 'subscriptions' && <SubscriptionTab client={selectedClient} onClientUpdate={fetchData} />}
              {activeTab === 'savings' && <SavingsTab client={selectedClient} savingsRecords={savingsRecords} />}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <h2 className="text-xl font-semibold mb-2">No Clients Found</h2>
              <p>Please add a client or check your backend connection.</p>
            </div>
          )}
        </main>

        <Footer />

        <PremiumModal
          isOpen={showPremiumModal}
          onClose={() => setShowPremiumModal(false)}
          onSuccess={() => {
            setShowPremiumModal(false);
            fetchData();
          }}
        />
      </div>
    </ErrorBoundary>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/app/*"
            element={
              <MainApp />
            }
          />
          <Route path="/success" element={<div className="min-h-screen flex items-center justify-center"><div className="text-center"><h1 className="text-2xl font-bold text-green-600">Payment Successful!</h1><p>Redirecting...</p></div></div>} />
          <Route path="/cancel" element={<div className="min-h-screen flex items-center justify-center"><div className="text-center"><h1 className="text-2xl font-bold text-red-600">Payment Cancelled</h1><p>You can try again anytime.</p></div></div>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
