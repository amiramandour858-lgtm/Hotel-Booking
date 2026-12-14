### Bookings (second collection)

| Method | Route          | Description                           |
|--------|----------------|---------------------------------------|
| GET    | /api/bookings  | Get all bookings (with hotel details) |
| POST   | /api/bookings  | Create a new booking                  |

**Booking fields:** `hotelId` (ref to Hotel), `room` (Standard Room / Deluxe Sea View / Family Suite), `checkIn`, `checkOut` (must be after checkIn), `guests` (integer 1-5). All required.

**Errors:** `400` for missing/invalid data or a wrong hotel id, `404` if the hotel doesn't exist.
