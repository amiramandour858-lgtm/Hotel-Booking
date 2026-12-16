const API = '/api';
const form = document.getElementById('bookingForm');
const statusEl = document.getElementById('status');
const hotelSelect = document.getElementById('hotelId');
const listEl = document.getElementById('bookingsList');
const checkInEl = document.getElementById('checkIn');
const checkOutEl = document.getElementById('checkOut');

checkInEl.min = new Date().toISOString().split('T')[0];
checkInEl.addEventListener('change', () => { checkOutEl.min = checkInEl.value; });

function esc(str) {
  const d = document.createElement('div');
  d.textContent = str == null ? '' : String(str);
  return d.innerHTML;
}

function showStatus(msg, type) {
  statusEl.textContent = msg;
  statusEl.className = type;
}

let hotels = [];
const rooms = document.getElementById('room');
const guestInput = document.getElementById('guests');
function updateRooms() {
  const hotel = hotels.find(h => h._id === hotelSelect.value);
  rooms.replaceChildren(new Option("Select a room",""));
  for (const room of hotel?.rooms || []) {
    rooms.add(new Option(room.name + " · $" + room.price + " · up to " + room.capacity, room.name));
  }
  guestInput.max = 5;
}
hotelSelect.addEventListener("change",updateRooms);
rooms.addEventListener("change", () => {
  const selected = hotels.find(h => h._id === hotelSelect.value)?.rooms.find(r => r.name === rooms.value);
  guestInput.max = selected?.capacity || 5;
});
async function loadHotels() {
  try {
    const res = await fetch(`${API}/hotels`);
    if (!res.ok) throw new Error('bad response');
    hotels = (await res.json()).data;
    hotelSelect.innerHTML = '<option value="">Select a hotel</option>' +
      hotels.map(h => `<option value="${esc(h._id)}">${esc(h.name)} - ${esc(h.city)}, ${esc(h.country)}</option>`).join('');

    // لو جاي من صفحة الـ Details: booking.html?hotelId=...
    const pre = new URLSearchParams(location.search).get('hotelId');
    if (pre) hotelSelect.value = pre;
    updateRooms();
  } catch {
    hotelSelect.innerHTML = '<option value="">Failed to load hotels</option>';
  }
}

async function loadBookings() {
  try {
    const res = await fetch(`${API}/bookings`);
    if (!res.ok) throw new Error('bad response');
    const bookings = await res.json();
    listEl.innerHTML = bookings.slice(0, 5).map(b => `
      <div class="booking-card">
        <strong>${esc(b.hotelId ? b.hotelId.name : 'Hotel')}</strong> - ${esc(b.room)}<br>
        ${new Date(b.checkIn).toLocaleDateString()} → ${new Date(b.checkOut).toLocaleDateString()}
        · ${esc(b.guests)} guest(s)
      </div>`).join('') || '<p>No bookings yet.</p>';
  } catch {
    listEl.innerHTML = '<p>Cannot load bookings.</p>';
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = {
    hotelId: hotelSelect.value,
    room: document.getElementById('room').value,
    checkIn: checkInEl.value,
    checkOut: checkOutEl.value,
    guests: Number(document.getElementById('guests').value)
  };

  try {
    const res = await fetch(`${API}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();

    if (!res.ok) {
      showStatus(result.error || 'Something went wrong', 'error');
      return;
    }
    const hotel = hotels.find(h => h._id === data.hotelId);
    const nights = (Date.parse(data.checkOut)-Date.parse(data.checkIn))/86400000;
    const rate = result.rate;
    const {storage,account} = window.HotelBooking;
    const booking = {...data,reference:result._id,cancelKey:result.cancelKey,hotelName:hotel.name,
      city:hotel.city,image:hotel.image,roomName:data.room,rate,nights,total:nights*rate,
      email:account?.email || "",status:"Saved",createdAt:new Date().toISOString(),
      cancellationDeadline:Date.parse(data.checkIn)-48*3600000};
    storage.write("hotelBookingBookings",[booking,...storage.read("hotelBookingBookings",[])]);
    showStatus('Booking created successfully! Reference: '+result._id, 'success');
    form.reset();
    updateRooms();
    document.getElementById('guests').value = 1;
    loadBookings();
  } catch {
    showStatus('Cannot reach the server', 'error');
  }
});

loadHotels();
loadBookings();
