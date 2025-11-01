const express = require('express');
const { Op } = require('sequelize');
const Event = require('../models/Event');
const Attendee = require('../models/Attendee');
const { authenticateAdmin } = require('../middleware/auth');
const { sendNotificationToMultiple } = require('../config/firebase');
const upload = require('../middleware/upload');

const router = express.Router();

// Get all events (public)
router.get('/', async (req, res) => {
  try {
    const { status, type, upcoming } = req.query;
    const where = {};

    if (status) {
      where.status = status;
    }

    if (type) {
      where.type = type;
    }

    if (upcoming === 'true') {
      where.date = { [Op.gte]: new Date().toISOString().split('T')[0] };
    }

    const events = await Event.findAll({
      where,
      order: [['date', 'ASC'], ['time', 'ASC']],
      include: [{
        model: Attendee,
        as: 'attendees',
        attributes: ['id']
      }]
    });

    const eventsWithCount = events.map(event => ({
      ...event.toJSON(),
      currentAttendees: event.attendees ? event.attendees.length : 0
    }));

    res.json(eventsWithCount);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ message: 'Error fetching events' });
  }
});

// Get single event
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id, {
      include: [{
        model: Attendee,
        as: 'attendees',
        where: { approvalStatus: 'approved' },
        required: false
      }]
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({
      ...event.toJSON(),
      currentAttendees: event.attendees ? event.attendees.length : 0
    });
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ message: 'Error fetching event' });
  }
});

// Create event (admin only)
router.post('/', authenticateAdmin, upload.single('image'), async (req, res) => {
  try {
    const {
      name,
      description,
      type,
      date,
      time,
      venue,
      registrationFee,
      maxAttendees
    } = req.body;

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const event = await Event.create({
      name,
      description,
      type,
      date,
      time,
      venue: type === 'offline' ? venue : null,
      registrationFee: registrationFee || 0,
      maxAttendees: maxAttendees || 100,
      imageUrl
    });

    // Send notification to all registered users about new event
    try {
      const allAttendees = await Attendee.findAll({
        where: { fcmToken: { [Op.ne]: null } },
        attributes: ['fcmToken'],
        group: ['fcmToken']
      });

      const tokens = allAttendees.map(a => a.fcmToken).filter(Boolean);
      if (tokens.length > 0) {
        await sendNotificationToMultiple(
          tokens,
          'New Event Available!',
          `${name} is now open for registration`,
          { eventId: event.id.toString(), type: 'new_event' }
        );
      }
    } catch (notifError) {
      console.error('Notification error:', notifError);
    }

    res.status(201).json(event);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ message: 'Error creating event', error: error.message });
  }
});

// Update event (admin only)
router.put('/:id', authenticateAdmin, upload.single('image'), async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const {
      name,
      description,
      type,
      date,
      time,
      venue,
      registrationFee,
      maxAttendees,
      status
    } = req.body;

    const updateData = {
      name: name || event.name,
      description: description || event.description,
      type: type || event.type,
      date: date || event.date,
      time: time || event.time,
      venue: type === 'offline' ? (venue || event.venue) : null,
      registrationFee: registrationFee !== undefined ? registrationFee : event.registrationFee,
      maxAttendees: maxAttendees || event.maxAttendees,
      status: status || event.status
    };

    if (req.file) {
      updateData.imageUrl = `/uploads/${req.file.filename}`;
    }

    await event.update(updateData);

    res.json(event);
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ message: 'Error updating event' });
  }
});

// Delete event (admin only)
router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    await event.destroy();
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ message: 'Error deleting event' });
  }
});

module.exports = router;

