const mongoose = require('mongoose');

const savingsRecordSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  record_id: { type: String, required: true },
  client_id: { type: String, required: true },
  saved_amount: { type: Number, required: true },
  savings_date: { type: Date, required: true },
  savings_source: { type: String, required: true },
  our_fee_percentage: { type: Number, required: true },
  our_fee_amount: { type: Number, required: true }
}, { timestamps: true });

module.exports = mongoose.model('SavingsRecord', savingsRecordSchema);
