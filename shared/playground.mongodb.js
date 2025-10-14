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
use('mongodbVSCodePlaygroundDB');

// Insert beberapa dokumen ke dalam koleksi 'subscriptions'.
db.getCollection('subscriptions').insertMany([
    { userId: 'user1', plan: 'basic', amount: 10, startDate: new Date('2014-03-01T08:00:00Z'), status: 'active' },
    { userId: 'user2', plan: 'premium', amount: 20, startDate: new Date('2014-03-01T09:00:00Z'), status: 'active' },
    { userId: 'user3', plan: 'basic', amount: 10, startDate: new Date('2014-03-15T09:00:00Z'), status: 'active' },
    { userId: 'user4', plan: 'basic', amount: 10, startDate: new Date('2014-04-04T11:21:39.736Z'), status: 'active' },
    { userId: 'user5', plan: 'premium', amount: 20, startDate: new Date('2014-04-04T21:23:13.331Z'), status: 'active' },
    { userId: 'user6', plan: 'basic', amount: 10, startDate: new Date('2015-06-04T05:08:13Z'), status: 'active' },
    { userId: 'user7', plan: 'basic', amount: 10, startDate: new Date('2015-09-10T08:43:00Z'), status: 'active' },
    { userId: 'user8', plan: 'premium', amount: 20, startDate: new Date('2016-02-06T20:20:13Z'), status: 'active' },
  ]);
  
  // Jalankan query untuk menghitung langganan yang dimulai pada 4 April 2014.
  const subsOnApril4th = db.getCollection('subscriptions').find({
    startDate: { $gte: new Date('2014-04-04'), $lt: new Date('2014-04-05') }
  }).count();
  
  // Cetak pesan ke output window.
  console.log(`${subsOnApril4th} langganan dimulai pada 4 April 2014.`);
  
  // Jalankan aggregation untuk menghitung total pendapatan per plan di tahun 2014.
  // Ini akan mengelompokkan berdasarkan 'plan' dan menjumlahkan 'amount'.
  db.getCollection('subscriptions').aggregate([
    // Filter langganan yang dimulai di tahun 2014.
    { $match: { startDate: { $gte: new Date('2014-01-01'), $lt: new Date('2015-01-01') } } },
    // Kelompokkan total pendapatan per plan.
    { $group: { _id: '$plan', totalAmount: { $sum: '$amount' } } }
  ]);