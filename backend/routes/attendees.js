const express = require('express');
const { Op } = require('sequelize');
const Attendee = require('../models/Attendee');
const Event = require('../models/Event');
const { authenticateAdmin } = require('../middleware/auth');
const { sendNotification } = require('../config/firebase');

const router = express.Router();

// Create attendee registration (public)
router.post('/', async (req, res) => {
  try {
    const { eventId, name, email, phone, mode, fcmToken } = req.body;

    const event = await Event.findByPk(eventId);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if event is full
    const attendeeCount = await Attendee.count({
      where: {
        eventId,
        approvalStatus: 'approved'
      }
    });

    if (attendeeCount >= event.maxAttendees) {
      return res.status(400).json({ message: 'Event is full' });
    }

    // Check if user already registered
    const existingAttendee = await Attendee.findOne({
      where: {
        eventId,
        email
      }
    });

    if (existingAttendee) {
      return res.status(400).json({ message: 'You have already registered for this event' });
    }

    const attendee = await Attendee.create({
      eventId,
      name,
      email,
      phone,
      mode,
      fcmToken: fcmToken || null,
      paymentStatus: event.registrationFee > 0 ? 'pending' : 'paid',
      approvalStatus: 'pending'
    });

    // Send confirmation notification
    if (fcmToken) {
      await sendNotification(
        fcmToken,
        'Registration Received',
        `Your registration for ${event.name} has been received. Waiting for approval.`,
        { eventId: event.id.toString(), type: 'registration' }
      );
    }

    res.status(201).json(attendee);
  } catch (error) {
    console.error('Error creating attendee:', error);
    res.status(500).json({ message: 'Error creating registration' });
  }
});

// Get all attendees (admin only)
router.get('/', authenticateAdmin, async (req, res) => {
  try {
    const { eventId, approvalStatus, paymentStatus } = req.query;
    const where = {};

    if (eventId) {
      where.eventId = eventId;
    }

    if (approvalStatus) {
      where.approvalStatus = approvalStatus;
    }

    if (paymentStatus) {
      where.paymentStatus = paymentStatus;
    }

    const attendees = await Attendee.findAll({
      where,
      include: [{
        model: Event,
        as: 'event',
        attributes: ['id', 'name', 'date', 'time']
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json(attendees);
  } catch (error) {
    console.error('Error fetching attendees:', error);
    res.status(500).json({ message: 'Error fetching attendees' });
  }
});

// Get single attendee
router.get('/:id', authenticateAdmin, async (req, res) => {
  try {
    const attendee = await Attendee.findByPk(req.params.id, {
      include: [{
        model: Event,
        as: 'event'
      }]
    });

    if (!attendee) {
      return res.status(404).json({ message: 'Attendee not found' });
    }

    res.json(attendee);
  } catch (error) {
    console.error('Error fetching attendee:', error);
    res.status(500).json({ message: 'Error fetching attendee' });
  }
});

// Update attendee (approve/reject) - admin only
router.put('/:id', authenticateAdmin, async (req, res) => {
  try {
    const { approvalStatus, paymentStatus } = req.body;

    const attendee = await Attendee.findByPk(req.params.id, {
      include: [{
        model: Event,
        as: 'event'
      }]
    });

    if (!attendee) {
      return res.status(404).json({ message: 'Attendee not found' });
    }

    const updateData = {};
    if (approvalStatus) updateData.approvalStatus = approvalStatus;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;

    await attendee.update(updateData);

    // Send notification
    if (attendee.fcmToken && approvalStatus) {
      const title = approvalStatus === 'approved' ? 'Registration Approved!' : 'Registration Rejected';
      const body = approvalStatus === 'approved' 
        ? `Your registration for ${attendee.event.name} has been approved.`
        : `Your registration for ${attendee.event.name} has been rejected.`;

      await sendNotification(
        attendee.fcmToken,
        title,
        body,
        { eventId: attendee.eventId.toString(), type: 'approval' }
      );
    }

    res.json(attendee);
  } catch (error) {
    console.error('Error updating attendee:', error);
    res.status(500).json({ message: 'Error updating attendee' });
  }
});

// Delete attendee - admin only
router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    const attendee = await Attendee.findByPk(req.params.id);

    if (!attendee) {
      return res.status(404).json({ message: 'Attendee not found' });
    }

    await attendee.destroy();
    res.json({ message: 'Attendee deleted successfully' });
  } catch (error) {
    console.error('Error deleting attendee:', error);
    res.status(500).json({ message: 'Error deleting attendee' });
  }
});

module.exports = router;

