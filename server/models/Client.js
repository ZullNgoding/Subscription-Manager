const mongoose = require('mongoose');
const subscriptionSchema = require('./Subscription');

const clientSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  client_id: { type: String, required: true },
  company_name: { type: String, required: true },
  contact_email: { type: String, required: true },
  total_annual_saas_spend: { type: Number, required: true },
  subscriptions: [subscriptionSchema]
}, { timestamps: true });

module.exports = mongoose.model('Client', clientSchema);
