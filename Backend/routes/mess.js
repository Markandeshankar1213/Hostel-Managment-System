const express = require('express');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const MessBill = require('../models/messbill');
const Admin = require('../models/admins');
const User = require('../models/user');
const Room = require('../models/room');
const fetchuser = require('../middleware/fetchuser');
const fetchadmin = require('../middleware/fetchadmin');

const router = express.Router();

const toNumber = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : 0;
};

const formatBill = (doc, fallback = {}) => {
  const total = toNumber(doc ? doc.total : fallback.total);
  const used = toNumber(doc ? doc.used : fallback.used);
  const last = toNumber(doc ? doc.last : fallback.last);
  const left = Math.max(0, total - used);
  return {
    _id: doc ? doc._id : null,
    user: doc ? doc.user : fallback.user,
    name: doc ? doc.name : fallback.name,
    room: doc ? doc.room : String(fallback.room || ''),
    total,
    used,
    last,
    left,
    status: doc ? doc.status || 'Active' : 'Active',
    activeFrom: doc && doc.activeFrom ? doc.activeFrom : null,
    updatedAt: doc && doc.updatedAt ? doc.updatedAt : null,
  };
};

// GET /api/m/mybill - logged-in student's mess bill
router.get('/mybill', fetchuser, async (req, res) => {
  try {
    const [userDoc, roomDoc, billDoc] = await Promise.all([
      User.findById(req.user).select('name'),
      Room.findOne({ user: req.user }),
      MessBill.findOne({ user: req.user }),
    ]);

    if (!userDoc) {
      return res.status(404).json({ message: 'User not found', response: false });
    }

    const bill = formatBill(billDoc, {
      user: req.user,
      name: userDoc.name,
      room: roomDoc ? roomDoc.room_no : '',
      total: 0,
      used: 0,
      last: 0,
    });

    return res.json({ bill, response: true });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: 'Server error', response: false });
  }
});

// GET /api/m/all - all room-allocated students with their mess bills (admin only)
router.get('/all', fetchadmin, async (req, res) => {
  try {
    const admin = await Admin.findById(req.user);
    if (!admin || admin.role !== 'admin') {
      return res.status(401).json({ message: 'Access denied', response: false });
    }

    const [rooms, bills] = await Promise.all([
      Room.find().sort({ room_no: 1 }),
      MessBill.find(),
    ]);

    const billByUser = new Map(bills.map((b) => [String(b.user), b]));
    const rows = rooms.map((r) =>
      formatBill(billByUser.get(String(r.user)), {
        user: r.user,
        name: r.name,
        room: r.room_no,
        total: 0,
        used: 0,
        last: 0,
      })
    );

    const summary = rows.reduce(
      (acc, r) => {
        acc.totalBilled += r.total;
        acc.totalUsed += r.used;
        acc.totalLeft += r.left;
        if (r.status === 'Active') acc.activeCount += 1;
        return acc;
      },
      { totalBilled: 0, totalUsed: 0, totalLeft: 0, activeCount: 0 }
    );

    return res.json({ bills: rows, summary, response: true });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: 'Server error', response: false });
  }
});

// PUT /api/m/update - create or update a student's mess bill (admin only)
router.put(
  '/update',
  fetchadmin,
  [
    body('userId', 'Valid userId is required').custom((v) => mongoose.Types.ObjectId.isValid(v)),
    body('total', 'Total must be a non-negative number').isFloat({ min: 0 }),
    body('used', 'Used must be a non-negative number').isFloat({ min: 0 }),
    body('last', 'Last month bill must be a non-negative number').isFloat({ min: 0 }),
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

      const [userDoc, roomDoc] = await Promise.all([
        User.findById(req.body.userId).select('name'),
        Room.findOne({ user: req.body.userId }),
      ]);
      if (!userDoc) {
        return res.status(404).json({ message: 'Student not found', response: false });
      }

      const status = req.body.status === 'Paused' ? 'Paused' : 'Active';
      const total = toNumber(req.body.total);
      const used = toNumber(req.body.used);
      const last = toNumber(req.body.last);

      const updated = await MessBill.findOneAndUpdate(
        { user: req.body.userId },
        {
          $set: {
            name: userDoc.name,
            room: roomDoc ? String(roomDoc.room_no) : '',
            total,
            used,
            last,
            status,
            updatedAt: new Date(),
          },
          $setOnInsert: {
            user: req.body.userId,
            activeFrom: new Date(),
          },
        },
        { new: true, upsert: true }
      );

      return res.json({
        bill: formatBill(updated),
        message: `Mess bill updated for ${userDoc.name}.`,
        response: true,
      });
    } catch (error) {
      console.log(error.message);
      return res.status(500).json({ message: 'Server error', response: false });
    }
  }
);

module.exports = router;
