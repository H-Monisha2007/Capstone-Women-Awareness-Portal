const mongoose = require('mongoose');
const { Resource, CATEGORIES } = require('../models/Resource');
const RESOURCE_FIELDS = ['title', 'category', 'description', 'contactNumber', 'websiteLink'];

function validateResourceBody(body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return 'Resource data must be an object';
  const unexpected = Object.keys(body).filter(field => !RESOURCE_FIELDS.includes(field));
  if (unexpected.length) return `Unexpected resource field: ${unexpected.join(', ')}`;
  if (partial && !Object.keys(body).length) return 'At least one resource field is required';
  const nonTextField = Object.keys(body).find(field => typeof body[field] !== 'string');
  if (nonTextField) return `${nonTextField} must be plain text`;
  return null;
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
      const safe = req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.title = { $regex: safe, $options: 'i' };
    }
    const resources = await Resource.find(filter).sort({ dateAdded: -1 });
    res.json({ success: true, count: resources.length, resources });
  } catch (error) { next(error); }
};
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
