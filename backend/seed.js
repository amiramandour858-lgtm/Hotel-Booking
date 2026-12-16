require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Hotel = require("./models/Hotel");
const hotels = require("./data");

async function seed() {
    try {
        await connectDB();
        for (const hotel of hotels) {
            await new Hotel(hotel).validate();
        }

        // Keep existing IDs, bookings and edits when the seed is run again.
        let added = 0;
        for (const hotel of hotels) {
            const { name, city, country } = hotel;
            const result = await Hotel.updateOne(
                { name, city, country },
                { $setOnInsert: hotel },
                { upsert: true, runValidators: true, timestamps: false }
            );
            added += result.upsertedCount;
            // Replace only the previous sample image. Leave edited records alone.
            const index = hotels.indexOf(hotel);
            if (index >= 3 && !result.upsertedCount) {
                await Hotel.updateOne({...{name, city, country}, image: "images/hotel-" + (index % 3 + 1) + ".jpg"},
                    { $set: {image: hotel.image} });
            }
        }
        // Add the gallery and reviews to hotels that were seeded before these fields existed.
        for (const { name, city, country, images, guestReviews } of hotels) {
            await Hotel.updateOne(
                { name, city, country, $or: [{ images: { $exists: false } }, { images: { $size: 0 } }] },
                { $set: { images, guestReviews } }
            );
        }
        console.log(`Added ${added} hotels. Already present: ${hotels.length - added}.`);
    } catch (error) {
        console.error("Seeding failed:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seed();
