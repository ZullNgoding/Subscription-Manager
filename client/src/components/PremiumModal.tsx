import React, { useState } from 'react';
import axios from 'axios';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const PremiumModal: React.FC<PremiumModalProps> = ({ isOpen, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'paypal'>('stripe');
  const [subscriptionType, setSubscriptionType] = useState<'monthly' | 'annual'>('annual');

  if (!isOpen) return null;

  const handlePayment = async () => {
    setLoading(true);
    try {
      if (paymentMethod === 'stripe') {
        const response = await axios.post('/payment/create-stripe-session', { subscriptionType });
        window.location.href = response.data.url;
      } else {
        const response = await axios.post('/payment/create-paypal-payment', { subscriptionType });
        window.location.href = response.data.url;
      }
    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="card max-w-md w-full">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Upgrade to Premium</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            ✕
          </button>
        </div>

        <div className="text-center mb-6">
          <div className="text-4xl font-bold text-primary mb-2">
            {subscriptionType === 'monthly' ? '$60' : '$576'}
          </div>
          <p className="text-muted-foreground">
            {subscriptionType === 'monthly' ? 'Monthly subscription' : 'Annual subscription'} for premium access
          </p>
        </div>

        <div className="space-y-4 mb-6">
          <div>
            <h3 className="font-semibold mb-2">Subscription Type:</h3>
            <div className="flex space-x-4">
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="monthly"
                  name="subscription"
                  value="monthly"
                  checked={subscriptionType === 'monthly'}
                  onChange={() => setSubscriptionType('monthly')}
                  className="text-primary"
                />
                <label htmlFor="monthly" className="cursor-pointer">Monthly - $60</label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="annual"
                  name="subscription"
                  value="annual"
                  checked={subscriptionType === 'annual'}
                  onChange={() => setSubscriptionType('annual')}
                  className="text-primary"
                />
                <label htmlFor="annual" className="cursor-pointer">Annual - $576 (Save 20%)</label>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-2">Payment Method:</h3>
            <div className="flex items-center space-x-3">
              <input
                type="radio"
                id="stripe"
                name="payment"
                value="stripe"
                checked={paymentMethod === 'stripe'}
                onChange={() => setPaymentMethod('stripe')}
                className="text-primary"
              />
              <label htmlFor="stripe" className="flex items-center cursor-pointer">
                <span className="ml-2">💳 Credit Card (Stripe)</span>
              </label>
            </div>

            <div className="flex items-center space-x-3">
              <input
                type="radio"
                id="paypal"
                name="payment"
                value="paypal"
                checked={paymentMethod === 'paypal'}
                onChange={() => setPaymentMethod('paypal')}
                className="text-primary"
              />
              <label htmlFor="paypal" className="flex items-center cursor-pointer">
                <span className="ml-2">🅿️ PayPal</span>
              </label>
            </div>
          </div>
        </div>

        <div className="bg-muted p-4 rounded-lg mb-6">
          <h3 className="font-semibold mb-2">Premium Features:</h3>
          <ul className="text-sm space-y-1">
            <li>• Up to 2 clients (vs 1 for free)</li>
            <li>• Up to 10 subscription lists (vs 2 for free)</li>
            <li>• Advanced analytics</li>
            <li>• Cost optimization tools</li>
            <li>• Priority support</li>
            <li>• Export reports</li>
          </ul>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={onClose}
            className="btn flex-1 border border-border hover:bg-muted"
          >
            Cancel
          </button>
          <button
            onClick={handlePayment}
            disabled={loading}
            className="btn btn-primary flex-1"
          >
            {loading ? 'Processing...' : 'Upgrade Now'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PremiumModal;
