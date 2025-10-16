const express = require('express');
const Client = require('../models/Client');
const SavingsRecord = require('../models/SavingsRecord');
const { auth, checkFreemiumLimit, checkSubscriptionLimit } = require('../middleware/auth');
const router = express.Router();

router.get('/clients', auth, async (req, res) => {
  try {
    const clients = await Client.find({ userId: req.user._id });
    res.json(clients);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/savings', auth, async (req, res) => {
  try {
    const savings = await SavingsRecord.find({ userId: req.user._id });
    res.json(savings);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/client/:id', auth, async (req, res) => {
  try {
    const client = await Client.findOne({ userId: req.user._id, client_id: req.params.id });
    if (!client) return res.status(404).json({ error: 'Client not found' });
    res.json(client);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/clients', auth, checkFreemiumLimit, async (req, res) => {
  try {
    const clientData = { ...req.body, userId: req.user._id };
    const client = new Client(clientData);
    await client.save();
    res.status(201).json(client);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/seed', auth, async (req, res) => {
  try {
    await Client.deleteMany({ userId: req.user._id });
    await SavingsRecord.deleteMany({ userId: req.user._id });

    const sampleClients = [
      {
        userId: req.user._id,
        client_id: 'client-1',
        company_name: 'Tech Startup Inc.',
        contact_email: 'admin@techstartup.com',
        total_annual_saas_spend: 50000,
        subscriptions: [
          {
            userId: req.user._id,
            sub_id: 'sub-1',
            tool_name: 'Slack',
            billing_cycle: 'Monthly',
            cost: 1200,
            renewal_date: new Date('2023-12-15'),
            is_in_use: true,
            last_used_date: new Date('2023-11-20'),
            cancellation_status: 'Active'
          },
          {
            userId: req.user._id,
            sub_id: 'sub-2',
            tool_name: 'Asana',
            billing_cycle: 'Annually',
            cost: 4800,
            renewal_date: new Date('2024-06-10'),
            is_in_use: false,
            last_used_date: new Date('2023-09-15'),
            cancellation_status: 'Pending Cancellation'
          },
          {
            userId: req.user._id,
            sub_id: 'sub-3',
            tool_name: 'Zoom',
            billing_cycle: 'Monthly',
            cost: 1800,
            renewal_date: new Date('2023-11-30'),
            is_in_use: true,
            last_used_date: new Date('2023-11-25'),
            cancellation_status: 'Active'
          }
        ]
      },
      {
        userId: req.user._id,
        client_id: 'client-2',
        company_name: 'Digital Agency Co.',
        contact_email: 'finance@digitalagency.com',
        total_annual_saas_spend: 75000,
        subscriptions: [
          {
            userId: req.user._id,
            sub_id: 'sub-4',
            tool_name: 'Adobe Creative Cloud',
            billing_cycle: 'Annually',
            cost: 12000,
            renewal_date: new Date('2024-03-20'),
            is_in_use: true,
            last_used_date: new Date('2023-11-22'),
            cancellation_status: 'Active'
          },
          {
            userId: req.user._id,
            sub_id: 'sub-5',
            tool_name: 'HubSpot',
            billing_cycle: 'Monthly',
            cost: 3200,
            renewal_date: new Date('2023-12-05'),
            is_in_use: true,
            last_used_date: new Date('2023-11-18'),
            cancellation_status: 'Active'
          }
        ]
      }
    ];

    const sampleSavings = [
      {
        userId: req.user._id,
        record_id: 'savings-1',
        client_id: 'client-1',
        saved_amount: 4800,
        savings_date: new Date('2023-10-15'),
        savings_source: 'Cancellation of Unused Tool',
        our_fee_percentage: 15,
        our_fee_amount: 720
      },
      {
        userId: req.user._id,
        record_id: 'savings-2',
        client_id: 'client-2',
        saved_amount: 2400,
        savings_date: new Date('2023-09-20'),
        savings_source: 'Downgrade',
        our_fee_percentage: 15,
        our_fee_amount: 360
      }
    ];

    await Client.insertMany(sampleClients);
    await SavingsRecord.insertMany(sampleSavings);

    res.json({ message: 'Data seeded successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Subscription CRUD routes
router.get('/subscriptions/:clientId', auth, async (req, res) => {
  try {
    const client = await Client.findOne({ userId: req.user._id, client_id: req.params.clientId });
    if (!client) return res.status(404).json({ error: 'Client not found' });
    res.json(client.subscriptions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/subscriptions/:clientId', auth, checkSubscriptionLimit, async (req, res) => {
  try {
    const client = await Client.findOne({ userId: req.user._id, client_id: req.params.clientId });
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const newSubscription = {
      userId: req.user._id,
      sub_id: `sub-${Date.now()}`,
      ...req.body
    };

    client.subscriptions.push(newSubscription);
    await client.save();

    res.status(201).json(newSubscription);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/subscriptions/:clientId/:subId', auth, async (req, res) => {
  try {
    console.log('PUT request:', req.params.clientId, req.params.subId, req.body);
    const client = await Client.findOne({ userId: req.user._id, client_id: req.params.clientId });
    if (!client) return res.status(404).json({ error: 'Client not found' });

    console.log('Client found:', client.company_name);
    console.log('Subscriptions:', client.subscriptions.map(s => s.sub_id));

    const subscription = client.subscriptions.find(sub => sub.sub_id === req.params.subId);
    if (!subscription) {
      console.log('Subscription not found for sub_id:', req.params.subId);
      return res.status(404).json({ error: 'Subscription not found' });
    }

    console.log('Found subscription:', subscription);
    Object.assign(subscription, req.body);
    await client.save();

    res.json(subscription);
  } catch (error) {
    console.error('PUT error:', error);
    res.status(400).json({ error: error.message });
  }
});

router.delete('/subscriptions/:clientId/:subId', auth, async (req, res) => {
  try {
    console.log('DELETE request:', req.params.clientId, req.params.subId);
    const client = await Client.findOne({ userId: req.user._id, client_id: req.params.clientId });
    if (!client) return res.status(404).json({ error: 'Client not found' });

    console.log('Client found:', client.company_name);
    console.log('Subscriptions before:', client.subscriptions.map(s => s.sub_id));

    const initialLength = client.subscriptions.length;
    client.subscriptions = client.subscriptions.filter(sub => sub.sub_id !== req.params.subId);

    if (client.subscriptions.length === initialLength) {
      console.log('No subscription removed for sub_id:', req.params.subId);
      return res.status(404).json({ error: 'Subscription not found' });
    }

    await client.save();
    console.log('Subscriptions after:', client.subscriptions.map(s => s.sub_id));

    res.json({ message: 'Subscription deleted successfully' });
  } catch (error) {
    console.error('DELETE error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
