import React, { useState } from 'react';
import axios from 'axios';
import { Client, Subscription } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface SubscriptionTabProps {
  client: Client;
  onClientUpdate?: () => void;
}

const SubscriptionTab: React.FC<SubscriptionTabProps> = ({ client, onClientUpdate }) => {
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
                        ? 'bg-green-400 text-black'
                        : 'bg-red-400 text-white'
                    }`}>
                      {subscription.is_in_use ? 'In Use' : 'Not Used'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex space-x-2">
                      <button
                        className="px-2 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                        onClick={() => handleEditSubscription(subscription)}
                      >
                        Edit
                      </button>
                      <button
                        className="px-2 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                        onClick={() => handleDeleteSubscription(subscription.sub_id)}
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
      
      <div className="mt-4 flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          Total subscriptions: {client.subscriptions.length}
          {isFreeUser && ` / ${subscriptionLimit} (Free plan)`}
        </p>
        {canAddMoreSubscriptions ? (
          <button
            onClick={handleAddSubscription}
            className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
          >
            Add New Subscription
          </button>
        ) : (
          <div className="text-sm text-muted-foreground">
            {client.subscriptions.length}/{subscriptionLimit} subscriptions used
          </div>
        )}
      </div>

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

export default SubscriptionTab;
