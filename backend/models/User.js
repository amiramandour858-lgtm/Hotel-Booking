const mongoose = require("mongoose");
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, unique: true,
    maxlength: 254, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  phone: { type: String, required: true, match: /^01[0125]\d{8}$/ },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["guest","admin"], default: "guest" }
});
module.exports = mongoose.model("User", schema);
