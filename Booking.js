const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  hotelId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hotel',
    required: [true, 'hotelId is required']
  },
  room: {
    type: String,
    required: [true, 'room is required'],
    enum: {
      values: ['Standard Room', 'Deluxe Sea View', 'Family Suite'],
      message: 'room must be Standard Room, Deluxe Sea View or Family Suite'
    }
  },
  checkIn: { type: Date, required: [true, 'checkIn is required'] },
  checkOut: {
    type: Date,
    required: [true, 'checkOut is required'],
    validate: {
      validator: function (value) {
        return !this.checkIn || value > this.checkIn;
      },
      message: 'checkOut must be after checkIn'
    }
  },
  guests: {
    type: Number,
    required: [true, 'guests is required'],
    min: [1, 'guests must be at least 1'],
    max: [5, 'guests must be at most 5'],
    validate: {
      validator: Number.isInteger,
      message: 'guests must be a whole number'
    }
  }
});

module.exports = mongoose.model('Booking', bookingSchema, 'bookings');
