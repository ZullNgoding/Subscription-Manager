import React, { useState } from 'react';
import axios from 'axios';
import { Client, SavingsRecord, Subscription } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface DashboardTabProps {
  client: Client;
  savingsRecords?: SavingsRecord[];
  totalSavings?: number;
  totalFees?: number;
  unusedSubscriptions?: Subscription[];
  formatCurrency?: (amount: number) => string;
  formatDate?: (date: string) => string;
  onClientUpdate?: () => void;
}

const DashboardTab: React.FC<DashboardTabProps> = ({
  client,
  savingsRecords = [],
  totalSavings,
  totalFees,
  unusedSubscriptions = client.subscriptions.filter(sub => !sub.is_in_use),
  formatCurrency = (amount: number) => `$${amount.toLocaleString()}`,
  formatDate = (date: string) => new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }),
  onClientUpdate,
}) => {
  const { user } = useAuth();
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null);
  const [formData, setFormData] = useState({
    tool_name: '',
    billing_cycle: 'Monthly' as 'Monthly' | 'Annual',
    cost: 0,
    renewal_date: '',
    is_in_use: true,
    cancellation_status: 'Active' as 'Active' | 'Pending Cancellation' | 'Cancelled',
  });
  const [loading, setLoading] = useState(false);

  const isFreeUser = user?.subscriptionStatus === 'free';
  const subscriptionLimit = isFreeUser ? 2 : 10;
  const canAddMoreSubscriptions = !isFreeUser || client.subscriptions.length < subscriptionLimit;

  const handleAddSubscription = () => {
    setFormData({
      tool_name: '',
      billing_cycle: 'Monthly',
      cost: 0,
      renewal_date: '',
      is_in_use: true,
      cancellation_status: 'Active',
    });
    setShowAddModal(true);
  };

  const handleEditSubscription = (subscription: Subscription) => {
    setEditingSubscription(subscription);
    setFormData({
      tool_name: subscription.tool_name,
      billing_cycle: subscription.billing_cycle,
      cost: subscription.cost,
      renewal_date: new Date(subscription.renewal_date).toISOString().split('T')[0],
      is_in_use: subscription.is_in_use,
      cancellation_status: subscription.cancellation_status,
    });
    setShowEditModal(true);
  };

  const handleDeleteSubscription = async (subId: string) => {
    if (!window.confirm('Are you sure you want to delete this subscription?')) return;

    setLoading(true);
    try {
      await axios.delete(`/api/subscriptions/${client.client_id}/${subId}`);
      onClientUpdate?.();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to delete subscription');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        ...formData,
        renewal_date: new Date(formData.renewal_date),
        last_used_date: formData.is_in_use ? new Date() : undefined,
      };

      if (editingSubscription) {
        await axios.put(`/api/subscriptions/${client.client_id}/${editingSubscription.sub_id}`, data);
      } else {
        await axios.post(`/api/subscriptions/${client.client_id}`, data);
      }

      setShowAddModal(false);
      setShowEditModal(false);
      setEditingSubscription(null);
      onClientUpdate?.();
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to save subscription');
    } finally {
      setLoading(false);
    }
  };

  const calculatedTotalSavings = totalSavings ?? savingsRecords.reduce((sum, record) => sum + record.saved_amount, 0);

  // Hitung totalFees
  const calculatedTotalFees = totalFees ?? savingsRecords.reduce((sum, record) => sum + record.our_fee_amount, 0);
  const finalUnusedSubscriptions = unusedSubscriptions ?? client.subscriptions.filter(sub => !sub.is_in_use);

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-foreground">Dashboard - {client.company_name}</h2>
        {canAddMoreSubscriptions ? (
          <button
            onClick={handleAddSubscription}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            Add Subscription
          </button>
        ) : (
          <div className="text-sm text-muted-foreground">
            {client.subscriptions.length}/{subscriptionLimit} subscriptions used
          </div>
        )}
      </div>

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
                <th className="px-4 py-2 text-left text-sm font-medium text-muted-foreground">Actions</th>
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
                    <td className="px-4 py-2">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEditSubscription(subscription)}
                          className="px-2 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteSubscription(subscription.sub_id)}
                          className="px-2 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
                          disabled={loading}
                        >
                          Delete
                        </button>
                      </div>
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

      {!canAddMoreSubscriptions && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
          <p className="font-medium">Free plan limit reached</p>
          <p>Upgrade to premium for up to 10 subscriptions per client and advanced features.</p>
          <button
            onClick={() => window.location.href = '/app?tab=premium'}
            className="mt-2 px-3 py-1 bg-primary text-primary-foreground rounded text-sm hover:bg-primary/90"
          >
            Upgrade Now
          </button>
        </div>
      )}

      {/* Add/Edit Subscription Modal */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card p-6 rounded-lg shadow-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4 text-card-foreground">
              {showAddModal ? 'Add New Subscription' : 'Edit Subscription'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-card-foreground mb-1">Tool Name</label>
                  <input
                    type="text"
                    value={formData.tool_name}
                    onChange={(e) => setFormData({ ...formData, tool_name: e.target.value })}
                    className="w-full p-2 border border-border rounded bg-background text-foreground"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-card-foreground mb-1">Billing Cycle</label>
                  <select
                    value={formData.billing_cycle}
                    onChange={(e) => setFormData({ ...formData, billing_cycle: e.target.value as 'Monthly' | 'Annual' })}
                    className="w-full p-2 border border-border rounded bg-background text-foreground"
                  >
                    <option value="Monthly">Monthly</option>
                    <option value="Annual">Annual</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-card-foreground mb-1">Cost ($)</label>
                  <input
                    type="number"
                    value={formData.cost}
                    onChange={(e) => setFormData({ ...formData, cost: Number(e.target.value) })}
                    className="w-full p-2 border border-border rounded bg-background text-foreground"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-card-foreground mb-1">Renewal Date</label>
                  <input
                    type="date"
                    value={formData.renewal_date}
                    onChange={(e) => setFormData({ ...formData, renewal_date: e.target.value })}
                    className="w-full p-2 border border-border rounded bg-background text-foreground"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-card-foreground mb-1">Status</label>
                  <select
                    value={formData.cancellation_status}
                    onChange={(e) => setFormData({ ...formData, cancellation_status: e.target.value as 'Active' | 'Pending Cancellation' | 'Cancelled' })}
                    className="w-full p-2 border border-border rounded bg-background text-foreground"
                  >
                    <option value="Active">Active</option>
                    <option value="Pending Cancellation">Pending Cancellation</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="is_in_use"
                    checked={formData.is_in_use}
                    onChange={(e) => setFormData({ ...formData, is_in_use: e.target.checked })}
                    className="mr-2"
                  />
                  <label htmlFor="is_in_use" className="text-sm text-card-foreground">Currently in use</label>
                </div>
              </div>
              <div className="flex justify-end space-x-2 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setShowEditModal(false);
                    setEditingSubscription(null);
                  }}
                  className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 disabled:opacity-50"
                >
                  {loading ? 'Saving...' : (showAddModal ? 'Add' : 'Update')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardTab;