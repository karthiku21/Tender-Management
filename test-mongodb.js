const mongoose = require('mongoose');
require('dotenv').config();

// Test MongoDB connection
async function testConnection() {
  try {
    console.log('🔄 Testing MongoDB Atlas connection...');
    console.log('Connection string:', process.env.MONGODB_URI?.replace(/\/\/.*@/, '//*****@') || 'Not found in .env');
    
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ MongoDB Atlas connected successfully!');
    console.log('📊 Connection details:');
    console.log('  - Database:', mongoose.connection.db.databaseName);
    console.log('  - Host:', mongoose.connection.host);
    console.log('  - Port:', mongoose.connection.port);
    
    // Test creating a collection
    const testCollection = mongoose.connection.db.collection('connection_test');
    await testCollection.insertOne({ test: true, timestamp: new Date() });
    console.log('✅ Test document inserted successfully!');
    
    await testCollection.deleteMany({ test: true });
    console.log('✅ Test document cleaned up!');
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:');
    console.error('Error:', error.message);
    
    if (error.message.includes('authentication')) {
      console.log('💡 Check your username and password in the connection string');
    } else if (error.message.includes('network')) {
      console.log('💡 Check your network access settings in MongoDB Atlas');
    } else if (error.message.includes('ENOTFOUND')) {
      console.log('💡 Check your cluster URL in the connection string');
    }
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Connection closed');
    process.exit();
  }
}

// Run the test
testConnection();
