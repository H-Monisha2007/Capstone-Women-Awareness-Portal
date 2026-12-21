
const mongoose = require('mongoose');

const CATEGORIES = [
  "Women's Rights",
  'Government Schemes',
  'Helplines',
  'Support Organizations'
];

const isValidContactNumber = value => {
  if (typeof value !== 'string') return false;
  return /^(?:\+91 ?)?[6-9]\d{9}$/.test(value.trim());
};
const isValidHelplineNumber = value => {
  if (typeof value !== 'string') return false;
  return /^\d{2,8}$/.test(value.trim());
};

const isSafePlainText = value =>
  typeof value === 'string' && !/[<>]/.test(value);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const isValidEmail = value =>
  typeof value === 'string' &&
  value.length <= 254 &&
  EMAIL_PATTERN.test(value);

const isValidWebsiteLink = value => {
  if (value === undefined || value === null || value === '') return true;
  if (typeof value !== 'string' || value.length > 2048 || /\s/.test(value)) {
    return false;
  }

  try {
    const url = new URL(value);
    return (
      ['http:', 'https:'].includes(url.protocol) &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
};

const schema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required.'],
    trim: true,
    minlength: [3, 'Title must contain at least 3 characters.'],
    maxlength: [150, 'Title cannot exceed 150 characters.'],
    validate: {
      validator: isSafePlainText,
      message: 'Title must not contain HTML markup.'
    }
  },

  category: {
    type: String,
    required: [true, 'Please select a valid resource category.'],
    enum: {
      values: CATEGORIES,
      message: 'Please select a valid resource category.'
    }
  },

  description: {
    type: String,
    required: [true, 'Description is required.'],
    trim: true,
    minlength: [20, 'Description must contain at least 20 characters.'],
    maxlength: [5000, 'Description cannot exceed 5000 characters.'],
    validate: {
      validator: isSafePlainText,
      message: 'Description must not contain HTML markup.'
    }
  },

  contactNumber: {
  type: String,
  trim: true,
  maxlength: 20,
  set: value => {
    if (typeof value !== 'string') return value;

    const cleaned = value.trim();

    if (/^\+91 ?[6-9]\d{9}$/.test(cleaned)) {
      return `+91 ${cleaned.replace(/^\+91 ?/, '')}`;
    }

    return cleaned;
  },
  validate: {
    validator: value =>
      value === undefined || value === '' || isValidContactNumber(value),
    message: 'Enter a valid 10-digit Indian mobile number, optionally with +91.'
  }
},

  helplineNumber: {
    type: String,
    trim: true,
    maxlength: 8,
    validate: {
      validator: value => value === undefined || value === '' || isValidHelplineNumber(value),
      message: 'Enter a helpline number containing 2–8 digits.'
    }
  },

  email: {
    type: String,
    trim: true,
    lowercase: true,
    maxlength: 254,
    default: undefined,
    validate: {
      validator: value => value === undefined || value === '' || isValidEmail(value),
      message: 'Please enter a valid email address.'
    }
  },

  websiteLink: {
    type: String,
    trim: true,
    maxlength: 2048,
    default: undefined,
    validate: {
      validator: isValidWebsiteLink,
      message: 'Please enter a valid official website URL beginning with http:// or https://.'
    }
  },

  isVerified: {
    type: Boolean,
    default: false
  },

  dateAdded: {
    type: Date,
    default: Date.now,
    validate: {
      validator: value => value <= new Date(),
      message: 'Date Added cannot be in the future.'
    }
  }
}, {
  timestamps: true
});

module.exports = {
  Resource: mongoose.model('Resource', schema),
  CATEGORIES,
  isSafePlainText,
  isValidContactNumber,
  isValidHelplineNumber,
  isValidEmail,
  isValidWebsiteLink
};
