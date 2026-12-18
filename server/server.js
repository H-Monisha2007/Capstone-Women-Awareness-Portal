require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
if (!process.env.JWT_SECRET) { console.error('JWT_SECRET is missing; admin login cannot work without it.'); process.exit(1); }
const app = express();
const allowedOrigins = new Set((process.env.CLIENT_URL || '').split(',').map(origin => origin.trim()).filter(Boolean));
console.log('Allowed CORS origins:', [...allowedOrigins]);
if (process.env.NODE_ENV !== 'production') {
  allowedOrigins.add('http://localhost:5173');
  allowedOrigins.add('http://127.0.0.1:5173');
}
app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || allowedOrigins.has(origin));
  }
}));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (req, res) => res.json({ success: true, message: 'Women Awareness Portal API is running' }));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/resources', require('./routes/resourceRoutes'));
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));
app.use(require('./middleware/errorHandler'));
const port = process.env.PORT || 5000;
connectDB().then(() => app.listen(port, () => console.log(`Server running on port ${port}`)))
  .catch(err => { console.error('Database connection failed:', err.message); process.exit(1); });
