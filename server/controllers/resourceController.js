const mongoose = require('mongoose');
const {
  Resource,
  CATEGORIES,
  isSafePlainText,
  isValidContactNumber,
  isValidHelplineNumber,
  isValidEmail,
  isValidWebsiteLink
} = require('../models/Resource');
const RESOURCE_FIELDS = ['title', 'category', 'description', 'contactNumber', 'helplineNumber', 'email', 'websiteLink'];
const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function validateResourceBody(body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return 'Resource data must be an object';
  const unexpected = Object.keys(body).filter(field => !RESOURCE_FIELDS.includes(field));
  if (unexpected.length) return `Unexpected resource field: ${unexpected.join(', ')}`;
  if (partial && !Object.keys(body).length) return 'At least one resource field is required';
  const nonTextField = Object.keys(body).find(field => typeof body[field] !== 'string');
  if (nonTextField) return `${nonTextField} must be plain text`;

  const supplied = field => Object.prototype.hasOwnProperty.call(body, field);
  if ((!partial || supplied('title')) && !body.title?.trim()) return 'Title is required.';
  if (supplied('title') || !partial) {
    const title = body.title.trim();
    if (title.length < 3) return 'Title must contain at least 3 characters.';
    if (title.length > 150) return 'Title cannot exceed 150 characters.';
    if (!isSafePlainText(title)) return 'Title must not contain HTML markup.';
  }
  if ((!partial || supplied('category')) && !CATEGORIES.includes(body.category)) {
    return 'Please select a valid resource category.';
  }
  if ((!partial || supplied('description')) && !body.description?.trim()) return 'Description is required.';
  if (supplied('description') || !partial) {
    const description = body.description.trim();
    if (description.length < 20) return 'Description must contain at least 20 characters.';
    if (description.length > 5000) return 'Description cannot exceed 5000 characters.';
    if (!isSafePlainText(description)) return 'Description must not contain HTML markup.';
  }
  if (supplied('contactNumber') && body.contactNumber.trim() && !isValidContactNumber(body.contactNumber.trim())) {
    return 'Enter a valid 10-digit Indian mobile number, with or without the +91 country code.';
  }
  if (supplied('helplineNumber') && body.helplineNumber.trim() && !isValidHelplineNumber(body.helplineNumber.trim())) {
    return 'Enter an official helpline number containing 2–8 digits.';
  }
  if (supplied('email') && body.email.trim() && !isValidEmail(body.email.trim())) {
    return 'Please enter a valid email address.';
  }
  if (supplied('websiteLink') && body.websiteLink.trim() && !isValidWebsiteLink(body.websiteLink.trim())) {
    return 'Please enter a valid official website URL beginning with http:// or https://.';
  }
  return null;
}

async function findDuplicateResource(title, category, excludeId) {
  const filter = {
    title: { $regex: `^${escapeRegex(title.trim())}$`, $options: 'i' },
    category
  };
  if (excludeId) filter._id = { $ne: excludeId };
  return Resource.findOne(filter).select('_id');
}

exports.getResources = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.category && !CATEGORIES.includes(req.query.category)) {
      return res.status(400).json({ success: false, message: 'Invalid category selection' });
    }
    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) {
      if (typeof req.query.search !== 'string') return res.status(400).json({ success: false, message: 'Search must be plain text' });
      const safe = escapeRegex(req.query.search.trim());
      filter.$or = ['title', 'description', 'contactNumber', 'helplineNumber', 'email', 'websiteLink']
        .map(field => ({ [field]: { $regex: safe, $options: 'i' } }));
    }
    const resources = await Resource.find(filter).sort({ dateAdded: -1 });
    res.json({ success: true, count: resources.length, resources });
  } catch (error) { next(error); }
};
exports.validateResourceBody = validateResourceBody;
exports.getResource = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid resource ID' });
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
    res.json({ success: true, resource });
  } catch (error) { next(error); }
};
exports.createResource = async (req, res, next) => {
  try {
    const invalidBody = validateResourceBody(req.body);
    if (invalidBody) return res.status(400).json({ success: false, message: invalidBody });
    if (await findDuplicateResource(req.body.title, req.body.category)) {
      return res.status(409).json({ success: false, message: 'A resource with this title already exists in this category.' });
    }
    const resource = await Resource.create(req.body);
    res.status(201).json({ success: true, message: 'Resource created and awaiting verification', resource });
  }
  catch (error) { next(error); }
};
exports.updateResource = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid resource ID' });
    const invalidBody = validateResourceBody(req.body, true);
    if (invalidBody) return res.status(400).json({ success: false, message: invalidBody });
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
    RESOURCE_FIELDS.forEach(field => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) resource[field] = req.body[field];
    });
    if (await findDuplicateResource(resource.title, resource.category, resource._id)) {
      return res.status(409).json({ success: false, message: 'A resource with this title already exists in this category.' });
    }
    await resource.save();
    res.json({ success: true, message: 'Resource updated', resource });
  } catch (error) { next(error); }
};
exports.setVerification = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid resource ID' });
    if (!req.body || typeof req.body.isVerified !== 'boolean' || Object.keys(req.body).length !== 1) {
      return res.status(400).json({ success: false, message: 'isVerified must be a Boolean value' });
    }
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
    resource.isVerified = req.body.isVerified;
    await resource.save({ validateModifiedOnly: true });
    res.json({
      success: true,
      message: resource.isVerified ? 'Resource marked as verified' : 'Resource marked as needing review',
      resource
    });
  } catch (error) { next(error); }
};
exports.deleteResource = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid resource ID' });
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found' });
    res.json({ success: true, message: 'Resource deleted' });
  } catch (error) { next(error); }
};
