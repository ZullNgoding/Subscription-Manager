import React from 'react';
import { Client, SavingsRecord } from '../types';

interface DashboardTabProps {
  client: Client;
  savingsRecords: SavingsRecord[];
}

const DashboardTab: React.FC<DashboardTabProps> = ({ client, savingsRecords }) => {
  const clientSavings = savingsRecords.filter(record => record.client_id === client.client_id);
  const totalSavings = clientSavings.reduce((sum, record) => sum + record.saved_amount, 0);
  const totalFees = clientSavings.reduce((sum, record) => sum + record.our_fee_amount, 0);
  const unusedSubscriptions = client.subscriptions.filter(sub => !sub.is_in_use);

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

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4 text-foreground">Dashboard - {client.company_name}</h2>
      
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-card text-card-foreground p-4 rounded-lg shadow">
          <h3 className="text-sm font-medium mb-2 text-muted-foreground">Annual SaaS Spend</h3>
          <p className="text-2xl font-bold">{formatCurrency(client.total_annual_saas_spend)}</p>
        </div>
        
        <div className="bg-card text-card-foreground p-4 rounded-lg shadow">
          <h3 className="text-sm font-medium mb-2 text-muted-foreground">Active Subscriptions</h3>
          <p className="text-2xl font-bold">{client.subscriptions.filter(sub => sub.is_in_use).length}</p>
        </div>
        
        <div className="bg-card text-card-foreground p-4 rounded-lg shadow">
          <h3 className="text-sm font-medium mb-2 text-muted-foreground">Total Savings</h3>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalSavings)}</p>
        </div>
        
        <div className="bg-card text-card-foreground p-4 rounded-lg shadow">
          <h3 className="text-sm font-medium mb-2 text-muted-foreground">Our Fees</h3>
          <p className="text-2xl font-bold">{formatCurrency(totalFees)}</p>
        </div>
      </div>
      
      {/* Unused Subscriptions Alert */}
      {unusedSubscriptions.length > 0 && (
        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-6 rounded">
          <div className="flex">
            <div className="py-1">
              <svg className="h-6 w-6 text-yellow-500 mr-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <p className="font-bold">Unused Subscriptions Detected</p>
              <p>You have {unusedSubscriptions.length} subscription{unusedSubscriptions.length !== 1 ? 's' : ''} that appear to be unused.</p>
            </div>
          </div>
        </div>
      )}
      
      {/* Upcoming Renewals Table */}
      <div className="bg-card text-card-foreground p-4 rounded-lg shadow mb-6">
        <h3 className="text-lg font-semibold mb-4 text-foreground">Upcoming Renewals</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted">
              <tr>
                <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Tool</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Renewal Date</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Cost</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {client.subscriptions
                .filter(sub => new Date(sub.renewal_date) > new Date())
                .sort((a, b) => new Date(a.renewal_date).getTime() - new Date(b.renewal_date).getTime())
                .slice(0, 5)
                .map(subscription => (
                  <tr key={subscription.sub_id}>
                    <td className="px-4 py-2 text-card-foreground">{subscription.tool_name}</td>
                    <td className="px-4 py-2 text-card-foreground">{formatDate(subscription.renewal_date)}</td>
                    <td className="px-4 py-2 text-card-foreground">{formatCurrency(subscription.cost)}</td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        subscription.cancellation_status === 'Active' 
                          ? 'bg-green-100 text-green-800' 
                          : subscription.cancellation_status === 'Pending Cancellation'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {subscription.cancellation_status}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DashboardTab;