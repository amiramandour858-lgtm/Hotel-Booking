# Hotel Booking

**Alexandria University | Web Programming | Fall 2026**

## Project Description

Hotel Booking is a full-stack web application that allows users to browse hotels, search and filter available options, view hotel details, and make reservations.

The application also provides a management page for adding, editing, and deleting hotel listings. It supports both light and dark modes.

## Team Members and Contributions

| Team Member | Student ID | Phase 1 - Frontend | Phase 2 - Full-Stack Integration |
|-------------|------------|--------------------|--------------------------------|
| Amira Mohamed | 2406248751 | Login and registration pages with JavaScript validation | MongoDB connection, Mongoose models, database validation and testing |
| Ali Helal | 2402248879 | Featured Hotels and Destinations sections | Express server setup, project configuration and database seeding |
| Mazen Ahmad Abdulmajid | 2406241880 | Footer and About Us page | GET API endpoints, filtering and error handling |
| Demiana Ibrahim | 2406242853 | Hotels listing, search and filtering | POST, PUT and DELETE API endpoints, validation and error handling |
| Youssef Mohamed | 2406249129 | Hotel details, image gallery, room selection and booking confirmation | Landing, listing and details pages integration with the API |
| Adham Mohamed | 2406244502 | Amenities, Testimonials and Offers sections | Management page and CRUD operations integration |
| Mohamed Medhat Hassan | 2403243027 | Website structure, Navbar, Hero, search form and theme toggle | Booking API endpoints, booking form and database integration |

## Features

- Responsive website design
- Light and dark modes
- Hotel search and filtering
- Hotel details and image gallery
- Room selection and reservation
- Hotel management
- Form validation
- Persistent data storage using MongoDB

## Technologies Used

### Frontend

- HTML5
- CSS3
- JavaScript
- Fetch API

### Backend

- Node.js
- Express.js
- Mongoose

### Database

- MongoDB

### Development Tools

- Visual Studio Code
- MongoDB Compass
- Git
- GitHub

## Installation and Setup

### 1. Prerequisites

Make sure the following software is installed:

- Node.js
- npm
- MongoDB Community Server
- Git

### 2. Clone the Repository

```bash
git clone https://github.com/amiramandour858-lgtm/Hotel-Booking.git
```

### 3. Navigate to the Backend Directory

```bash
cd Hotel-Booking/backend
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Database Configuration

Make sure the MongoDB service is running.

The application uses the following default MongoDB connection:

```text
mongodb://127.0.0.1:27017/hotel_booking
```

The database connection can also be configured using the following environment variable:

| Variable | Description | Required |
|----------|-------------|----------|
| PORT | HTTP port, defaults to 3000 | No |
| MONGODB_URI | MongoDB connection string | No |

### 6. Seed the Database

Run the following command to populate the database with sample hotel data:

```bash
npm run seed
```

### 7. Start the Development Server

```bash
npm run dev
```

Open [Hotel Booking](http://127.0.0.1:3000/) in a browser. Use Manage to edit hotels or Book to create a reservation. The seed command preserves existing bookings and adds only missing hotels matched by name, city and country.

### Login and management

Browse hotels without signing in. Register with a sample name, email, Egyptian mobile number and a password of 8–128 characters with letters and numbers. Sign in to book, view your stays or cancel. Browser-only profiles from Phase 1 require a new registration. Previous reservations without an owner remain visible in the admin list only.

To test management, register your own account first. From a second terminal in the backend folder, replace the example address with your registered email and run:

```sh
npm run admin -- guest@example.org
```

Refresh the home page. The Manage link appears for admins. Only admins can create, edit and delete hotels. Use a separate guest account to test restricted access. This coursework application is intended for local testing with sample data.

## Database Design

**Database Name:** `hotel_booking`

Hotels and Bookings store application data. Users store profiles and salted scrypt password hashes. Sessions store hashed login tokens with an eight-hour expiry.

### Hotels Collection

Stores hotel information.

| Field | Data Type | Description |
|-------|-----------|-------------|
| name | String | Hotel name |
| city | String | Hotel city |
| country | String | Hotel country |
| price | Number | Price per night |
| stars | Number | Hotel star classification |
| rating | Number | Customer rating |
| reviews | Number | Number of reviews |
| amenities | String | Available facilities and services |
| image | String | Hotel image path |
| badge | String | Hotel promotional label |

### Bookings Collection

Stores hotel reservation information.

| Field | Data Type | Description |
|-------|-----------|-------------|
| hotelId | ObjectId | Reference to the selected hotel |
| room | String | Selected room type |
| checkIn | Date | Arrival date |
| checkOut | Date | Departure date |
| guests | Number | Number of guests |

### Database Relationship

The Hotels and Bookings collections have a one-to-many relationship.

Each hotel can have multiple bookings, while each booking references one hotel using its MongoDB ObjectId.

## Validation Rules

### Hotel Validation

- Required hotel information must be provided.
- Hotel prices cannot be negative.
- Hotel stars must be between 1 and 5.
- Hotel ratings must be between 0 and 5.
- The number of reviews cannot be negative.

### Booking Validation

- A hotel reference is required.
- All booking fields are required.
- The check-out date must be after the check-in date.
- The number of guests must be a whole number between 1 and 5.
- Room types are limited to Standard Room, Deluxe Sea View and Family Suite.

## API Design

`GET /api/health` returns the server status. Hotel responses include room options, capacities and nightly prices. My bookings uses the signed-in account to retrieve its reservations from MongoDB.

### Authentication

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a guest |
| POST | `/api/auth/login` | Start a session with an HTTP-only cookie |
| GET | `/api/auth/me` | Read the current profile or null |
| POST | `/api/auth/logout` | Invalidate the session |

### Hotel API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/hotels` | Retrieve all hotels with optional filtering |
| GET | `/api/hotels/:id` | Retrieve a specific hotel |
| POST | `/api/hotels` | Create a new hotel |
| PUT | `/api/hotels/:id` | Update an existing hotel |
| DELETE | `/api/hotels/:id` | Delete a hotel |

