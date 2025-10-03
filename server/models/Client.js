const mongoose = require('mongoose');
const subscriptionSchema = require('./Subscription');

const clientSchema = new mongoose.Schema({
  client_id: { type: String, required: true, unique: true },
  company_name: { type: String, required: true },
  contact_email: { type: String, required: true },
  total_annual_saas_spend: { type: Number, required: true },
  subscriptions: [subscriptionSchema]
});

module.exports = mongoose.model('Client', clientSchema);