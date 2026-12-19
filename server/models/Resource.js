const mongoose = require('mongoose');
const CATEGORIES = ["Women's Rights", 'Government Schemes', 'Helplines', 'Support Organizations'];
const isValidContactNumber = value => {
  if (!value) return false;

  const digits = value.replace(/\D/g, '').length;

  // Accept Indian short helpline numbers
  const shortHelplines = ['181', '112', '1091', '1098', '1930'];

  if (shortHelplines.includes(digits.toString()) && value.trim() === digits.toString()) {
    return true;
  }

  if (!/^\+?[0-9](?:[0-9\s().-]*[0-9])$/.test(value)) {
    return false;
  }

  if (digits < 7 || digits > 15) return false;

  let openParenthesis = false;

  for (const character of value) {
    if (character === '(') {
      if (openParenthesis) return false;
      openParenthesis = true;
    } else if (character === ')') {
      if (!openParenthesis) return false;
      openParenthesis = false;
    }
  }

  return !openParenthesis;
};
const isValidWebsiteLink = value => {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) && Boolean(url.hostname);
  } catch {
    return false;
  }
};
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 150 },
  category: { type: String, required: true, enum: CATEGORIES },
  description: { type: String, required: true, trim: true, minlength: 20, maxlength: 5000 },
  contactNumber: { type: String, required: [true, 'Contact Number is required'], trim: true, maxlength: 40, validate: {
    validator: isValidContactNumber,
    message: 'Contact Number must contain 7-15 digits and use only valid phone formatting'
  }},
  websiteLink: { type: String, required: [true, 'Website Link is required'], trim: true, validate: {
    validator: isValidWebsiteLink,
    message: 'Website Link must be a valid URL beginning with http:// or https://'
  }},
  isVerified: { type: Boolean, default: false },
  dateAdded: { type: Date, default: Date.now }
}, { timestamps: true });
module.exports = { Resource: mongoose.model('Resource', schema), CATEGORIES, isValidContactNumber, isValidWebsiteLink };
