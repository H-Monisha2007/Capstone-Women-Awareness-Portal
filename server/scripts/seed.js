require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const Admin = require('../models/Admin');
const { Resource, isValidContactNumber } = require('../models/Resource');

const starter = [
 { title:'National Commission for Women', category:"Women's Rights", description:'The National Commission for Women reviews constitutional and legal safeguards for women, recommends remedial measures and provides an official channel for complaint-related information. Visit the official website for current procedures and services.', websiteLink:'https://ncw.nic.in/' },
 { title:'National Legal Services Authority', category:"Women's Rights", description:'The National Legal Services Authority coordinates free legal services for eligible people and supports access to justice. Check the official portal or your State Legal Services Authority for eligibility and current assistance procedures.', websiteLink:'https://nalsa.gov.in/' },
 { title:'Mission Shakti', category:'Government Schemes', description:'Mission Shakti is an umbrella programme of the Ministry of Women and Child Development focused on women’s safety, security and empowerment. Consult the ministry website for current scheme components and implementation details.', websiteLink:'https://www.wcd.gov.in/' },
 { title:'Pradhan Mantri Matru Vandana Yojana', category:'Government Schemes', description:'Pradhan Mantri Matru Vandana Yojana is a maternity benefit programme. Eligibility, benefit conditions and application procedures may change; check the official government portal for the latest details.', websiteLink:'https://pmmvy.wcd.gov.in/' },
 { title:'Women Helpline information', category:'Helplines', description:'The Women Helpline initiative is intended to provide support and referral assistance to women affected by violence. Confirm the currently operating number and availability for your state on the official government website before relying on it.', websiteLink:'https://www.wcd.gov.in/' },
 { title:'Emergency Response Support System', category:'Helplines', description:'The Government of India Emergency Response Support System provides a single emergency access number. Confirm service availability and local instructions through the official ERSS portal.', contactNumber:'112', websiteLink:'https://112.gov.in/' },
 { title:'One Stop Centre Scheme', category:'Support Organizations', description:'One Stop Centres provide integrated support to women affected by violence, including access to medical, legal, psychological and temporary shelter-related support as available locally. Check the official ministry portal for centre details.', websiteLink:'https://www.wcd.gov.in/' },
 { title:'National Commission for Women complaint support', category:'Support Organizations', description:'The National Commission for Women provides an official channel for women to submit complaints and seek information about available redressal processes. Review the official website for current procedures and contact options.', websiteLink:'https://ncw.nic.in/' }
];

(async () => {
  try {
    const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const password = String(process.env.ADMIN_PASSWORD || '');
    if (!email) throw new Error('ADMIN_EMAIL must be set before seeding.');
    await connectDB();
    if (!await Admin.findOne({ email })) {
    if (password.length < 8) throw new Error('ADMIN_PASSWORD must contain at least 8 characters.');      await Admin.create({ name: process.env.ADMIN_NAME || 'Portal Administrator', email, password: await bcrypt.hash(password, 12), role:'admin' });
      console.log(`Admin created: ${email}`);
    } else console.log(`Admin already exists: ${email}. The password was NOT changed; run "npm run reset-admin" to set it from ADMIN_PASSWORD.`);
    for (const item of starter) {
      if (!item.contactNumber || !isValidContactNumber(item.contactNumber)) {
        console.warn(`Skipped starter resource "${item.title}": add a valid verified contact number before seeding it.`);
        continue;
      }
      if (!await Resource.findOne({ title:item.title })) await Resource.create(item);
    }
    console.log('Complete starter resources checked. Existing records preserved; incomplete entries were skipped.');
  } catch (err) { console.error(err); process.exitCode = 1; }
  finally { await mongoose.disconnect(); }
})();
