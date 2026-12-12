# Hotel Booking

Alexandria University · Web Programming · Fall 2026

Hotel Booking helps visitors find hotels by city, price and star rating, compare amenities and reserve a room for selected dates. The management page lets staff add, edit and remove hotel listings.

## Team contributions

The numbers in each column refer to that phase's task list.

| Team member | Student ID | Phase 1 · Website | Phase 2 · Full-stack integration |
|---|---|---|---|
| Amira Mohamed | 2406248751 | **5** · Login and registration forms with JavaScript validation | **1** · MongoDB connection, Hotel and Booking models, validation and database tests |
| Ali Helal | 2402248879 | **2** · Featured hotels and destinations, with image sizing matched to Figma | **2** · Express server, npm scripts and seed data for at least 10 hotels |
| Mazen Ahmad Abdulmajid | 2406241880 | **4** · Landing page footer and About Us page | **3** · Hotel list and detail GET routes, filtering and error handling |
| Demiana Ibrahim | 2406242853 | **6** · Hotel cards, search and filters for price, stars and city | **4** · Hotel POST, PUT and DELETE routes, input validation and error handling |
| Youssef Mohamed | 2406249129 | **7** · Hotel details, gallery, room and date selection, and booking confirmation page | **5** · Fetch hotel data for the landing, listing and detail pages |
| Adham Mohamed | 2406244502 | **3** · Amenities, testimonials and offers, including dark theme styles | **6** · Management page to list, add, edit and delete hotels through the API |
| Mohamed Medhat Hassan | 2403243027 | **1** · CSS variables, navbar, hero, destination/date/guest search form and theme toggle | **7** · Booking GET and POST routes, form submission and persistence checks |

## Technology

- Frontend — HTML, CSS, JavaScript and the Fetch API
- Backend — Node.js and Express
- Database — MongoDB with Mongoose

## Run locally

The database models have been tested locally. The full startup sequence and routes below still need verification after the team merges the server and frontend.

1. Install Node.js with npm and MongoDB Community Server. Start the MongoDB service.
2. Clone the project and install the backend dependencies.

   ```sh
   git clone https://github.com/amiramandour858-lgtm/Hotel-Booking.git
   cd Hotel-Booking/backend
   npm install
   ```

3. The default connection is `mongodb://127.0.0.1:27017/hotel_booking`. To use another database, set the optional environment variable `MONGODB_URI` in the terminal before running the seed script or server. Keep credentials out of Git.
4. On a fresh development database, load the sample hotels and start the server.

   ```sh
   npm run seed
   npm run dev
   ```

5. Open the application URL provided by the server. For later restarts, run only `npm run dev` to preserve the current test data.

## Database

- `hotels` stores the hotel name, city, country, nightly price, stars, rating, review count, amenities, image path and optional badge.
- `bookings` stores the hotel's MongoDB ID, room type, check-in date, check-out date and guest count. Each booking references one hotel through `hotelId`. A hotel can have many bookings.

Send the room name in `room` (`Standard Room`, `Deluxe Sea View` or `Family Suite`). Guests must be a whole number from 1 to 5. Check-out must be later than check-in.

## Planned API routes

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/hotels` | List hotels with optional filtering |
| GET | `/api/hotels/:id` | Get one hotel by MongoDB ID |
| POST | `/api/hotels` | Create a hotel |
| PUT | `/api/hotels/:id` | Update a hotel |
| DELETE | `/api/hotels/:id` | Remove a hotel |
| GET | `/api/bookings` | List bookings |
| POST | `/api/bookings` | Create a booking for a hotel |

## Test the database

Run these commands from `backend/` after installing dependencies.

| Command | Expected result |
|---|---|
| `node validation.js` | Reports validation errors for a negative price, reversed dates and eight guests. No records are saved. |
| `node test.js` | Inserts one sample hotel and one linked booking. Each run creates new records. Use a test database. |

To verify persistence after integration, submit a booking through the form, note its ID in MongoDB Compass, restart the server without reseeding and confirm that the same booking is still present.

## Screenshots

Pending final integration. Add light and dark screenshots of the landing page, hotel listing, hotel details and booking form, and management page.
