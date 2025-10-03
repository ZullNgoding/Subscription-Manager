import React from 'react';
import { Client } from '../types';

interface ClientSelectorProps {
  clients: Client[];
  selectedClientId: string | null;
  onClientChange: (clientId: string) => void;
}

const ClientSelector: React.FC<ClientSelectorProps> = ({ clients, selectedClientId, onClientChange }) => {
  return (
    <div className="mb-6">
      <label htmlFor="client-select" className="block text-sm font-medium mb-2">Select Client:</label>
      <select 
        id="client-select"
        className="w-full p-2 border border-border rounded bg-background"
        value={selectedClientId || ''}
        onChange={(e) => onClientChange(e.target.value)}
      >
        {clients.map(client => (
          <option key={client.client_id} value={client.client_id}>
            {client.company_name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default ClientSelector;