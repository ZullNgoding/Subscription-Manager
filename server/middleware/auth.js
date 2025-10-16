const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({ error: 'Invalid token.' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token.' });
  }
};

const checkFreemiumLimit = async (req, res, next) => {
  try {
    if (req.user.subscriptionStatus === 'premium') {
      return next();
    }

    const Client = require('../models/Client');
    const clientCount = await Client.countDocuments({ userId: req.user._id });

    if (clientCount >= 2) {
      return res.status(403).json({
        error: 'Free plan limit reached. Upgrade to premium for unlimited clients.',
        upgradeRequired: true
      });
    }

    next();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const checkSubscriptionLimit = async (req, res, next) => {
  try {
    const Client = require('../models/Client');
    const clients = await Client.find({ userId: req.user._id });
    const totalSubscriptions = clients.reduce((sum, client) => sum + client.subscriptions.length, 0);

    const limit = req.user.subscriptionStatus === 'premium' ? 10 : 2;

    if (totalSubscriptions >= limit) {
      return res.status(403).json({
        error: `Subscription limit reached (${limit}). Upgrade to premium for more.`,
        upgradeRequired: req.user.subscriptionStatus !== 'premium'
      });
    }

    next();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = { auth, checkFreemiumLimit, checkSubscriptionLimit };
