const mongoose = require('mongoose');

let isDbConnected = false;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/manage-images');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    isDbConnected = true;
  } catch (error) {
    console.error(`Database Connection Warning: ${error.message}`);
    console.log('Server running without MongoDB integration. Guest Mode remains operational. Authentication & History logging are deactivated.');
    isDbConnected = false;
  }
};

const getDbStatus = () => isDbConnected;

module.exports = { connectDB, getDbStatus };
