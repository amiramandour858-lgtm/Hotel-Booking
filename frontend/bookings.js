import { escapeHtml } from "./hotel-data.js";

(() => {

  const list = document.getElementById("bookings-list");
  const empty = document.getElementById("bookings-empty");
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  function displayDate(value) {
    if (!value) return "—";
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? escapeHtml(value) : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
  }

  function displayDeadline(value) {
    const deadline = Number(value);
    return Number.isFinite(deadline) && deadline > 0
      ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(deadline))
      : "Not available";
  }

  async function render() {
    let bookings;
    try {
      const response = await fetch("/api/bookings?mine=1", {cache:"no-store"});
      if (!response.ok) throw new Error();
      const records = await response.json();
      bookings = records.map(row => {
        const nights = Math.round((Date.parse(row.checkOut)-Date.parse(row.checkIn))/86400000);
        return {reference:row._id, hotelId:row.hotelId?._id || "", hotelName:row.hotelId?.name || "Removed hotel",
          city:row.hotelId?.city || "Unavailable", image:row.hotelId?.image || "images/hotel-1.jpg",
          roomName:row.room, guests:row.guests, checkIn:row.checkIn.slice(0,10),
          checkOut:row.checkOut.slice(0,10), status:row.status, nights,
          total:nights*row.rate, cancellationDeadline:Date.parse(row.checkIn)-48*3600000};
      });
    } catch {
      empty.hidden = true;
      list.textContent = "Could not retrieve bookings. Please refresh the page.";
      return;
    }

    empty.hidden = bookings.length !== 0;
    list.innerHTML = bookings.map((booking) => {
      const cancelled = booking.status === "Cancelled";
      const canCancel = !cancelled && (booking.cancellationDeadline
        ? Date.now() <= booking.cancellationDeadline
        : booking.checkIn > today);
      const cancellationClosed = !cancelled && !canCancel && booking.checkIn > today;
      return `
        <article class="account-item">
          <img src="${escapeHtml(booking.image)}" alt="${escapeHtml(booking.hotelName)}" loading="lazy">
          <div class="account-item-content">
            <div>
              <span class="hotel-location">⌖ ${escapeHtml(booking.city)}, Egypt</span>
              <h2><a href="hotel-details.html?id=${encodeURIComponent(booking.hotelId)}">${escapeHtml(booking.hotelName)}</a></h2>
              <p>${escapeHtml(booking.roomName)} · ${escapeHtml(booking.guests)} guests</p>
              <p>${displayDate(booking.checkIn)} – ${displayDate(booking.checkOut)} · ${escapeHtml(booking.nights)} night(s)</p>
              <p>Cancel by: ${displayDeadline(booking.cancellationDeadline)}</p>
              <p class="booking-reference">Reference: <strong>${escapeHtml(booking.reference)}</strong></p>
            </div>
            <div>
              <span class="booking-status ${cancelled ? "cancelled" : ""}">${cancelled ? "Cancelled" : "Saved"}</span>
              <p><strong>$${escapeHtml(booking.total)}</strong> total</p>
              ${cancellationClosed ? '<p>Cancellation period has ended.</p>' : ""}
              ${canCancel ? `<button class="cancel-booking" type="button" data-cancel-booking="${escapeHtml(booking.reference)}">Cancel booking</button>` : ""}
            </div>
          </div>
        </article>`;
    }).join("");
  }

  list.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-cancel-booking]");
    if (!button) return;
    const reference = button.dataset.cancelBooking;
    try {
      const result = await fetch("/api/bookings/"+encodeURIComponent(reference)+"/cancel", {method:"PATCH"});
      if (!result.ok) throw new Error((await result.json()).error);
    } catch(error) { alert(error.message); return; }
    await render();
  });

  render();
})();
