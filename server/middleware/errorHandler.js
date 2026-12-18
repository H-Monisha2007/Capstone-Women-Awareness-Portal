module.exports = (err, req, res, next) => {
  console.error(err);
  if (err.name === 'ValidationError') return res.status(400).json({ success: false, message: Object.values(err.errors).map(e => e.message).join(', ') });
  if (err.code === 11000) return res.status(409).json({ success: false, message: 'Email already exists' });
  if (err.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid ID or value' });
  res.status(500).json({ success: false, message: 'Server error' });
};
