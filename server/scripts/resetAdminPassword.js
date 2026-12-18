require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const Admin = require('../models/Admin');

async function resetAdminPassword() {
  const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD || '');
  if (!email) throw new Error('ADMIN_EMAIL must be set before resetting an admin password.');
if (password.length < 8) throw new Error('ADMIN_PASSWORD must contain at least 8 characters.');
  await connectDB();
  const admin = await Admin.findOne({ email });
  if (!admin) throw new Error('No admin record matches ADMIN_EMAIL; no password was changed.');
  admin.password = await bcrypt.hash(password, 12);
  await admin.save();
  console.log(`Admin password updated for ${admin.email}.`);
}

resetAdminPassword()
  .catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
