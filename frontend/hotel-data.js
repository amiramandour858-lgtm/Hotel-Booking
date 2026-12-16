window.HotelBooking = window.HotelBooking || {};

function adaptHotel(h) {
  const amenities = h.amenities.split(/[,·]/).map(a => a.trim()).filter(Boolean);
  const rooms = h.rooms.map(room => ({
    ...room, description: room.description || room.name,
    includes: room.includes || amenities.join(", ")
  }));
  return {...h, id:h._id, reviewsCount:h.reviews, amenities, rooms,
    facts: h.facts || amenities,
    description:h.description || h.name + " in " + h.city + ", " + h.country + " offers " + amenities.join(", ") + ".",
    gallery:(h.images && h.images.length ? h.images : [h.image]).map((src, i) => ({src, alt:h.name + " photo " + (i + 1)})),
    guestReviews:h.guestReviews || []
  };
}

window.HotelBooking.loadHotels = async (id) => {
  const response = await fetch("/api/hotels" + (id ? "/" + encodeURIComponent(id) : ""));
  if (response.status === 404 || response.status === 400) return [];
  if (!response.ok) throw new Error("Could not load hotels");
  const {data} = await response.json();
  return (id ? [data] : data).map(adaptHotel);
};

export const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
})[character]);

window.HotelBooking.renderHotelCard = (hotel, options = {}) => {
  const savedFavorites = window.HotelBooking.storage?.read(window.HotelBooking.favoriteStorageKey, []) || [];
  const favorites = Array.isArray(savedFavorites) ? savedFavorites.map(String) : [];
  const isFavorite = favorites.includes(String(hotel.id));
  const searchParams = new URLSearchParams(options.searchParams || {});
  [...searchParams.entries()].forEach(([key, value]) => { if (!value) searchParams.delete(key); });
  const query = searchParams.toString();
  const detailsUrl = `hotel-details.html?id=${encodeURIComponent(hotel.id)}${query ? `&${query}` : ""}`;
  const favoriteButton = options.showFavorite === false ? "" : `
    <button class="wish-btn" type="button" data-favorite-id="${escapeHtml(hotel.id)}"
      aria-pressed="${isFavorite}" aria-label="${isFavorite ? "Remove" : "Save"} ${escapeHtml(hotel.name)} ${isFavorite ? "from" : "to"} favorites">
      ${isFavorite ? "♥" : "♡"}
    </button>`;

  return `
    <article class="hotel-card">
      <div class="hotel-card-media">
        <img src="${escapeHtml(hotel.image)}" alt="${escapeHtml(hotel.name)}" width="384" height="240" loading="lazy">
        <span class="hotel-badge">${escapeHtml(hotel.badge || "Featured")}</span>
        ${favoriteButton}
      </div>
      <div class="hotel-card-body">
        <span class="hotel-location">⌖ ${escapeHtml(hotel.city)}, ${escapeHtml(hotel.country)}</span>
        <h3>${escapeHtml(hotel.name)}</h3>
        <div class="hotel-rating">
          <span class="stars" aria-label="${escapeHtml(hotel.stars)} star hotel">★</span>
          <strong>${escapeHtml(hotel.rating)}</strong>
          <span>(${escapeHtml(hotel.reviewsCount)} reviews)</span>
        </div>
        <p class="hotel-amenities">${(hotel.amenities || []).map(escapeHtml).join(" · ")}</p>
        <div class="hotel-card-footer">
          <div class="hotel-price"><strong>$${escapeHtml(hotel.price)}</strong> <span>/ night</span></div>
          <a class="hotel-link" href="${detailsUrl}">View Details →</a>
        </div>
      </div>
    </article>`;
};
