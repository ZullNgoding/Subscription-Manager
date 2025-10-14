const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

console.log('Environment loaded:', {
  MONGODB_URI: process.env.MONGODB_URI ? 'Set (hidden for security)' : '❌ UNDEFINED - Fix .env!',
  PORT: PORT,
  NODE_ENV: process.env.NODE_ENV || 'Not set'
});

app.use(cors());
app.use(express.json());

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI is missing from .env! Add it and restart.');
    process.exit(1);
  }

  try {
    console.log('🔄 Connecting to MongoDB Atlas...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected successfully!');
  } catch (error) {
    console.error('❌ MongoDB connection failed:');
    console.error('- Error:', error.message);
    console.error('- Check: .env URI, Atlas IP whitelist, user credentials, and cluster status.');
    console.error('- Full error:', error);
    process.exit(1);
  }
};

connectDB();

const apiRoutes = require('./routes/api');
const authRoutes = require('./routes/auth');
const paymentRoutes = require('./routes/payment');

app.use('/api', apiRoutes);
app.use('/auth', authRoutes);
app.use('/payment', paymentRoutes);

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    db: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    env: process.env.NODE_ENV
  });
});

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../client/build/index.html')));
}

app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});

process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down...');
  await mongoose.connection.close();
  server.close(() => process.exit(0));
});
