import { Schema } from 'mongoose';

export const UserSchema = new Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  subscriptionStatus: { type: String, enum: ['free', 'premium'], default: 'free' },
  stripeCustomerId: { type: String },
  paypalSubscriptionId: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

export const PaymentSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'USD' },
  paymentMethod: { type: String, enum: ['stripe', 'paypal'], required: true },
  transactionId: { type: String, required: true },
  status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

export const SubscriptionSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  sub_id: { type: String, required: true },
  tool_name: { type: String, required: true },
  billing_cycle: { type: String, enum: ['Monthly', 'Annually'], required: true },
  cost: { type: Number, required: true },
  renewal_date: { type: String, required: true },
  is_in_use: { type: Boolean, required: true },
  last_used_date: { type: String },
  cancellation_status: { type: String, enum: ['Active', 'Pending Cancellation', 'Cancelled'], required: true },
}, { timestamps: true });

export const ClientSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  client_id: { type: String, required: true },
  company_name: { type: String, required: true },
  contact_email: { type: String, required: true },
  total_annual_saas_spend: { type: Number, required: true },
  subscriptions: [{ type: SubscriptionSchema }],
}, { timestamps: true });

export const SavingsRecordSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  record_id: { type: String, required: true },
  client_id: { type: String, required: true },
  saved_amount: { type: Number, required: true },
  savings_date: { type: String, required: true },
  savings_source: { type: String, required: true },
  our_fee_percentage: { type: Number, required: true },
  our_fee_amount: { type: Number, required: true },
}, { timestamps: true });
