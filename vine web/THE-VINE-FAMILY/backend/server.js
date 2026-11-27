const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
require('dotenv').config();

const { initializeDatabase } = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Route imports
const authRoutes = require('./routes/auth');
const memberRoutes = require('./routes/members');
const galleryRoutes = require('./routes/gallery');
const testimonyRoutes = require('./routes/testimonies');
const contactRoutes = require('./routes/contact');
const prayerRoutes = require('./routes/prayer');
const eventRoutes = require('./routes/events');
const generalRoutes = require('./routes/general');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: ['http://localhost', 'http://localhost/THE-VINE-FAMILY', 'http://localhost:5000', 'http://127.0.0.1'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Static files - uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/testimonies', testimonyRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/prayer', prayerRoutes);
app.use('/api/events', eventRoutes);
app.use('/api', generalRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'The Vine Family API is running 🌿', timestamp: new Date().toISOString() });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    name: 'The Vine Family 🌿 API',
    version: '1.0.0',
    description: 'Christian Union Fellowship Management System',
    developer: 'Silvester Ochieng Opondo',
    endpoints: {
      auth: '/api/auth',
      members: '/api/members',
      gallery: '/api/gallery',
      testimonies: '/api/testimonies',
      contact: '/api/contact',
      prayer: '/api/prayer',
      events: '/api/events',
      general: '/api'
    }
  });
});

// Error handling
app.use(errorHandler);

// Initialize database and start server
const start = async () => {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log('========================================');
      console.log('  🌿 THE VINE FAMILY API');
      console.log('  🚀 Server running on port ' + PORT);
      console.log('  📍 http://localhost:' + PORT);
      console.log('  🔗 http://localhost:' + PORT + '/api');
      console.log('========================================');
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

start();
