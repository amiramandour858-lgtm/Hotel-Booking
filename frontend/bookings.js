import { escapeHtml } from "./hotel-data.js";

(() => {
  const { storage, account } = window.HotelBooking;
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
    const saved = storage.read("hotelBookingBookings", []);
    const mine = (Array.isArray(saved) ? saved : [])
      .filter(item => item.email?.toLowerCase() === (account?.email || "").toLowerCase());
    const references = new Map(mine.map(item => [item.reference,item]));
    let bookings;
    try {
      const response = await fetch("/api/bookings", {cache:"no-store"});
      if (!response.ok) throw new Error();
      const records = await response.json();
      bookings = records.filter(row => references.has(row._id)).map(row => {
        const local = references.get(row._id);
        const nights = Math.round((Date.parse(row.checkOut)-Date.parse(row.checkIn))/86400000);
        return {...local, hotelName:row.hotelId?.name || local.hotelName,
          city:row.hotelId?.city || local.city, image:row.hotelId?.image || local.image,
          roomName:row.room, guests:row.guests, checkIn:row.checkIn.slice(0,10),
          checkOut:row.checkOut.slice(0,10), status:row.status, nights,
          total:nights*(row.rate ?? local.rate), cancellationDeadline:Date.parse(row.checkIn)-48*3600000};
      });
    } catch {
      empty.hidden = true;
      list.textContent = "Could not retrieve bookings. Please refresh the page.";
      return;
    }

    empty.hidden = bookings.length !== 0;
    list.innerHTML = bookings.map((booking) => {
      const cancelled = booking.status === "Cancelled";
      const canCancel = booking.cancelKey && !cancelled && (booking.cancellationDeadline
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
    const bookings = storage.read("hotelBookingBookings", []);
    if (!Array.isArray(bookings)) return;
    const current = bookings.find(b=>b.reference===reference);
    if (current?.cancelKey) {
      try {
        const result = await fetch("/api/bookings/"+encodeURIComponent(reference)+"/cancel", {
          method:"PATCH", headers:{"Content-Type":"application/json"},
          body:JSON.stringify({cancelKey:current.cancelKey})
        });
        if (!result.ok) throw new Error((await result.json()).error);
      } catch(error) { alert(error.message); return; }
    }
    await render();
  });

  render();
})();
