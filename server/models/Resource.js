
const mongoose = require('mongoose');

const CATEGORIES = [
  "Women's Rights",
  'Government Schemes',
  'Helplines',
  'Support Organizations'
];

// Validate Indian mobile numbers and official helpline numbers
const isValidContactNumber = value => {
<<<<<<< HEAD
  if (!value || typeof value !== 'string') return false;

  const number = value.trim();

  // Official Indian helpline numbers
  const shortHelplines = ['181', '112', '1091', '1098', '1930'];

  if (shortHelplines.includes(number)) {
    return true;
  }

  // Accept 10-digit Indian mobile numbers with or without +91
  const mobilePattern = /^(?:\+91[\s-]?)?[6-9]\d{9}$/;

  return mobilePattern.test(number);
};

// Validate website URLs
const isValidWebsiteLink = value => {
  if (!value || typeof value !== 'string') return false;

  try {
    const url = new URL(value);

    return (
      ['http:', 'https:'].includes(url.protocol) &&
      Boolean(url.hostname)
    );
=======
  if (typeof value !== 'string') return false;
  return /^(?:\+91 ?)?[6-9]\d{9}$/.test(value);
};
const isValidHelplineNumber = value => typeof value === 'string' && /^\d{2,8}$/.test(value);
const isSafePlainText = value => typeof value === 'string' && !/[<>]/.test(value);
const EMAIL_PATTERN = /^[A-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z]{2,63}$/i;
const isValidEmail = value => typeof value === 'string'
  && value.length <= 254
  && EMAIL_PATTERN.test(value);
const isValidWebsiteLink = value => {
  if (value === '') return true;
  if (typeof value !== 'string' || value.length > 2048 || /\s/.test(value)) return false;
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol)
      && Boolean(url.hostname)
      && !url.username
      && !url.password;
>>>>>>> b61287b (Update resource management and helpline validation)
  } catch {
    return false;
  }
};

// Resource Schema
const schema = new mongoose.Schema({
<<<<<<< HEAD

  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 150
  },

  category: {
    type: String,
    required: true,
    enum: CATEGORIES
  },

  description: {
    type: String,
    required: true,
    trim: true,
    minlength: 20,
    maxlength: 5000
  },

  contactNumber: {
    type: String,
    required: [true, 'Contact Number is required'],
    trim: true,
    maxlength: 40,
    validate: {
      validator: isValidContactNumber,
      message: 'Enter a valid 10-digit Indian mobile number (optionally with +91) or an official helpline number'
    }
  },

  websiteLink: {
    type: String,
    required: [true, 'Website Link is required'],
    trim: true,
    validate: {
      validator: isValidWebsiteLink,
      message: 'Website Link must be a valid URL beginning with http:// or https://'
    }
  },

  isVerified: {
    type: Boolean,
    default: false
  },

  dateAdded: {
    type: Date,
    default: Date.now
  }

}, {
  timestamps: true
});

// Export model, categories and validation functions
module.exports = {
  Resource: mongoose.model('Resource', schema),
  CATEGORIES,
  isValidContactNumber,
=======
  title: { type: String, required: [true, 'Title is required.'], trim: true, minlength: [3, 'Title must contain at least 3 characters.'], maxlength: [150, 'Title cannot exceed 150 characters.'], validate: {
    validator: isSafePlainText,
    message: 'Title must not contain HTML markup'
  }},
  category: { type: String, required: [true, 'Please select a valid resource category.'], enum: { values: CATEGORIES, message: 'Please select a valid resource category.' } },
  description: { type: String, required: [true, 'Description is required.'], trim: true, minlength: [20, 'Description must contain at least 20 characters.'], maxlength: [5000, 'Description cannot exceed 5000 characters.'], validate: {
    validator: isSafePlainText,
    message: 'Description must not contain HTML markup'
  }},
  contactNumber: { type: String, trim: true, maxlength: 14, set: value => {
    if (typeof value !== 'string') return value;
    return value.trim().replace(/^\+91(?=\d)/, '+91 ');
  }, validate: {
    validator: value => value === '' || isValidContactNumber(value),
    message: 'Enter a valid 10-digit Indian mobile number, with or without the +91 country code.'
  }},
  helplineNumber: { type: String, trim: true, maxlength: 8, validate: {
    validator: value => value === '' || isValidHelplineNumber(value),
    message: 'Enter an official helpline number containing 2–8 digits.'
  }},
  email: { type: String, trim: true, lowercase: true, maxlength: 254, default: undefined, validate: {
    validator: value => value === undefined || value === '' || isValidEmail(value),
    message: 'Please enter a valid email address.'
  }},
  websiteLink: { type: String, trim: true, maxlength: 2048, default: undefined, validate: {
    validator: isValidWebsiteLink,
    message: 'Please enter a valid official website URL beginning with http:// or https://.'
  }},
  isVerified: { type: Boolean, default: false },
  dateAdded: { type: Date, default: Date.now, validate: {
    validator: value => value <= new Date(),
    message: 'Date Added cannot be in the future.'
  }}
}, { timestamps: true });
module.exports = {
  Resource: mongoose.model('Resource', schema),
  CATEGORIES,
  isSafePlainText,
  isValidContactNumber,
  isValidHelplineNumber,
  isValidEmail,
>>>>>>> b61287b (Update resource management and helpline validation)
  isValidWebsiteLink
};
