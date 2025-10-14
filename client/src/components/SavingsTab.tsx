import React from 'react';
import { Client, SavingsRecord } from '../types';  

interface SavingsTabProps {
  client: Client;  
  savingsRecords?: SavingsRecord[];  
  formatCurrency?: (amount: number) => string;  
  formatDate?: (date: string) => string; 
}

const SavingsTab: React.FC<SavingsTabProps> = ({
  client,
  savingsRecords = [],  
  formatCurrency = (amount: number) => `$${amount.toLocaleString()}`,
  formatDate = (date: string) => new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
}) => {
  if (savingsRecords.length === 0) {
    return (
        <div className="text-center py-12 text-muted-foreground">
        <h2 className="text-xl font-semibold mb-2 text-green-400">No Savings Records</h2>
        <p>No savings data available for {client.company_name}. Check back later or refresh data.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4 text-foreground">Savings Records - {client.company_name}</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4 mb-6">
        <div className="bg-card text-card-foreground p-4 rounded-lg shadow">
          <h3 className="text-sm font-medium mb-2 text-muted-foreground">Total Savings</h3>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(savingsRecords.reduce((sum, record) => sum + record.saved_amount, 0))}</p>
        </div>
        <div className="bg-card text-card-foreground p-4 rounded-lg shadow">
          <h3 className="text-sm font-medium mb-2 text-muted-foreground">Total Our Fees</h3>
          <p className="text-2xl font-bold">{formatCurrency(savingsRecords.reduce((sum, record) => sum + record.our_fee_amount, 0))}</p>
        </div>
      </div>

      <div className="bg-card text-card-foreground p-4 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4 text-foreground">Savings History</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-border">
            <thead className="bg-muted">
              <tr>
                <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Date</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Saved Amount</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Source</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Our Fee Amount</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Fee Percentage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {savingsRecords
                .sort((a, b) => new Date(b.savings_date).getTime() - new Date(a.savings_date).getTime())
                .map((record) => (
                  <tr key={record.record_id}>
                    <td className="px-4 py-2 text-card-foreground">{formatDate(record.savings_date)}</td>
                    <td className="px-4 py-2 text-card-foreground text-green-600 font-semibold">{formatCurrency(record.saved_amount)}</td>
                    <td className="px-4 py-2 text-card-foreground">{record.savings_source}</td>
                    <td className="px-4 py-2 text-card-foreground">{formatCurrency(record.our_fee_amount)}</td>
                    <td className="px-4 py-2 text-card-foreground">{record.our_fee_percentage}%</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        {savingsRecords.length > 5 && (
          <p className="text-sm text-muted-foreground mt-2">Showing all {savingsRecords.length} records.</p>
        )}
      </div>
    </div>
  );
};

export default SavingsTab;