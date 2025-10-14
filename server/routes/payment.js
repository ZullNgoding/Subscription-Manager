const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'your-stripe-secret-key');
const paypal = require('paypal-rest-sdk');
const User = require('../models/User');
const Payment = require('../models/Payment');
const { auth } = require('../middleware/auth');
const router = express.Router();

paypal.configure({
  mode: process.env.PAYPAL_MODE || 'sandbox',
  client_id: process.env.PAYPAL_CLIENT_ID || 'your-paypal-client-id',
  client_secret: process.env.PAYPAL_CLIENT_SECRET || 'your-paypal-client-secret'
});

router.post('/create-stripe-session', auth, async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'Premium Subscription',
            description: 'Unlimited clients and advanced features'
          },
          unit_amount: 10000,
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/cancel`,
      metadata: {
        userId: req.user._id.toString()
      }
    });

    res.json({ url: session.url });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/stripe-webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET || 'your-webhook-secret');
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const userId = session.metadata.userId;

    await User.findByIdAndUpdate(userId, { subscriptionStatus: 'premium' });

    const payment = new Payment({
      userId,
      amount: 100,
      currency: 'USD',
      paymentMethod: 'stripe',
      transactionId: session.id,
      status: 'completed'
    });
    await payment.save();
  }

  res.json({ received: true });
});

router.post('/create-paypal-payment', auth, async (req, res) => {
  const create_payment_json = {
    intent: 'sale',
    payer: {
      payment_method: 'paypal'
    },
    redirect_urls: {
      return_url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/success`,
      cancel_url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/cancel`
    },
    transactions: [{
      item_list: {
        items: [{
          name: 'Premium Subscription',
          sku: 'premium-sub',
          price: '100.00',
          currency: 'USD',
          quantity: 1
        }]
      },
      amount: {
        currency: 'USD',
        total: '100.00'
      },
      description: 'Premium subscription for unlimited clients'
    }]
  };

  paypal.payment.create(create_payment_json, async (error, payment) => {
    if (error) {
      res.status(500).json({ error: error.message });
    } else {
      const approvalUrl = payment.links.find(link => link.rel === 'approval_url').href;
      res.json({ url: approvalUrl });
    }
  });
});

router.get('/paypal-success', auth, async (req, res) => {
  const { paymentId, PayerID } = req.query;

  const execute_payment_json = {
    payer_id: PayerID,
    transactions: [{
      amount: {
        currency: 'USD',
        total: '100.00'
      }
    }]
  };

  paypal.payment.execute(paymentId, execute_payment_json, async (error, payment) => {
    if (error) {
      res.status(500).json({ error: error.message });
    } else {
      await User.findByIdAndUpdate(req.user._id, { subscriptionStatus: 'premium' });

      const newPayment = new Payment({
        userId: req.user._id,
        amount: 100,
        currency: 'USD',
        paymentMethod: 'paypal',
        transactionId: paymentId,
        status: 'completed'
      });
      await newPayment.save();

      res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/success`);
    }
  });
});

module.exports = router;
