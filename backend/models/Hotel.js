const mongoose = require("mongoose");

const hotelSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    city: {
        type: String,
        required: true
    },

    country: {
        type: String,
        required: true
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    stars: {
        type: Number,
        required: true,
        min: 1, validate: Number.isInteger,
        max: 5
    },

    rating: {
        type: Number,
        required: true,
        min: 0,
        max: 5
    },

    reviews: {
        type: Number,
        min: 0,
        default: 0
    },

    amenities: {
        type: String,
        required: true
    },

    image: {
        type: String,
        required: true
    },

    description: { type: String, trim: true },
    images: [String],
    guestReviews: [{
        _id: false,
        name: { type: String, required: true },
        rating: { type: Number, min: 1, max: 5, required: true },
        text: { type: String, required: true }
    }],
    badge: {
        type: String
    }

});

hotelSchema.virtual("rooms").get(function () {
    return [
        { name: "Standard Room", capacity: 2, price: this.price },
        { name: "Deluxe Sea View", capacity: 3, price: this.price + 35 },
        { name: "Family Suite", capacity: 5, price: this.price + 110 }
    ];
});
hotelSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("Hotel", hotelSchema);