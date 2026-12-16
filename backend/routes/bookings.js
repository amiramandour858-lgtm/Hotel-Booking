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
    const { hotelId, room, checkIn, checkOut, guests } = req.body || {};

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

    const selected = hotel.rooms.find(option => option.name === room);
    if (!selected || !Number.isInteger(Number(guests)) || guests < 1 || guests > selected.capacity) {
      return res.status(400).json({error:'Choose a valid room and guest count within its capacity.'});
    }
    const cancelKey = require('node:crypto').randomUUID();
    const created = await Booking.create({ hotelId, room, checkIn, checkOut, guests, cancelKey, rate: selected.price });
    res.status(201).json(created);
  } catch (err) {
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

router.patch('/:id/cancel', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id) || typeof req.body?.cancelKey !== 'string')
    return res.status(400).json({error:'Invalid booking reference'});
  try {
    const booking = await Booking.findOne({_id:req.params.id, cancelKey:req.body.cancelKey});
    if (!booking) return res.status(404).json({error:'Booking not found'});
    if (booking.checkIn.getTime() - Date.now() < 48*3600000)
      return res.status(400).json({error:'The cancellation period has ended.'});
    booking.status = 'Cancelled';
    await booking.save();
    res.json({status:booking.status});
  } catch { res.status(500).json({error:'Unable to cancel booking'}); }
});
module.exports = router;
