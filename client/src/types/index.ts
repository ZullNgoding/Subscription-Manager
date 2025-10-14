export interface User {
  id: string;
  email: string;
  subscriptionStatus: 'free' | 'premium';
}

export interface Subscription {
  userId?: string;
  sub_id: string;
  tool_name: string;
  billing_cycle: 'Monthly' | 'Annual';
  cost: number;
  renewal_date: string;
  is_in_use: boolean;
  last_used_date?: string;
  cancellation_status: 'Active' | 'Pending Cancellation' | 'Cancelled';
}

export interface Client {
  userId?: string;
  client_id: string;
  company_name: string;
  contact_email: string;
  total_annual_saas_spend: number;
  subscriptions: Subscription[];
}

export interface SavingsRecord {
  userId?: string;
  record_id: string;
  client_id: string;
  saved_amount: number;
  savings_date: string;
  savings_source: string;
  our_fee_percentage: number;
  our_fee_amount: number;
}
