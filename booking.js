// لو الصفحة متفتحة من Express على port 3000 بنستخدم مسار نسبي، غير كده بنكلم localhost:3000
const API = (location.protocol !== 'file:' && location.port === '3000')
  ? '/api'
  : 'http://localhost:3000/api';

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

async function loadHotels() {
  try {
    const res = await fetch(`${API}/hotels`);
    if (!res.ok) throw new Error('bad response');
    const hotels = await res.json();
    hotelSelect.innerHTML = '<option value="">Select a hotel</option>' +
      hotels.map(h => `<option value="${esc(h._id)}">${esc(h.name)} - ${esc(h.city)}, ${esc(h.country)}</option>`).join('');

    // لو جاي من صفحة الـ Details: booking.html?hotelId=...
    const pre = new URLSearchParams(location.search).get('hotelId');
    if (pre) hotelSelect.value = pre;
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
    showStatus('Booking created successfully!', 'success');
    form.reset();
    document.getElementById('guests').value = 1;
    loadBookings();
  } catch {
    showStatus('Cannot reach the server', 'error');
  }
});

loadHotels();
loadBookings();
