require("dotenv").config();

const path = require("path");
const express = require("express");
const mongoose = require("mongoose");

const connectDB = require("./config/db");

const Hotel = require("./models/Hotel");     // used by the hotel routes (Persons 3 & 4)
const Booking = require("./models/Booking"); // used by the booking routes (Person 7)

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middleware ----------

const auth = require("./routes/auth");
app.use(express.json());
app.use("/api", auth.load);
app.use("/api/auth", auth.router);
app.use("/api/bookings", auth.signedIn);
app.use("/api/hotels", (req,res,next) => {
    if (["GET","HEAD"].includes(req.method)) return next();
    auth.admin(req,res,next);
});
app.get(["/management.html","/bookings.html","/favorites.html"], auth.load, (req,res,next) => {
    if (!req.user) return res.redirect("/login.html?next="+encodeURIComponent(req.path));
    if (req.path === "/management.html" && req.user.role !== "admin")
        return res.status(403).send('Administrator access required. <a href="/">Home</a>');
    next();
});

// Serve the Phase 1 pages (frontend/) from the same server
app.use(express.static(path.join(__dirname, "..", "frontend")));

// ---------- Health check ----------
app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

// =====================================================
// HOTEL ROUTES
// Person 3: GET /api/hotels (with filters), GET /api/hotels/:id
// Person 4: POST /api/hotels, PUT /api/hotels/:id, DELETE /api/hotels/:id


app.use("/api/hotels", require("./routes/hotelRoutes"));
app.use("/api/bookings", require("./routes/bookings"));

// POST /api/hotels - Add a new hotel
app.post("/api/hotels", async (req, res) => {
    try {
        const {
            name,
            city,
            country,
            price,
            stars,
            rating,
            reviews,
            amenities,
            image,
            description,
            badge
        } = req.body || {};

        // Check required fields
        if (
            typeof name !== "string" || !name.trim() ||
            !city?.trim() ||
            !country?.trim() ||
            price === undefined ||
            stars === undefined ||
            rating === undefined ||
            !amenities?.trim() ||
            !image?.trim()
        ) {
            return res.status(400).json({
                error: "Please provide all required hotel fields."
            });
        }

        // Create a new hotel
        const hotel = new Hotel({
            name,
            city,
            country,
            price,
            stars,
            rating,
            reviews,
            amenities,
            image,
            description,
            badge
        });

        // Save hotel in MongoDB
        const savedHotel = await hotel.save();

        res.status(201).json({
            message: "Hotel added successfully",
            hotel: savedHotel
        });

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                error: error.message
            });
        }

        res.status(500).json({
            error: "Server error while adding hotel."
        });
    }
});


// PUT /api/hotels/:id - Update an existing hotel
app.put("/api/hotels/:id", async (req, res) => {
    try {
        const { id } = req.params;

        // Check if ID is valid
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                error: "Invalid hotel ID."
            });
        }

        // Check request body
        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body) ||
            Object.keys(req.body).length === 0
        ) {
            return res.status(400).json({
                error: "Please provide hotel data to update."
            });
        }

        // Find hotel by ID
        const hotel = await Hotel.findById(id);

        if (!hotel) {
            return res.status(404).json({
                error: "Hotel not found."
            });
        }

        // Allowed fields to update
        const allowedFields = [
            "name",
            "city",
            "country",
            "price",
            "stars",
            "rating",
            "reviews",
            "amenities",
            "image",
            "description", "badge"
        ];

        // Reject unknown fields
        const invalidFields = Object.keys(req.body).filter(
            field => !allowedFields.includes(field)
        );

        if (invalidFields.length > 0) {
            return res.status(400).json({
                error: "Invalid fields provided.",
                fields: invalidFields
            });
        }

        // Update hotel fields
        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                hotel.set(field, req.body[field]);
            }
        });

        // Save changes with Mongoose validation
        const updatedHotel = await hotel.save();

        res.status(200).json({
            message: "Hotel updated successfully",
            hotel: updatedHotel
        });

    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                error: error.message
            });
        }

        res.status(500).json({
            error: "Server error while updating hotel."
        });
    }
});


// DELETE /api/hotels/:id - Delete a hotel
app.delete("/api/hotels/:id", async (req, res) => {
    try {
        const { id } = req.params;

        // Check if ID is valid
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                error: "Invalid hotel ID."
            });
        }

        // Find and delete hotel
        const deletedHotel = await Hotel.findByIdAndDelete(id);

        // Check if hotel exists
        if (!deletedHotel) {
            return res.status(404).json({
                error: "Hotel not found."
            });
        }

        res.status(200).json({
            message: "Hotel deleted successfully",
            hotel: deletedHotel
        });

    } catch (error) {
        res.status(500).json({
            error: "Server error while deleting hotel."
        });
    }
});


// =====================================================


// =====================================================
// BOOKING ROUTES
// Person 7: GET /api/bookings, POST /api/bookings
// =====================================================


// ---------- Unknown API routes ----------
app.use("/api", (req, res) => {
    res.status(404).json({ error: "Route not found" });
});

// ---------- Start ----------
app.use((error,req,res,next) => {
    if (res.headersSent) return next(error);
    res.status(error.status || 500).json({error:"Request failed."});
});
connectDB()
    .then(auth.init)
    .then(() => {
        app.listen(PORT, "127.0.0.1", () => {
            console.log(`Server running on http://127.0.0.1:${PORT}`);
        });
    })
    .catch(() => {
        console.error("Server not started: could not connect to MongoDB. Is the MongoDB service running?");
        process.exit(1);
    });
