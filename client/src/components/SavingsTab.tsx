import React from 'react';
import { Client } from '../types';

interface SubscriptionTabProps {
  client: Client;
}

const SubscriptionTab: React.FC<SubscriptionTabProps> = ({ client }) => {
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleEdit = (subId: string) => {
    // TODO: Implement edit modal/API call
    console.log(`Edit subscription ${subId}`);
  };

  const handleFlagUnused = (subId: string) => {
    // TODO: API call to update is_in_use = false
    console.log(`Flag unused: ${subId}`);
  };

  const handleCancel = (subId: string) => {
    // TODO: API call to update cancellation_status = 'Pending Cancellation'
    console.log(`Cancel subscription ${subId}`);
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4 text-foreground">Subscriptions - {client.company_name}</h2>
      
      <div className="bg-card text-card-foreground rounded-lg shadow overflow-hidden mb-4">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Tool</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Billing Cycle</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Cost</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Renewal Date</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Last Used</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Status</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {client.subscriptions.map(subscription => (
                <tr key={subscription.sub_id} className={!subscription.is_in_use ? 'bg-red-50' : ''}>
                  <td className="px-4 py-3 text-card-foreground">{subscription.tool_name}</td>
                  <td className="px-4 py-3 text-card-foreground">{subscription.billing_cycle}</td>
                  <td className="px-4 py-3 text-card-foreground">{formatCurrency(subscription.cost)}</td>
                  <td className="px-4 py-3 text-card-foreground">{formatDate(subscription.renewal_date)}</td>
                  <td className="px-4 py-3 text-card-foreground">
                    {subscription.last_used_date ? formatDate(subscription.last_used_date) : 'Never'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      subscription.is_in_use 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {subscription.is_in_use ? 'In Use' : 'Not Used'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex space-x-2">
                      <button 
                        className="px-2 py-1 bg-primary text-primary-foreground rounded text-sm hover:bg-primary/90"
                        onClick={() => handleEdit(subscription.sub_id)}
                      >
                        Edit
                      </button>
                      {subscription.is_in_use ? (
                        <button 
                          className="px-2 py-1 bg-yellow-500 text-white rounded text-sm hover:bg-yellow-600"
                          onClick={() => handleFlagUnused(subscription.sub_id)}
                        >
                          Flag Unused
                        </button>
                      ) : (
                        <button 
                          className="px-2 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                          onClick={() => handleCancel(subscription.sub_id)}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="mt-4 flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          Total subscriptions: {client.subscriptions.length}
        </p>
        <button className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90">
          Add New Subscription
        </button>
      </div>
    </div>
  );
};

export default SubscriptionTab;
