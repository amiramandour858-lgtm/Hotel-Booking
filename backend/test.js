const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Hotel = require("./models/Hotel");
const Booking = require("./models/Booking");

async function test() {
    try {
        await connectDB();

        const hotel = await Hotel.create({
            name: "Crowne Plaza Alexandria Mirage",
            city: "Alexandria",
            country: "Egypt",
            price: 120,
            stars: 5,
            rating: 4.9,
            reviews: 312,
            amenities: "Sea view, Pool, Breakfast",
            image: "images/hotel-1.jpg",
            badge: "Top Rated"
        });

        console.log("Hotel Saved Successfully");
        console.log(hotel);

        const booking = await Booking.create({
            hotelId: hotel._id,
            room: "Standard Room",
            checkIn: "2027-01-15",
            checkOut: "2027-01-18",
            guests: 2
        });

        console.log("Booking Saved Successfully");
        console.log(booking);

    } catch (error) {
        console.error(error.message);
    } finally {
        await mongoose.disconnect();
    }
}

test();