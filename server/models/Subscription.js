const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sub_id: { type: String, required: true },
  tool_name: { type: String, required: true },
  billing_cycle: { type: String, enum: ['Monthly', 'Annually'], required: true },
  cost: { type: Number, required: true },
  renewal_date: { type: Date, required: true },
  is_in_use: { type: Boolean, default: true },
  last_used_date: { type: Date },
  cancellation_status: { type: String, enum: ['Active', 'Pending Cancellation', 'Cancelled'], default: 'Active' }
}, { timestamps: true });

module.exports = subscriptionSchema;
