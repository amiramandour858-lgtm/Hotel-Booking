const Hotel = require("./models/Hotel");
const Booking = require("./models/Booking");
const mongoose = require("mongoose");

async function testValidation() {

    try {
        await new Hotel({
            name: "Test Hotel",
            city: "Cairo",
            country: "Egypt",
            price: -100,
            stars: 5,
            rating: 4,
            amenities: "Pool",
            image: "hotel.jpg"
        }).validate();

    } catch (error) {
        console.log("Test 1:", error.message);
    }

    try {
        await new Booking({
            hotelId: new mongoose.Types.ObjectId(),
            room: "Standard Room",
            checkIn: "2027-01-20",
            checkOut: "2027-01-15",
            guests: 8
        }).validate();

    } catch (error) {
        console.log("Test 2:", error.message);
    }
}

testValidation();