const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({

    rate: { type: Number, min: 0 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    status: { type: String, default: 'Saved', enum: ['Saved','Cancelled'] },
    hotelId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Hotel",
        required: true
    },

    room: {
        type: String,
        required: true,
        enum: [
            "Standard Room",
            "Deluxe Sea View",
            "Family Suite"
        ]
    },

    checkIn: {
        type: Date,
        required: true
    },

    checkOut: {
        type: Date,
        required: true,
        validate: {
            validator: function(value) {
                return value > this.checkIn;
            },
            message: "Check-out must be after check-in"
        }
    },

    guests: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
        validate: Number.isInteger
    }

});

module.exports = mongoose.model("Booking", bookingSchema);