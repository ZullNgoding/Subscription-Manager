import React from 'react';
import { Client, User } from '../types';

interface ClientSelectorProps {
  clients: Client[];
  selectedClientId: string | null;
  onClientChange: (id: string) => void;
  user: User | null;
  onUpgradeClick: () => void;
}

const ClientSelector: React.FC<ClientSelectorProps> = ({
  clients,
  selectedClientId,
  onClientChange,
  user,
  onUpgradeClick
}) => {
  const isFreeUser = user?.subscriptionStatus === 'free';
  const clientLimit = isFreeUser ? 1 : 2;
  const canAddMoreClients = !isFreeUser || clients.length < clientLimit;

  return (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-2">
        <label htmlFor="client-select" className="block text-sm font-medium text-foreground">
          Select Client:
        </label>
        {isFreeUser && (
          <div className="text-sm text-muted-foreground">
            {clients.length}/{clientLimit} clients used
            <button
              onClick={onUpgradeClick}
              className="ml-2 text-primary hover:underline"
            >
              Upgrade for unlimited
            </button>
          </div>
        )}
      </div>

      <select
        id="client-select"
        className="w-full p-2 border border-border rounded bg-card text-card-foreground"
        value={selectedClientId || ''}
        onChange={(e) => onClientChange(e.target.value)}
      >
        {clients.map(client => (
          <option key={client.client_id} value={client.client_id}>
            {client.company_name} ({client.contact_email})
          </option>
        ))}
      </select>

      {!canAddMoreClients && (
        <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
          <p className="font-medium">Free plan limit reached</p>
          <p>Upgrade to premium for unlimited clients and advanced features.</p>
          <button
            onClick={onUpgradeClick}
            className="mt-2 px-3 py-1 bg-primary text-primary-foreground rounded text-sm hover:bg-primary/90"
          >
            Upgrade Now
          </button>
        </div>
      )}
    </div>
  );
};

export default ClientSelector;
