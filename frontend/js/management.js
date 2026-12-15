/* Management page: list the hotels, add a new one, edit one, delete one */

const API = (location.protocol !== 'file:' && location.port === '3000')
  ? '/api'
  : 'http://localhost:3000/api';

const form = document.getElementById("hotel-form");
const formTitle = document.getElementById("form-title");
const submitButton = document.getElementById("submit-btn");
const cancelButton = document.getElementById("cancel-btn");
const statusLine = document.getElementById("form-status");
const tableStatus = document.getElementById("table-status");
const tbody = document.getElementById("hotels-body");
const hotelIdField = document.getElementById("hotel-id");

let hotels = [];

function field(id) {
  return document.getElementById(id);
}

function showStatus(text, isError) {
  statusLine.textContent = text;
  statusLine.style.color = isError ? "#d9534f" : "#25845a";
}

function readForm() {
  const number = (id) => (field(id).value === "" ? NaN : Number(field(id).value));

  return {
    name: field("name").value.trim(),
    city: field("city").value.trim(),
    country: field("country").value.trim(),
    price: number("price"),
    stars: number("stars"),
    rating: number("rating"),
    reviews: isNaN(number("reviews")) ? 0 : number("reviews"),
    amenities: field("amenities").value.trim(),
    image: field("image").value.trim(),
    badge: field("badge").value.trim(),
    description: field("description").value.trim()
  };
}

function checkForm(hotel) {
  if (!hotel.name || !hotel.city || !hotel.country || !hotel.amenities || !hotel.image || !hotel.description) {
    return "Please fill in name, city, country, amenities, image and description.";
  }
  if (isNaN(hotel.price) || hotel.price < 0) return "Price must be 0 or more.";
  if (isNaN(hotel.stars) || hotel.stars < 1 || hotel.stars > 5) return "Stars must be between 1 and 5.";
  if (isNaN(hotel.rating) || hotel.rating < 0 || hotel.rating > 5) return "Rating must be between 0 and 5.";
  if (isNaN(hotel.reviews) || hotel.reviews < 0) return "Reviews must be 0 or more.";
  return "";
}

function resetForm() {
  form.reset();
  hotelIdField.value = "";
  field("reviews").value = 0;
  formTitle.textContent = "Add hotel";
  submitButton.textContent = "Add hotel";
  cancelButton.hidden = true;
}

function startEdit(hotel) {
  hotelIdField.value = hotel._id;
  field("name").value = hotel.name || "";
  field("city").value = hotel.city || "";
  field("country").value = hotel.country || "";
  field("price").value = hotel.price;
  field("stars").value = hotel.stars;
  field("rating").value = hotel.rating;
  field("reviews").value = hotel.reviews || 0;
  field("amenities").value = hotel.amenities || "";
  field("image").value = hotel.image || "";
  field("badge").value = hotel.badge || "";
  field("description").value = hotel.description || "";

  formTitle.textContent = "Edit hotel";
  submitButton.textContent = "Save changes";
  cancelButton.hidden = false;
  showStatus("", false);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- table ----------

function addCell(row, text) {
  const cell = document.createElement("td");
  cell.textContent = text === undefined || text === null || text === "" ? "-" : text;
  row.appendChild(cell);
}

function renderTable() {
  tbody.innerHTML = "";

  if (!hotels.length) {
    tableStatus.textContent = "No hotels yet. Add the first one above.";
    return;
  }

  tableStatus.textContent = `${hotels.length} hotels`;

  hotels.forEach((hotel) => {
    const row = document.createElement("tr");

    addCell(row, hotel.name);
    addCell(row, hotel.city);
    addCell(row, `$${hotel.price}`);
    addCell(row, hotel.stars);
    addCell(row, hotel.rating);

    const actions = document.createElement("td");
    actions.className = "actions";

    const buttons = document.createElement("div");
    buttons.className = "row-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "small-btn";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => startEdit(hotel));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "small-btn danger";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => deleteHotel(hotel));

    buttons.appendChild(editButton);
    buttons.appendChild(deleteButton);
    actions.appendChild(buttons);
    row.appendChild(actions);

    tbody.appendChild(row);
  });
}

// ---------- API ----------

async function loadHotels() {
  try {
    const response = await fetch(`${API}/hotels`);
    if (!response.ok) throw new Error("bad response");

    hotels = await response.json();
    renderTable();
  } catch (error) {
    tbody.innerHTML = "";
    tableStatus.textContent = "Could not load the hotels. Is the server running?";
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const hotel = readForm();
  const problem = checkForm(hotel);
  if (problem) {
    showStatus(problem, true);
    return;
  }

  const id = hotelIdField.value;
  const url = id ? `${API}/hotels/${id}` : `${API}/hotels`;
  const method = id ? "PUT" : "POST";

  try {
    const response = await fetch(url, {
      method: method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(hotel)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      showStatus(result.error || "Could not save the hotel.", true);
      return;
    }

    showStatus(id ? "Hotel updated." : "Hotel added.", false);
    resetForm();
    loadHotels();
  } catch (error) {
    showStatus("Could not reach the server.", true);
  }
});

async function deleteHotel(hotel) {
  if (!confirm(`Delete "${hotel.name}"?`)) return;

  try {
    const response = await fetch(`${API}/hotels/${hotel._id}`, { method: "DELETE" });
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      showStatus(result.error || "Could not delete the hotel.", true);
      return;
    }

    showStatus("Hotel deleted.", false);
    if (hotelIdField.value === hotel._id) resetForm();
    loadHotels();
  } catch (error) {
    showStatus("Could not reach the server.", true);
  }
}

cancelButton.addEventListener("click", () => {
  resetForm();
  showStatus("", false);
});

loadHotels();
