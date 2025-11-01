const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const Attendee = require('../models/Attendee');
const Event = require('../models/Event');

const router = express.Router();

let razorpayInstance = null;

if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  razorpayInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
  });
}

// Create payment order
router.post('/create-order', async (req, res) => {
  try {
    if (!razorpayInstance) {
      return res.status(400).json({ message: 'Payment gateway not configured' });
    }

    const { attendeeId, amount } = req.body;

    const attendee = await Attendee.findByPk(attendeeId, {
      include: [{
        model: Event,
        as: 'event'
      }]
    });

    if (!attendee) {
      return res.status(404).json({ message: 'Attendee not found' });
    }

    const options = {
      amount: amount * 100, // Convert to paise
      currency: 'INR',
      receipt: `receipt_${attendeeId}_${Date.now()}`,
      notes: {
        attendeeId: attendeeId.toString(),
        eventId: attendee.eventId.toString(),
        eventName: attendee.event.name
      }
    };

    const order = await razorpayInstance.orders.create(options);

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID
    });
  } catch (error) {
    console.error('Error creating payment order:', error);
    res.status(500).json({ message: 'Error creating payment order' });
  }
});

// Verify payment
router.post('/verify', async (req, res) => {
  try {
    if (!razorpayInstance) {
      return res.status(400).json({ message: 'Payment gateway not configured' });
    }

    const { orderId, paymentId, signature, attendeeId } = req.body;

    const text = orderId + '|' + paymentId;
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(text)
      .digest('hex');

    if (generatedSignature !== signature) {
      return res.status(400).json({ message: 'Invalid payment signature' });
    }

    const attendee = await Attendee.findByPk(attendeeId);
    if (!attendee) {
      return res.status(404).json({ message: 'Attendee not found' });
    }

    attendee.paymentStatus = 'paid';
    attendee.paymentId = paymentId;
    await attendee.save();

    res.json({ message: 'Payment verified successfully', attendee });
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ message: 'Error verifying payment' });
  }
});

module.exports = router;

