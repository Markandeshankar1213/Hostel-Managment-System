const express = require('express');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const Token = require('../models/stoken');
const Room = require('../models/room');
const User = require('../models/user');
const fetchuser = require('../middleware/fetchuser');

const router = express.Router();

const formatIST = (dateVal) => {
  if (!dateVal) return { g1: '', g2: '' };
  const dt = new Date(dateVal);
  if (Number.isNaN(dt.getTime())) return { g1: '', g2: '' };
  const g1 = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(dt);
  const g2 = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(dt);
  return { g1, g2 };
};

// Route 1: Generate a new gate pass token
router.post(
  '/gatetoken',
  fetchuser,
  [
    body('Subject', 'Please enter a valid purpose (at least 3 characters)').trim().isLength({ min: 3 }),
    body('It', 'Expected in date and time are required').notEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array(), response: false });
    }

    const expectedDate = new Date(req.body.It);
    if (Number.isNaN(expectedDate.getTime())) {
      return res.status(400).json({ message: 'Invalid expected return date/time.', response: false });
    }

    try {
      const [usera, room] = await Promise.all([
        User.findById(req.user),
        Room.findOne({ user: req.user }),
      ]);
      if (!usera || !room) {
        return res.status(400).json({ message: 'User or room not found.', response: false });
      }

      const lastgatetoken = await Token.findOne({ user: req.user }).sort({ _id: -1 });
      if (lastgatetoken && !lastgatetoken.in_time) {
        return res.status(400).json({
          message: 'You already have an active gate pass. Please mark In Time before applying again.',
          response: false,
        });
      }

      const newtoken = await Token.create({
        user: req.user,
        name: usera.name,
        room_no: room.room_no,
        Subject: req.body.Subject.trim(),
        expected_in_time: expectedDate,
      });

      return res.status(201).json({
        newtoken_request: newtoken,
        message: 'Gate pass generated successfully!',
        response: true,
      });
    } catch (error) {
      console.log(error.message);
      return res.status(500).json({ message: 'Server error, please try again.', response: false });
    }
  }
);

// Route 2: Get logged-in student's gate pass history (newest first)
router.get('/gatetoken', fetchuser, async (req, res) => {
  try {
    const history = await Token.find({ user: req.user }).sort({ _id: -1 });
    return res.json({ history, history_lenght: history.length, response: true });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: 'Server error', response: false });
  }
});

// Route 3: Fetch latest token status for student
router.get('/fetchlasttoken', fetchuser, async (req, res) => {
  try {
    const last = await Token.findOne({ user: req.user }).sort({ _id: -1 });
    if (!last) {
      return res.json({ status: true, ot: true, it: true, response: true, reponse: true, last_data: 0 });
    }

    const { g1, g2 } = formatIST(last.date);
    const last_data = {
      name: last.name,
      room_no: last.room_no,
      token_no: String(last._id),
      Subject: last.Subject,
      expected_in_time: last.expected_in_time,
      out_time: last.out_time || null,
      in_time: last.in_time || null,
      g1,
      g2,
    };

    if (!last.out_time) {
      return res.json({ status: false, ot: false, it: false, response: true, reponse: true, last_data });
    }
    if (!last.in_time) {
      return res.json({ status: false, ot: true, it: false, response: true, reponse: true, last_data });
    }
    return res.json({ status: true, ot: true, it: true, response: true, reponse: true, last_data });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ message: 'Server error', response: false });
  }
});

// Route 4: Student-safe out time update (kept for backwards compatibility)
router.post(
  '/updateouttime',
  fetchuser,
  [body('t_id', 'Token error').isLength({ min: 24, max: 24 })],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty() || !mongoose.Types.ObjectId.isValid(req.body.t_id)) {
      return res.status(400).json({ message: 'Invalid token ID', response: false });
    }
    try {
      const gatetoken = await Token.findById(req.body.t_id);
      if (!gatetoken) {
        return res.status(404).json({ message: 'Token not found', response: false });
      }
      if (String(gatetoken.user) !== String(req.user)) {
        return res.status(403).json({ message: 'Access denied', response: false });
      }
      if (gatetoken.out_time) {
        return res.json({ message: 'Already marked Out.', response: false });
      }
      const outTime = req.body.out_time ? new Date(req.body.out_time) : new Date();
      if (Number.isNaN(outTime.getTime())) {
        return res.status(400).json({ message: 'Invalid out_time value', response: false });
      }
      await Token.updateOne({ _id: req.body.t_id }, { $set: { out_time: outTime } });
      return res.json({ message: 'Out time updated successfully.', out_time: outTime, response: true });
    } catch (error) {
      console.log(error.message);
      return res.status(500).json({ message: 'Server error', response: false });
    }
  }
);

// Route 5: Student-safe in time update (kept for backwards compatibility)
router.post(
  '/updateintime',
  fetchuser,
  [body('t_id', 'Token error').isLength({ min: 24, max: 24 })],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty() || !mongoose.Types.ObjectId.isValid(req.body.t_id)) {
      return res.status(400).json({ message: 'Invalid token ID', response: false });
    }
    try {
      const gatetoken = await Token.findById(req.body.t_id);
      if (!gatetoken) {
        return res.status(404).json({ message: 'Token not found', response: false });
      }
      if (String(gatetoken.user) !== String(req.user)) {
        return res.status(403).json({ message: 'Access denied', response: false });
      }
      if (!gatetoken.out_time) {
        return res.json({ message: 'First need out time', response: false });
      }
      if (gatetoken.in_time) {
        return res.json({ message: 'Already marked In (token expired).', response: false });
      }
      const inTime = req.body.in_time ? new Date(req.body.in_time) : new Date();
      if (Number.isNaN(inTime.getTime())) {
        return res.status(400).json({ message: 'Invalid in_time value', response: false });
      }
      await Token.updateOne({ _id: req.body.t_id }, { $set: { in_time: inTime } });
      return res.json({ message: 'In time updated successfully.', in_time: inTime, response: true });
    } catch (error) {
      console.log(error.message);
      return res.status(500).json({ message: 'Server error', response: false });
    }
  }
);

module.exports = router;
