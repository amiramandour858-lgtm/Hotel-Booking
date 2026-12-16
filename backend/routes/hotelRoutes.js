const express = require("express");
const mongoose = require("mongoose");
const Hotel = require("../models/Hotel");

const router = express.Router();

// GET /api/hotels
// Optional filters: city, country, minPrice, maxPrice, stars, minRating
router.get("/", async (req, res) => {
    try {
        const { city, country, minPrice, maxPrice, stars, minRating } = req.query;
        const filter = {};

        if (city) filter.city = { $regex: `^${escapeRegex(city.trim())}$`, $options: "i" };
        if (country) filter.country = { $regex: `^${escapeRegex(country.trim())}$`, $options: "i" };

        if (minPrice !== undefined || maxPrice !== undefined) {
            filter.price = {};
            if (minPrice !== undefined) {
                const value = Number(minPrice);
                if (!Number.isFinite(value) || value < 0) {
                    return res.status(400).json({ success: false, message: "minPrice must be a valid non-negative number" });
                }
                filter.price.$gte = value;
            }
            if (maxPrice !== undefined) {
                const value = Number(maxPrice);
                if (!Number.isFinite(value) || value < 0) {
                    return res.status(400).json({ success: false, message: "maxPrice must be a valid non-negative number" });
                }
                filter.price.$lte = value;
            }
            if (filter.price.$gte !== undefined && filter.price.$lte !== undefined && filter.price.$gte > filter.price.$lte) {
                return res.status(400).json({ success: false, message: "minPrice cannot be greater than maxPrice" });
            }
        }

        if (stars !== undefined) {
            const value = Number(stars);
            if (!Number.isInteger(value) || value < 1 || value > 5) {
                return res.status(400).json({ success: false, message: "stars must be an integer between 1 and 5" });
            }
            filter.stars = value;
        }

        if (minRating !== undefined) {
            const value = Number(minRating);
            if (!Number.isFinite(value) || value < 0 || value > 5) {
                return res.status(400).json({ success: false, message: "minRating must be a number between 0 and 5" });
            }
            filter.rating = { $gte: value };
        }

        const hotels = await Hotel.find(filter).sort({ _id: 1 });
        return res.status(200).json({ success: true, count: hotels.length, data: hotels });
    } catch (error) {
        console.error("Get hotels error:", error);
        return res.status(500).json({ success: false, message: "Server error while fetching hotels" });
    }
});

// GET /api/hotels/:id
router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: "Invalid hotel ID" });
        }

        const hotel = await Hotel.findById(id);
        if (!hotel) {
            return res.status(404).json({ success: false, message: "Hotel not found" });
        }

        return res.status(200).json({ success: true, data: hotel });
    } catch (error) {
        console.error("Get hotel by ID error:", error);
        return res.status(500).json({ success: false, message: "Server error while fetching hotel" });
    }
});

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = router;
