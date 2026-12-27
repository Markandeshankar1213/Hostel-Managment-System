const express = require('express');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const Admin = require('../../models/admins');
const Token = require('../../models/stoken');
const fetchadmin = require('../../middleware/fetchadmin');

const router = express.Router();

const formatIST = (dt) =>
  new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(dt);

router.post(
  '/updateouttime',
  fetchadmin,
  [body('t_id', 'Invalid token ID').trim().isLength({ min: 24, max: 24 })],
  async (req, res) => {
    const errors = validationResult(req);
    const tokenId = String(req.body.t_id || '').trim();
    if (!errors.isEmpty() || !mongoose.Types.ObjectId.isValid(tokenId)) {
      return res.status(400).json({ message: 'Invalid gate pass Token ID (must be 24 characters).', response: false });
    }

    try {
      const admin = await Admin.findById(req.user);
      if (!admin || admin.role !== 'admin') {
        return res.status(401).json({ message: 'Access denied', response: false });
      }

      const gatetoken = await Token.findById(tokenId);
      if (!gatetoken) {
        return res.status(404).json({ message: 'Gate pass token not found.', response: false });
      }
      if (gatetoken.out_time) {
        return res.json({ message: `Already marked Out at ${formatIST(gatetoken.out_time)}.`, response: false });
      }

      const outTime = req.body.out_time ? new Date(req.body.out_time) : new Date();
      if (Number.isNaN(outTime.getTime())) {
        return res.status(400).json({ message: 'Invalid Out Time value.', response: false });
      }

      gatetoken.out_time = outTime;
      await gatetoken.save();

      return res.json({
        message: `Out time recorded: ${formatIST(outTime)}`,
        studentName: gatetoken.name,
        room_no: gatetoken.room_no,
        token: gatetoken,
        response: true,
      });
    } catch (error) {
      console.log(error.message);
      return res.status(500).json({ message: 'Server error', response: false });
    }
  }
);

router.post(
  '/updateintime',
  fetchadmin,
  [body('t_id', 'Invalid token ID').trim().isLength({ min: 24, max: 24 })],
  async (req, res) => {
    const errors = validationResult(req);
    const tokenId = String(req.body.t_id || '').trim();
    if (!errors.isEmpty() || !mongoose.Types.ObjectId.isValid(tokenId)) {
      return res.status(400).json({ message: 'Invalid gate pass Token ID (must be 24 characters).', response: false });
    }

    try {
      const admin = await Admin.findById(req.user);
      if (!admin || admin.role !== 'admin') {
        return res.status(401).json({ message: 'Access denied', response: false });
      }

      const gatetoken = await Token.findById(tokenId);
      if (!gatetoken) {
        return res.status(404).json({ message: 'Gate pass token not found.', response: false });
      }
      if (gatetoken.in_time) {
        return res.json({ message: `Token already closed (In at ${formatIST(gatetoken.in_time)}).`, response: false });
      }
      if (!gatetoken.out_time) {
        return res.json({ message: 'Mark Out Time first before marking In Time.', response: false });
      }

      const inTime = req.body.in_time ? new Date(req.body.in_time) : new Date();
      if (Number.isNaN(inTime.getTime())) {
        return res.status(400).json({ message: 'Invalid In Time value.', response: false });
      }

      gatetoken.in_time = inTime;
      await gatetoken.save();

      return res.json({
        message: `In time recorded: ${formatIST(inTime)}`,
        studentName: gatetoken.name,
        room_no: gatetoken.room_no,
        token: gatetoken,
        response: true,
      });
    } catch (error) {
      console.log(error.message);
      return res.status(500).json({ message: 'Server error', response: false });
    }
  }
);

module.exports = router;
