const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10,      
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,  
    };
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }

    await mongoose.connect(mongoURI, options);

    console.log('MongoDB connected successfully');
    console.log(`Database host: ${mongoose.connection.host}`);
    console.log(`Database name: ${mongoose.connection.name}`);

  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    console.error('Connection details:', {
      uri: process.env.MONGODB_URI ? 'Set (URI hidden for security)' : 'Not set',
      error: error.name
    });
    
    process.exit(1);
  }
};

mongoose.connection.on('connected', () => {
  console.log('Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('Mongoose connection error:', err.message);
});

mongoose.connection.on('disconnected', () => {
  console.log('Mongoose disconnected from MongoDB');
});

process.on('SIGINT', async () => {
  try {
    await mongoose.connection.close();
    console.log('MongoDB connection closed through app termination');
    process.exit(0);
  } catch (err) {
    console.error('Error closing MongoDB connection:', err.message);
    process.exit(1);
  }
});

module.exports = connectDB;
