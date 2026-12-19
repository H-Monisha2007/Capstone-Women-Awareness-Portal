const LEGACY_HELPLINE_CODES = new Set(['112', '181', '1091', '1098', '1930', '14490']);
const EMAIL_PATTERN = /^[A-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?\.)+[A-Z]{2,63}$/i;

export function isValidContactNumber(value) {
  if (typeof value !== 'string') return false;
  return /^(?:\+91 ?)?[6-9]\d{9}$/.test(value);
}

export function isValidHelplineNumber(value) {
  return typeof value === 'string' && /^\d{2,8}$/.test(value);
}

export function getResourceContactFields(resource) {
  const legacyHelpline = !resource.helplineNumber && LEGACY_HELPLINE_CODES.has(resource.contactNumber);
  return {
    contactNumber: legacyHelpline ? '' : resource.contactNumber || '',
    helplineNumber: resource.helplineNumber || (legacyHelpline ? resource.contactNumber : '')
  };
}

export function isSafePlainText(value) {
  return typeof value === 'string' && !/[<>]/.test(value);
}

export function isValidEmail(value) {
  return typeof value === 'string' && value.length <= 254 && EMAIL_PATTERN.test(value);
}

export function isValidWebsiteLink(value) {
  if (value === '') return true;
  if (typeof value !== 'string' || value.length > 2048 || /\s/.test(value)) return false;
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol)
      && Boolean(url.hostname)
      && !url.username
      && !url.password;
  } catch {
    return false;
  }
}

export function getResourceFieldError(field, value, categories) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (field === 'title') {
    if (!text) return 'Title is required.';
    if (text.length < 3) return 'Title must contain at least 3 characters.';
    if (text.length > 150) return 'Title cannot exceed 150 characters.';
    if (!isSafePlainText(text)) return 'Title must not contain HTML markup.';
  }
  if (field === 'category' && !categories.includes(value)) return 'Please select a valid resource category.';
  if (field === 'description') {
    if (!text) return 'Description is required.';
    if (text.length < 20) return 'Description must contain at least 20 characters.';
    if (text.length > 5000) return 'Description cannot exceed 5000 characters.';
    if (!isSafePlainText(text)) return 'Description must not contain HTML markup.';
  }
  if (field === 'contactNumber' && text && !isValidContactNumber(text)) {
    return 'Enter a valid 10-digit Indian mobile number, with or without the +91 country code.';
  }
  if (field === 'helplineNumber' && text && !isValidHelplineNumber(text)) {
    return 'Enter an official helpline number containing 2–8 digits.';
  }
  if (field === 'email' && text && !isValidEmail(text)) return 'Please enter a valid email address.';
  if (field === 'websiteLink' && text && !isValidWebsiteLink(text)) {
    return 'Please enter a valid official website URL beginning with http:// or https://.';
  }
  return '';
}

export function formatContactNumber(value) {
  if (!value) return '';
  const compact = value.trim().replace(/[ -]/g, '');
  const countryCode = compact.startsWith('+91');
  const digits = countryCode ? compact.slice(3) : compact;
  if (!/^\d{10}$/.test(digits)) return value;
  const formatted = `${digits.slice(0, 5)} ${digits.slice(5)}`;
  return countryCode ? `+91 ${formatted}` : formatted;
}

export function contactNumberHref(value) {
  return `tel:${value.replace(/[ -]/g, '')}`;
}
