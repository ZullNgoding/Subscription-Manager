/* global use, db */
// MongoDB Playground
// To disable this template go to Settings | MongoDB | Use Default Template For Playground.
// Make sure you are connected to enable completions and to be able to run a playground.
// Use Ctrl+Space inside a snippet or a string literal to trigger completions.
// The result of the last command run in a playground is shown on the results panel.
// By default the first 20 documents will be returned with a cursor.
// Use 'console.log()' to print to the debug output.
// For more documentation on playgrounds please refer to
// https://www.mongodb.com/docs/mongodb-vscode/playgrounds/

// Select the database to use.
use('subscription-manager');

// Sample data for Subscription Manager project

// Clear existing data (optional - uncomment if you want to start fresh)
// db.getCollection('users').drop();
// db.getCollection('clients').drop();
// db.getCollection('payments').drop();
// db.getCollection('savingsrecords').drop();

// Insert sample users (using upsert to avoid duplicates)
const user1Result = db.getCollection('users').updateOne(
  { email: 'user1@example.com' },
  {
    $set: {
      email: 'user1@example.com',
      password: '$2b$10$SrXgNO.6rfiRz9lw.pxZFub3eRjDCHL.wn8kAbNKRWPEn0lBXIUpy', // bcrypt hash for 'password123'
      subscriptionStatus: 'free',
      stripeCustomerId: 'cus_sample1',
      paypalSubscriptionId: null,
      createdAt: new Date('2023-01-15T10:00:00Z'),
      updatedAt: new Date('2023-01-15T10:00:00Z')
    }
  },
  { upsert: true }
);

const user2Result = db.getCollection('users').updateOne(
  { email: 'user2@example.com' },
  {
    $set: {
      email: 'user2@example.com',
      password: '$2b$10$SrXgNO.6rfiRz9lw.pxZFub3eRjDCHL.wn8kAbNKRWPEn0lBXIUpy', // bcrypt hash for 'password123'
      subscriptionStatus: 'premium',
      stripeCustomerId: 'cus_sample2',
      paypalSubscriptionId: 'P-123456789',
      createdAt: new Date('2023-02-20T14:30:00Z'),
      updatedAt: new Date('2023-06-01T09:15:00Z')
    }
  },
  { upsert: true }
);

// Get the actual user ObjectIds
const user1Doc = db.getCollection('users').findOne({ email: 'user1@example.com' });
const user2Doc = db.getCollection('users').findOne({ email: 'user2@example.com' });

const user1Id = user1Doc ? user1Doc._id : ObjectId();
const user2Id = user2Doc ? user2Doc._id : ObjectId();

// Insert sample clients (using upsert to avoid duplicates)
db.getCollection('clients').updateOne(
  { client_id: 'CLI001' },
  {
    $set: {
      userId: user1Id, // Link to user1
      client_id: 'CLI001',
      company_name: 'TechCorp Inc.',
      contact_email: 'contact@techcorp.com',
      total_annual_saas_spend: 50000,
      subscriptions: [
        {
          userId: user1Id,
          sub_id: 'SUB001',
          tool_name: 'Slack',
          billing_cycle: 'Monthly',
          cost: 15.99,
          renewal_date: new Date('2024-02-15T00:00:00Z'),
          is_in_use: true,
          last_used_date: new Date('2024-01-20T10:30:00Z'),
          cancellation_status: 'Active'
        },
        {
          userId: user1Id,
          sub_id: 'SUB002',
          tool_name: 'Zoom',
          billing_cycle: 'Annually',
          cost: 149.99,
          renewal_date: new Date('2024-03-10T00:00:00Z'),
          is_in_use: true,
          last_used_date: new Date('2024-01-18T15:45:00Z'),
          cancellation_status: 'Active'
        }
      ],
      createdAt: new Date('2023-01-20T11:00:00Z'),
      updatedAt: new Date('2024-01-15T08:00:00Z')
    }
  },
  { upsert: true }
);

db.getCollection('clients').updateOne(
  { client_id: 'CLI002' },
  {
    $set: {
      userId: user2Id, // Link to user2
      client_id: 'CLI002',
      company_name: 'DesignStudio LLC',
      contact_email: 'hello@designstudio.com',
      total_annual_saas_spend: 25000,
      subscriptions: [
        {
          userId: user2Id,
          sub_id: 'SUB003',
          tool_name: 'Figma',
          billing_cycle: 'Monthly',
          cost: 144.00,
          renewal_date: new Date('2024-02-28T00:00:00Z'),
          is_in_use: true,
          last_used_date: new Date('2024-01-22T12:00:00Z'),
          cancellation_status: 'Active'
        }
      ],
      createdAt: new Date('2023-03-10T09:30:00Z'),
      updatedAt: new Date('2024-01-10T14:20:00Z')
    }
  },
  { upsert: true }
);

// Insert sample payments (using upsert to avoid duplicates)
db.getCollection('payments').updateOne(
  { transactionId: 'txn_1234567890' },
  {
    $set: {
      userId: user1Id, // Link to user1
      amount: 15.99,
      currency: 'USD',
      paymentMethod: 'stripe',
      transactionId: 'txn_1234567890',
      status: 'completed',
      createdAt: new Date('2024-01-15T10:00:00Z')
    }
  },
  { upsert: true }
);

db.getCollection('payments').updateOne(
  { transactionId: 'PAY-1234567890123456789' },
  {
    $set: {
      userId: user2Id, // Link to user2
      amount: 149.99,
      currency: 'USD',
      paymentMethod: 'paypal',
      transactionId: 'PAY-1234567890123456789',
      status: 'completed',
      createdAt: new Date('2024-01-10T14:30:00Z')
    }
  },
  { upsert: true }
);

// Insert sample savings records (using upsert to avoid duplicates)
db.getCollection('savingsrecords').updateOne(
  { record_id: 'SAV001' },
  {
    $set: {
      userId: user1Id, // Link to user1
      record_id: 'SAV001',
      client_id: 'CLI001',
      saved_amount: 500.00,
      savings_date: new Date('2024-01-15T00:00:00Z'),
      savings_source: 'Subscription Optimization',
      our_fee_percentage: 10.0,
      our_fee_amount: 50.00
    }
  },
  { upsert: true }
);

db.getCollection('savingsrecords').updateOne(
  { record_id: 'SAV002' },
  {
    $set: {
      userId: user2Id, // Link to user2
      record_id: 'SAV002',
      client_id: 'CLI002',
      saved_amount: 300.00,
      savings_date: new Date('2024-01-20T00:00:00Z'),
      savings_source: 'Unused License Cancellation',
      our_fee_percentage: 15.0,
      our_fee_amount: 45.00
    }
  },
  { upsert: true }
);



console.log('Sample data inserted successfully for Subscription Manager project.');
console.log('Collections created: users, clients, payments, savingsrecords');
