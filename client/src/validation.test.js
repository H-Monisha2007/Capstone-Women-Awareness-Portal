import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { contactNumberHref, formatContactNumber, getResourceContactFields, getResourceFieldError, isSafePlainText, isValidContactNumber, isValidEmail, isValidHelplineNumber, isValidWebsiteLink } from './validation.js';

describe('contact number validation', () => {
  it('accepts Indian mobile numbers with optional +91 prefix', () => {
    for (const number of ['9876543210', '+91 9876543210', '+919876543210']) {
      assert.equal(isValidContactNumber(number), true, number);
    }
  });

  it('rejects invalid lengths, unsupported symbols and non-Indian mobile numbers', () => {
    for (const number of ['987654321', '1234567890', '+1 9876543210', '98765-43210', '+91-9876543210', '+91--9876543210', 'call112', '1122', '']) {
      assert.equal(isValidContactNumber(number), false, number);
    }
  });

  it('accepts optional helpline numbers containing two through eight digits only', () => {
    for (const number of ['12', '181', '112', '1098', '1930', '15100', '12345678']) {
      assert.equal(isValidHelplineNumber(number), true, number);
      assert.equal(getResourceFieldError('helplineNumber', number, []), '');
    }
    for (const number of ['1', '123456789', 'ABC123', '12 3', '12-3']) {
      assert.equal(isValidHelplineNumber(number), false, number);
      assert.equal(getResourceFieldError('helplineNumber', number, []), 'Enter an official helpline number containing 2–8 digits.');
    }
    assert.equal(getResourceFieldError('helplineNumber', '', []), '');
    assert.equal(getResourceFieldError('contactNumber', '', []), '');
  });

  it('formats numbers for display and telephone links', () => {
    assert.equal(formatContactNumber('+919876543210'), '+91 98765 43210');
    assert.equal(formatContactNumber('9876543210'), '98765 43210');
    assert.equal(contactNumberHref('+91 98765 43210'), 'tel:+919876543210');
  });

  it('keeps older short helpline records visible and moves them into the separate edit field', () => {
    assert.deepEqual(getResourceContactFields({ contactNumber: '181' }), {
      contactNumber: '',
      helplineNumber: '181'
    });
    assert.deepEqual(getResourceContactFields({ contactNumber: '9876543210' }), {
      contactNumber: '9876543210',
      helplineNumber: ''
    });
  });
});

describe('email and website validation', () => {
  it('accepts valid email addresses and rejects malformed addresses', () => {
    for (const email of ['support@example.org', 'womenhelp@example.gov.in', 'contact@example.com']) {
      assert.equal(isValidEmail(email), true, email);
    }
    const maxLengthEmail = `a@${['a'.repeat(63), 'b'.repeat(63), 'c'.repeat(63), 'd'.repeat(60)].join('.')}`;
    assert.equal(maxLengthEmail.length, 254);
    assert.equal(isValidEmail(maxLengthEmail), true);
    assert.equal(isValidEmail(`${maxLengthEmail}x`), false);
    for (const email of ['support@', 'bad email@example.org', 'a..b@example.org', 'name@example', '']) {
      assert.equal(isValidEmail(email), false, email);
    }
  });

  it('accepts only safe HTTP and HTTPS website URLs', () => {
    assert.equal(isValidWebsiteLink('https://example.org/path'), true);
    assert.equal(isValidWebsiteLink('http://example.org'), true);
    assert.equal(isValidWebsiteLink(''), true);
    const urlAtLimit = `https://example.org/${'a'.repeat(2028)}`;
    assert.equal(urlAtLimit.length, 2048);
    assert.equal(isValidWebsiteLink(urlAtLimit), true);
    for (const url of ['javascript:alert(1)', 'ftp://example.org', 'www.example.org', 'https://', 'https://example .org', 'https://user:pass@example.org', `https://${'a'.repeat(2048)}.org`]) {
      assert.equal(isValidWebsiteLink(url), false, url);
    }
  });

  it('applies matching resource field messages and rejects markup', () => {
    assert.equal(getResourceFieldError('title', '', []), 'Title is required.');
    assert.equal(getResourceFieldError('title', 'ab', []), 'Title must contain at least 3 characters.');
    assert.equal(getResourceFieldError('title', 'abc', []), '');
    assert.equal(getResourceFieldError('title', 'a'.repeat(150), []), '');
    assert.equal(getResourceFieldError('title', 'a'.repeat(151), []), 'Title cannot exceed 150 characters.');
    assert.equal(getResourceFieldError('title', '<script>alert(1)</script>', []), 'Title must not contain HTML markup.');
    assert.equal(getResourceFieldError('description', 'x'.repeat(19), []), 'Description must contain at least 20 characters.');
    assert.equal(getResourceFieldError('description', 'x'.repeat(20), []), '');
    assert.equal(getResourceFieldError('description', 'x'.repeat(5000), []), '');
    assert.equal(getResourceFieldError('description', 'x'.repeat(5001), []), 'Description cannot exceed 5000 characters.');
    assert.equal(isSafePlainText('<script>alert(1)</script>'), false);
    assert.equal(getResourceFieldError('email', '', []), '');
    assert.equal(getResourceFieldError('websiteLink', '', []), '');
    assert.equal(getResourceFieldError('contactNumber', '1234567890', []), 'Enter a valid 10-digit Indian mobile number, with or without the +91 country code.');
    const categories = ["Women's Rights", 'Government Schemes', 'Helplines', 'Support Organizations'];
    for (const category of categories) assert.equal(getResourceFieldError('category', category, categories), '');
    assert.equal(getResourceFieldError('category', 'Other', categories), 'Please select a valid resource category.');
  });
});
