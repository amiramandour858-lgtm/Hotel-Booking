// Sample hotels used by seed.js (the 3 featured hotels match the Phase 1 landing page).
const hotels = [
  {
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
  },
  {
    name: "JW Marriott Hotel Cairo",
    city: "Cairo",
    country: "Egypt",
    price: 95,
    stars: 5,
    rating: 4.7,
    reviews: 528,
    amenities: "City view, Spa, Wi-Fi",
    image: "images/hotel-2.jpg",
    badge: "Best Value"
  },
  {
    name: "Steigenberger ALDAU Beach Hotel",
    city: "Hurghada",
    country: "Egypt",
    price: 140,
    stars: 5,
    rating: 4.8,
    reviews: 204,
    amenities: "Private beach, Pool, Gym",
    image: "images/hotel-3.jpg",
    badge: "New"
  },
  {
    name: "Marriott Mena House Cairo",
    city: "Cairo",
    country: "Egypt",
    price: 190,
    stars: 5,
    rating: 4.8,
    reviews: 455,
    amenities: "Pyramids view, Pool, Spa",
    image: "images/hotel-4.jpg",
    badge: "Top Rated"
  },
  {
    name: "Rixos Premium Seagate",
    city: "Sharm El Sheikh",
    country: "Egypt",
    price: 175,
    stars: 5,
    rating: 4.7,
    reviews: 389,
    amenities: "Private beach, Pool, All inclusive",
    image: "images/hotel-5.jpg",
    badge: "Popular"
  },
  {
    name: "Hilton Luxor Resort & Spa",
    city: "Luxor",
    country: "Egypt",
    price: 105,
    stars: 5,
    rating: 4.5,
    reviews: 276,
    amenities: "Nile view, Spa, Pool",
    image: "images/hotel-6.jpg"
  },
  {
    name: "Steigenberger Cecil Hotel Alexandria",
    city: "Alexandria",
    country: "Egypt",
    price: 85,
    stars: 4,
    rating: 4.4,
    reviews: 198,
    amenities: "Sea view, Restaurant, Wi-Fi",
    image: "images/hotel-7.jpg"
  },
  {
    name: "Baron Palace Sahl Hasheesh",
    city: "Hurghada",
    country: "Egypt",
    price: 130,
    stars: 5,
    rating: 4.6,
    reviews: 322,
    amenities: "Private beach, Pool, Breakfast",
    image: "images/hotel-8.jpg",
    badge: "New"
  },
  {
    name: "Sunrise Arabian Beach Resort",
    city: "Sharm El Sheikh",
    country: "Egypt",
    price: 70,
    stars: 4,
    rating: 4.3,
    reviews: 241,
    amenities: "Beach, Pool, Kids club",
    image: "images/hotel-9.jpg",
    badge: "Best Value"
  },
  {
    name: "Sofitel Legend Old Cataract Aswan",
    city: "Aswan",
    country: "Egypt",
    price: 320,
    stars: 5,
    rating: 4.9,
    reviews: 187,
    amenities: "Nile view, Spa, Fine dining",
    image: "images/hotel-10.jpg",
    badge: "Luxury"
  }
];

// Extra photos and guest reviews for every hotel (used by the details page)
const reviewers = [
  ["Sara M.", 5, "Spotless room and very friendly staff. We would stay again."],
  ["Omar K.", 4, "Great location and good breakfast. Check-in was quick."],
  ["Nour A.", 5, "Exactly like the photos. The best value for the price."]
];
hotels.forEach((hotel, i) => {
  const next = (n) => "images/hotel-" + (((i + n) % 10) + 1) + ".jpg";
  hotel.images = [hotel.image, next(1), next(2), next(3)];
  hotel.guestReviews = reviewers.map(([name, rating, text]) => ({ name, rating, text }));
});

module.exports = hotels;
