const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email'] },
  password: { type: String, required: true, minlength: 8, select: false },
  role: { type: String, enum: ['admin'], default: 'admin', required: true }
}, { timestamps: true });
module.exports = mongoose.model('Admin', schema);
