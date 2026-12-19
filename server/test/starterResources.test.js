const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { Resource, CATEGORIES, isValidContactNumber, isValidHelplineNumber, isValidEmail, isValidWebsiteLink } = require('../models/Resource');
const { starter } = require('../scripts/seed');

describe('starter resources', () => {
  it('includes at least ten unique resources in each existing category', () => {
    const counts = Object.fromEntries(CATEGORIES.map(category => [category, 0]));
    const keys = new Set();

    for (const resource of starter) {
      counts[resource.category] += 1;
      const key = `${resource.category}:${resource.title.trim().toLowerCase()}`;
      assert.equal(keys.has(key), false, `duplicate resource: ${key}`);
      keys.add(key);
    }

    for (const category of CATEGORIES) assert.ok(counts[category] >= 10, `${category} has fewer than ten resources`);
  });

  it('contains valid, unverified resource data without fabricated contact requirements', () => {
    for (const entry of starter) {
      assert.ok(entry.description.length >= 20, entry.title);
      assert.equal(isValidWebsiteLink(entry.websiteLink), true, entry.websiteLink);
      if (entry.contactNumber) assert.equal(isValidContactNumber(entry.contactNumber), true, entry.title);
      if (entry.helplineNumber) assert.equal(isValidHelplineNumber(entry.helplineNumber), true, entry.title);
      if (entry.email) assert.equal(isValidEmail(entry.email), true, entry.email);

      const resource = new Resource(entry);
      assert.equal(resource.isVerified, false, entry.title);
      assert.equal(resource.validateSync(), undefined, entry.title);
    }
  });
});
