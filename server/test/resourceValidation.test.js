const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  Resource,
  CATEGORIES,
  isSafePlainText,
  isValidContactNumber,
  isValidHelplineNumber,
  isValidEmail,
  isValidWebsiteLink
} = require('../models/Resource');
const { validateResourceBody } = require('../controllers/resourceController');

describe('resource contact validation', () => {
  it('accepts Indian mobile formats with optional +91 prefix', () => {
    for (const number of ['9876543210', '+91 9876543210', '+919876543210']) {
      assert.equal(isValidContactNumber(number), true, number);
    }
  });

  it('rejects invalid lengths and unsupported characters', () => {
    for (const number of ['987654321', '1234567890', '+1 9876543210', '98765-43210', '+91-9876543210', '+91--9876543210', 'call112', '1122']) {
      assert.equal(isValidContactNumber(number), false, number);
    }
  });

  it('accepts only numeric helpline codes from two through eight digits', () => {
    for (const number of ['12', '181', '112', '1098', '1930', '15100', '12345678']) {
      assert.equal(isValidHelplineNumber(number), true, number);
    }
    for (const number of ['1', '123456789', 'ABC123', '12 3', '12-3', '']) {
      assert.equal(isValidHelplineNumber(number), false, number);
    }
  });

  it('validates emails and only permits HTTP(S) website links', () => {
    assert.equal(isValidEmail('womenhelp@example.gov.in'), true);
    assert.equal(isValidEmail('invalid@'), false);
    assert.equal(isValidWebsiteLink('https://example.org/path'), true);
    assert.equal(isValidWebsiteLink('javascript:alert(1)'), false);
    assert.equal(isValidWebsiteLink('ftp://example.org'), false);
    assert.equal(isValidWebsiteLink('https://example .org'), false);
    assert.equal(isValidWebsiteLink(''), true);
    assert.equal(isValidWebsiteLink(`https://${'a'.repeat(2048)}.org`), false);
    assert.equal(isSafePlainText('<script>alert(1)</script>'), false);
  });

  it('normalizes contact data and retains legacy records missing optional fields', () => {
    const resource = new Resource({
      title: 'Sample resource',
      category: "Women's Rights",
      description: 'A sufficiently long description for schema normalization.',
      websiteLink: 'https://example.org',
      email: '  WomenHelp@Example.Gov.in  ',
      contactNumber: '+919876543210',
      helplineNumber: ' 15100 '
    });
    assert.equal(resource.email, 'womenhelp@example.gov.in');
    assert.equal(resource.contactNumber, '+91 9876543210');
    assert.equal(resource.helplineNumber, '15100');
    assert.equal(resource.validateSync(), undefined);
    const legacyResource = new Resource({
      title: 'Legacy resource',
      category: "Women's Rights",
      description: 'A sufficiently long description for a legacy record.',
      websiteLink: 'https://example.org'
    });
    assert.equal(legacyResource.email, undefined);
    assert.equal(legacyResource.helplineNumber, undefined);
    assert.equal(legacyResource.validateSync(), undefined);

    const emptyOptionalPhones = new Resource({
      title: 'No phone details',
      category: CATEGORIES[0],
      description: 'This resource has no published phone details.',
      contactNumber: '',
      helplineNumber: ''
    });
    assert.equal(emptyOptionalPhones.validateSync(), undefined);
  });

  it('rejects invalid values through the Mongoose schema', () => {
    const resource = new Resource({
      title: 'Invalid resource',
      category: "Women's Rights",
      description: 'A sufficiently long description for schema validation.',
      contactNumber: '1234567890',
      helplineNumber: '123456789',
      email: 'not-an-email',
      websiteLink: 'javascript:alert(1)'
    });
    const error = resource.validateSync();
    assert.ok(error.errors.contactNumber);
    assert.ok(error.errors.helplineNumber);
    assert.ok(error.errors.email);
    assert.ok(error.errors.websiteLink);
  });

  it('rejects future dates and markup in model fields', () => {
    const futureDate = new Resource({
      title: 'Future resource',
      category: CATEGORIES[0],
      description: 'A sufficiently long description for schema validation.',
      dateAdded: new Date(Date.now() + 60_000)
    }).validateSync();
    assert.ok(futureDate.errors.dateAdded);

    const markup = new Resource({
      title: '<script>bad</script>',
      category: CATEGORIES[0],
      description: '<img src=x onerror=alert(1)>',
      websiteLink: 'https://example.org'
    }).validateSync();
    assert.ok(markup.errors.title);
    assert.ok(markup.errors.description);
  });

  it('enforces schema boundaries and permits an unavailable optional website', () => {
    const valid = new Resource({
      title: 'a'.repeat(150),
      category: CATEGORIES[0],
      description: 'x'.repeat(5000),
      websiteLink: `https://example.org/${'a'.repeat(2028)}`
    });
    assert.equal(valid.websiteLink.length, 2048);
    assert.equal(valid.validateSync(), undefined);

    const invalidTitle = new Resource({
      title: 'a'.repeat(151),
      category: CATEGORIES[0],
      description: 'x'.repeat(20)
    }).validateSync();
    assert.ok(invalidTitle.errors.title);

    const invalidDescription = new Resource({
      title: 'Valid title',
      category: CATEGORIES[0],
      description: 'x'.repeat(19)
    }).validateSync();
    assert.ok(invalidDescription.errors.description);

    const invalidCategory = new Resource({
      title: 'Valid title',
      category: 'Other',
      description: 'x'.repeat(20)
    }).validateSync();
    assert.ok(invalidCategory.errors.category);

    const invalidWebsite = new Resource({
      title: 'Valid title',
      category: CATEGORIES[0],
      description: 'x'.repeat(20),
      websiteLink: `https://example.org/${'a'.repeat(2029)}`
    }).validateSync();
    assert.ok(invalidWebsite.errors.websiteLink);
  });

  it('validates API payload fields and permits optional contact details and website', () => {
    const validResource = {
      title: 'Valid title',
      category: CATEGORIES[0],
      description: 'A sufficiently long description for API validation.'
    };
    assert.equal(validateResourceBody(validResource), null);
    assert.equal(validateResourceBody({ ...validResource, contactNumber: '' }), null);
    assert.equal(validateResourceBody({ ...validResource, contactNumber: '+91 9876543210', helplineNumber: '15100' }), null);
    assert.equal(validateResourceBody({ ...validResource, contactNumber: ' +919876543210 ', helplineNumber: ' 181 ' }), null);
    assert.equal(validateResourceBody({ ...validResource, helplineNumber: '' }), null);
    assert.equal(validateResourceBody({ ...validResource, websiteLink: '' }), null);
    assert.equal(validateResourceBody({ ...validResource, isVerified: true }), 'Unexpected resource field: isVerified');
    assert.equal(validateResourceBody({ ...validResource, title: '<b>Title</b>' }), 'Title must not contain HTML markup.');
    assert.equal(validateResourceBody({ ...validResource, category: 'Other' }), 'Please select a valid resource category.');
    assert.equal(validateResourceBody({ ...validResource, contactNumber: '1234567890' }), 'Enter a valid 10-digit Indian mobile number, with or without the +91 country code.');
    assert.equal(validateResourceBody({ ...validResource, contactNumber: '+91-9876543210' }), 'Enter a valid 10-digit Indian mobile number, with or without the +91 country code.');
    assert.equal(validateResourceBody({ ...validResource, helplineNumber: '1' }), 'Enter an official helpline number containing 2–8 digits.');
    assert.equal(validateResourceBody({ ...validResource, helplineNumber: '123456789' }), 'Enter an official helpline number containing 2–8 digits.');
    assert.equal(validateResourceBody({ ...validResource, helplineNumber: 'ABC123' }), 'Enter an official helpline number containing 2–8 digits.');
    assert.equal(validateResourceBody({ ...validResource, email: 'bad@' }), 'Please enter a valid email address.');
    assert.equal(validateResourceBody({ ...validResource, websiteLink: 'javascript:alert(1)' }), 'Please enter a valid official website URL beginning with http:// or https://.');
  });
});
