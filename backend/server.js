const express = require('express');
const cors = require('cors');
const path = require('path');
const sequelize = require('./config/database');
const Admin = require('./models/Admin');
const Event = require('./models/Event');
const Attendee = require('./models/Attendee');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/admin', require('./routes/admin'));
app.use('/api/events', require('./routes/events'));
app.use('/api/attendees', require('./routes/attendees'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/payment', require('./routes/payment'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Database relationships
Event.hasMany(Attendee, { foreignKey: 'eventId', as: 'attendees' });
Attendee.belongsTo(Event, { foreignKey: 'eventId', as: 'event' });

// Initialize database and create default admin
const initializeDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    await sequelize.sync({ alter: true });
    console.log('✅ Database synced successfully.');

    // Create default admin if not exists
    const adminCount = await Admin.count();
    if (adminCount === 0) {
      await Admin.create({
        username: 'admin',
        email: 'admin@eventmanager.com',
        password: 'admin123'
      });
      console.log('✅ Default admin created (username: admin, password: admin123)');
    }
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
  }
};

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  await initializeDatabase();
});

