const express = require('express');
const mongoose = require('mongoose');
const Hotel = require('../models/Hotel');
const Booking = require('../models/Booking');

const router = express.Router();

// GET /api/bookings - get all bookings
router.get('/', async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('hotelId', 'name city country price image')
      .sort({ _id: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/bookings - create a booking
router.post('/', async (req, res) => {
  try {
    const { hotelId, room, checkIn, checkOut, guests } = req.body;

    if (!hotelId || !room || !checkIn || !checkOut || guests === undefined || guests === '') {
      return res.status(400).json({ error: 'hotelId, room, checkIn, checkOut and guests are required' });
    }
    if (!mongoose.Types.ObjectId.isValid(hotelId)) {
      return res.status(400).json({ error: 'Invalid hotel id' });
    }
    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      return res.status(404).json({ error: 'Hotel not found' });
    }

    const created = await Booking.create({ hotelId, room, checkIn, checkOut, guests });
    res.status(201).json(created);
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
