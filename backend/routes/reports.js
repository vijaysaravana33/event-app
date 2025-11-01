const express = require('express');
const PDFDocument = require('pdfkit');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const { Op } = require('sequelize');
const Event = require('../models/Event');
const Attendee = require('../models/Attendee');
const { authenticateAdmin } = require('../middleware/auth');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Generate PDF report
router.get('/pdf', authenticateAdmin, async (req, res) => {
  try {
    const { eventId, startDate, endDate } = req.query;

    const where = {};
    if (eventId) where.eventId = eventId;
    if (startDate && endDate) {
      where.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const attendees = await Attendee.findAll({
      where,
      include: [{
        model: Event,
        as: 'event'
      }],
      order: [['createdAt', 'DESC']]
    });

    const events = await Event.findAll({
      include: [{
        model: Attendee,
        as: 'attendees',
        where: where.eventId ? { eventId: where.eventId } : {},
        required: false
      }]
    });

    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=event-report.pdf');

    doc.pipe(res);

    doc.fontSize(20).text('Event Management Report', { align: 'center' });
    doc.moveDown();

    // Events Summary
    doc.fontSize(16).text('Events Summary', { underline: true });
    doc.moveDown(0.5);
    
    events.forEach((event, index) => {
      doc.fontSize(12).text(`${index + 1}. ${event.name}`, { continued: true });
      doc.text(` - Date: ${event.date} ${event.time}`, { indent: 20 });
      doc.text(`   Type: ${event.type} | Fee: ₹${event.registrationFee}`, { indent: 20 });
      doc.text(`   Attendees: ${event.attendees ? event.attendees.length : 0}/${event.maxAttendees}`, { indent: 20 });
      doc.moveDown(0.5);
    });

    doc.addPage();

    // Attendees Details
    doc.fontSize(16).text('Attendees Details', { underline: true });
    doc.moveDown(0.5);

    attendees.forEach((attendee, index) => {
      if (index > 0 && index % 20 === 0) {
        doc.addPage();
      }

      doc.fontSize(10).text(`${index + 1}. ${attendee.name}`, { continued: true });
      doc.text(` - Event: ${attendee.event.name}`, { indent: 20 });
      doc.text(`   Email: ${attendee.email} | Phone: ${attendee.phone}`, { indent: 20 });
      doc.text(`   Status: ${attendee.approvalStatus} | Payment: ${attendee.paymentStatus}`, { indent: 20 });
      doc.moveDown(0.3);
    });

    doc.end();
  } catch (error) {
    console.error('Error generating PDF:', error);
    res.status(500).json({ message: 'Error generating PDF report' });
  }
});

// Generate CSV report
router.get('/csv', authenticateAdmin, async (req, res) => {
  try {
    const { eventId, startDate, endDate } = req.query;

    const where = {};
    if (eventId) where.eventId = eventId;
    if (startDate && endDate) {
      where.createdAt = {
        [Op.between]: [new Date(startDate), new Date(endDate)]
      };
    }

    const attendees = await Attendee.findAll({
      where,
      include: [{
        model: Event,
        as: 'event'
      }],
      order: [['createdAt', 'DESC']]
    });

    const csvWriter = createCsvWriter({
      path: path.join(__dirname, '../temp-report.csv'),
      header: [
        { id: 'id', title: 'ID' },
        { id: 'name', title: 'Name' },
        { id: 'email', title: 'Email' },
        { id: 'phone', title: 'Phone' },
        { id: 'eventName', title: 'Event Name' },
        { id: 'eventDate', title: 'Event Date' },
        { id: 'mode', title: 'Mode' },
        { id: 'approvalStatus', title: 'Approval Status' },
        { id: 'paymentStatus', title: 'Payment Status' },
        { id: 'registrationDate', title: 'Registration Date' }
      ]
    });

    const records = attendees.map(attendee => ({
      id: attendee.id,
      name: attendee.name,
      email: attendee.email,
      phone: attendee.phone,
      eventName: attendee.event.name,
      eventDate: attendee.event.date,
      mode: attendee.mode,
      approvalStatus: attendee.approvalStatus,
      paymentStatus: attendee.paymentStatus,
      registrationDate: attendee.createdAt.toISOString().split('T')[0]
    }));

    await csvWriter.writeRecords(records);

    res.download(
      path.join(__dirname, '../temp-report.csv'),
      'event-report.csv',
      (err) => {
        if (err) {
          console.error('Error downloading CSV:', err);
        }
        // Clean up temp file
        setTimeout(() => {
          if (fs.existsSync(path.join(__dirname, '../temp-report.csv'))) {
            fs.unlinkSync(path.join(__dirname, '../temp-report.csv'));
          }
        }, 1000);
      }
    );
  } catch (error) {
    console.error('Error generating CSV:', error);
    res.status(500).json({ message: 'Error generating CSV report' });
  }
});

// Get dashboard statistics
router.get('/stats', authenticateAdmin, async (req, res) => {
  try {
    const totalEvents = await Event.count();
    const totalAttendees = await Attendee.count();
    const approvedAttendees = await Attendee.count({ where: { approvalStatus: 'approved' } });
    const pendingAttendees = await Attendee.count({ where: { approvalStatus: 'pending' } });

    const paidAttendees = await Attendee.findAll({
      where: { paymentStatus: 'paid' },
      include: [{
        model: Event,
        as: 'event'
      }]
    });

    const totalRevenue = paidAttendees.reduce((sum, attendee) => {
      return sum + parseFloat(attendee.event.registrationFee || 0);
    }, 0);

    const upcomingEvents = await Event.count({
      where: {
        date: { [Op.gte]: new Date().toISOString().split('T')[0] }
      }
    });

    res.json({
      totalEvents,
      totalAttendees,
      approvedAttendees,
      pendingAttendees,
      totalRevenue: totalRevenue.toFixed(2),
      upcomingEvents
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ message: 'Error fetching statistics' });
  }
});

module.exports = router;

