require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const Hotel = require("./models/Hotel");     // used by the hotel routes (Persons 3 & 4)
const Booking = require("./models/Booking"); // used by the booking routes (Person 7)

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middleware ----------
app.use(cors());
app.use(express.json());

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
connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    })
    .catch(() => {
        console.error("Server not started: could not connect to MongoDB. Is the MongoDB service running?");
        process.exit(1);
    });
