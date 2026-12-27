const express = require('express');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const Announcement = require('../models/announcement');
const Admin = require('../models/admins');
const fetchadmin = require('../middleware/fetchadmin');

const router = express.Router();

// GET /api/an/all - fetch latest announcements (public for logged-in student/admin views)
router.get('/all', async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ date: -1 }).limit(50);
    return res.json({ announcements, response: true });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: 'Server error', response: false });
  }
});

// POST /api/an/new - create a new announcement (admin only)
router.post(
  '/new',
  fetchadmin,
  [
    body('title', 'Title must be at least 3 characters').trim().isLength({ min: 3 }),
    body('message', 'Message must be at least 5 characters').trim().isLength({ min: 5 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, response: false });
    }
    try {
      const admin = await Admin.findById(req.user);
      if (!admin || admin.role !== 'admin') {
        return res.status(401).json({ message: 'Access denied', response: false });
      }
      const allowedCategories = ['General', 'Mess', 'Event', 'Urgent', 'Maintenance'];
      const category = allowedCategories.includes(req.body.category) ? req.body.category : 'General';
      const announcement = await Announcement.create({
        title: req.body.title,
        message: req.body.message,
        category,
        createdBy: req.user,
      });
      return res.status(201).json({
        announcement,
        message: 'Announcement posted successfully!',
        response: true,
      });
    } catch (error) {
      console.log(error.message);
      return res.status(500).json({ message: 'Server error', response: false });
    }
  }
);

// DELETE /api/an/:id - delete an announcement (admin only)
router.delete('/:id', fetchadmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid announcement ID', response: false });
    }
    const admin = await Admin.findById(req.user);
    if (!admin || admin.role !== 'admin') {
      return res.status(401).json({ message: 'Access denied', response: false });
    }
    const deleted = await Announcement.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Announcement not found', response: false });
    }
    return res.json({ message: 'Announcement deleted.', response: true });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: 'Server error', response: false });
  }
});

module.exports = router;
