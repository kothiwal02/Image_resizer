require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { connectDB } = require('./config/db');

// Initialize database connection
connectDB();

const app = express();

// Security middleware configurations
app.use(helmet({
  crossOriginResourcePolicy: false, // Ensure processed images can be loaded as cross-origin sources
}));

// CORS middleware configurations
app.use(cors({
  origin: '*', // We allow all connections or can restrict to our client origin
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['x-original-name', 'x-original-size', 'x-optimized-size', 'x-saved-space-percentage', 'x-width', 'x-height', 'x-format']
}));

// Express Parser
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Rate limiting middleware to prevent brute force and API abuse
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests from this IP, please try again after 15 minutes.' }
});
app.use('/api', apiLimiter);

// Mount Routing layers
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/images', require('./routes/imageRoutes'));

// Root endpoint for status check
app.get('/', (req, res) => {
  res.json({ success: true, message: 'Manage Images API is running in Production mode' });
});

// Custom error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);

  // Catch Multer payload limit exception
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File size limit exceeded. Maximum upload size allowed is 10MB.'
    });
  }

  return res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`Server running in development mode on port ${PORT}`);
});