### Booking API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/bookings` | Guests see their own bookings. Admins see all, or their own with `?mine=1` |
| POST | `/api/bookings` | Create a new booking |
| PATCH | `/api/bookings/:id/cancel` | Cancel your own booking at least 48 hours before arrival |

## Database Testing

Run the following commands from the backend directory.

### Database Connection and Data Insertion

```bash
node test.js
```

This test checks:

- MongoDB connectivity.
- Hotel document creation.
- Booking document creation.
- The relationship between hotels and bookings.

Each execution inserts a new sample hotel and booking.

### Validation Testing

```bash
node validation.js
```

This test checks whether invalid data is rejected.

| Test Case | Expected Result |
|-----------|-----------------|
| Negative hotel price | Rejected |
| Check-out before check-in | Rejected |
| Number of guests exceeds five | Rejected |

## Data Persistence

Hotel and booking records are stored in MongoDB, allowing data to remain available after restarting the application server.


## Screenshots

| Page | Light | Dark |
|---|---|---|
| Home | ![Light index](screenshots/index-light.jpg) | ![Dark index](screenshots/index-dark.jpg) |
| Hotels | ![Light hotels](screenshots/hotels-light.jpg) | ![Dark hotels](screenshots/hotels-dark.jpg) |
| Hotel Details | ![Light hotel-details](screenshots/hotel-details-light.jpg) | ![Dark hotel-details](screenshots/hotel-details-dark.jpg) |
| Booking | ![Light booking](screenshots/booking-light.jpg) | ![Dark booking](screenshots/booking-dark.jpg) |
| Bookings | ![Light bookings](screenshots/bookings-light.jpg) | ![Dark bookings](screenshots/bookings-dark.jpg) |
| Management | ![Light management](screenshots/management-light.jpg) | ![Dark management](screenshots/management-dark.jpg) |
| About | ![Light about](screenshots/about-light.jpg) | ![Dark about](screenshots/about-dark.jpg) |
| Login | ![Light login](screenshots/login-light.jpg) | ![Dark login](screenshots/login-dark.jpg) |
| Register | ![Light register](screenshots/register-light.jpg) | ![Dark register](screenshots/register-dark.jpg) |

## Sample photographs

Additional hotel images are illustrative. Pexels sources include [photo 164595](https://www.pexels.com/photo/164595/), [photo 2373201](https://www.pexels.com/photo/2373201/), [photo 261395](https://www.pexels.com/photo/261395/), [photo 271618](https://www.pexels.com/photo/271618/), [photo 338504](https://www.pexels.com/photo/338504/), [photo 189296](https://www.pexels.com/photo/189296/), [photo 261102](https://www.pexels.com/photo/261102/).
