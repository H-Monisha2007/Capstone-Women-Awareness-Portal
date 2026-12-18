const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
module.exports = async function requireAdmin(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ success: false, message: 'Admin login required' });
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const admin = await Admin.findById(payload.id).select('_id name email role');
    if (!admin || admin.role !== 'admin') return res.status(401).json({ success: false, message: 'Invalid admin session' });
    req.admin = admin;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};
