const mongoose = require('mongoose');
const CATEGORIES = ["Women's Rights", 'Government Schemes', 'Helplines', 'Support Organizations'];

const isValidContactNumber = value => {
  if (!value || typeof value !== 'string') return false;

  const number = value.trim();

  // Official Indian emergency and support helplines
  const shortHelplines = ['181', '112', '1091', '1098', '1930'];

  if (shortHelplines.includes(number)) {
    return true;
  }

  // Accept Indian mobile numbers with or without +91
  const mobilePattern = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;

  return mobilePattern.test(number);
};

const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 150 },
  category: { type: String, required: true, enum: CATEGORIES },
  description: { type: String, required: true, trim: true, minlength: 20, maxlength: 5000 },
  contactNumber: { type: String, required: [true, 'Contact Number is required'], trim: true, maxlength: 40, validate: {
    validator: isValidContactNumber,
    message: 'Enter a valid 10-digit Indian mobile number (optionally with +91) or an official helpline number'
  }},
  websiteLink: { type: String, required: [true, 'Website Link is required'], trim: true, validate: {
    validator: isValidWebsiteLink,
    message: 'Website Link must be a valid URL beginning with http:// or https://'
  }},
  isVerified: { type: Boolean, default: false },
  dateAdded: { type: Date, default: Date.now }
}, { timestamps: true });
module.exports = { Resource: mongoose.model('Resource', schema), CATEGORIES, isValidContactNumber, isValidWebsiteLink };
