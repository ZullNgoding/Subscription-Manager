import React from 'react';
import { Client, SavingsRecord, Subscription } from '../types';

interface DashboardTabProps {
  client: Client;  
  savingsRecords?: SavingsRecord[];  
  totalSavings?: number;  
  totalFees?: number;  
  unusedSubscriptions?: Subscription[];  
  formatCurrency?: (amount: number) => string;  
  formatDate?: (date: string) => string;  
}

const DashboardTab: React.FC<DashboardTabProps> = ({
  client,
  savingsRecords = [], 
  totalSavings, 
  totalFees,  
  unusedSubscriptions = client.subscriptions.filter(sub => !sub.is_in_use),  
  formatCurrency = (amount: number) => `$${amount.toLocaleString()}`,  
  formatDate = (date: string) => new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),  
}) => {
  
  const calculatedTotalSavings = totalSavings ?? savingsRecords.reduce((sum, record) => sum + record.saved_amount, 0);

  // Hitung totalFees 
  const calculatedTotalFees = totalFees ?? savingsRecords.reduce((sum, record) => sum + record.our_fee_amount, 0);
  const finalUnusedSubscriptions = unusedSubscriptions ?? client.subscriptions.filter(sub => !sub.is_in_use);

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
          <p className="text-2xl font-bold text-green-600">{formatCurrency(calculatedTotalSavings)}</p>
        </div>
        <div className="bg-card text-card-foreground p-4 rounded-lg shadow">
          <h3 className="text-sm font-medium mb-2 text-muted-foreground">Our Fees</h3>
          <p className="text-2xl font-bold">{formatCurrency(calculatedTotalFees)}</p>
        </div>
      </div>

      {/* Unused Subscriptions Alert */}
      {finalUnusedSubscriptions.length > 0 && (
        <div className="bg-yellow-400 border-l-4 border-yellow-600 text-black p-4 mb-6 rounded">
          <div className="flex">
            <div className="py-1">
              <svg className="h-6 w-6 text-black mr-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div>
              <p className="font-bold">Unused Subscriptions Detected</p>
              <p>You have {finalUnusedSubscriptions.length} subscription{finalUnusedSubscriptions.length !== 1 ? 's' : ''} that appear to be unused.</p>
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
                .map((subscription) => (
                  <tr key={subscription.sub_id}>
                    <td className="px-4 py-2 text-card-foreground">{subscription.tool_name}</td>
                    <td className="px-4 py-2 text-card-foreground">{formatDate(subscription.renewal_date)}</td>
                    <td className="px-4 py-2 text-card-foreground">{formatCurrency(subscription.cost)}</td>
                    <td className="px-4 py-2">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        subscription.cancellation_status === 'Active'
                          ? 'bg-green-400 text-black'
                          : subscription.cancellation_status === 'Pending Cancellation'
                          ? 'bg-yellow-400 text-black'
                          : 'bg-red-400 text-white'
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

      {/* Recent Savings Records Table */}
      {savingsRecords.length > 0 && (
        <div className="bg-card text-card-foreground p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4 text-foreground">Recent Savings</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Date</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Saved Amount</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Source</th>
                  <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Our Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {savingsRecords
                  .sort((a, b) => new Date(b.savings_date).getTime() - new Date(a.savings_date).getTime())
                  .slice(0, 5)
                  .map((record) => (
                    <tr key={record.record_id}>
                      <td className="px-4 py-2 text-card-foreground">{formatDate(record.savings_date)}</td>
                      <td className="px-4 py-2 text-card-foreground text-green-600 font-semibold">
                        {formatCurrency(record.saved_amount)}
                      </td>
                      <td className="px-4 py-2 text-card-foreground">{record.savings_source}</td>
                      <td className="px-4 py-2 text-card-foreground">{formatCurrency(record.our_fee_amount)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {savingsRecords.length > 5 && (
            <p className="text-sm text-muted-foreground mt-2">Showing 5 of {savingsRecords.length} recent savings.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default DashboardTab;