const express = require('express');
const User = require('../../models/user');
const Room = require('../../models/room')
const Admin = require('../../models/admins');
const Complain = require('../../models/complains_model');
const Token = require("../../models/stoken");
const Attend = require('../../models/attend');
const Feedback = require('../../models/feedback');
const router = express.Router()
const fetchadmin = require('../../middleware/fetchadmin')

router.get('/getallusers', fetchadmin, async (req, res) => {
    try {
        const userId = req.user;
        const admin = await Admin.findById(userId);
        if (!admin || admin.role !== 'admin') {
            return res.status(401).json({ message: "Access denied", response: false });
        }
        const rooms = await Room.find();
        rooms.sort((a, b) => a.room_no - b.room_no);
        const data = [];
        for (let i = 0; i < rooms.length; i++) {
            const student = await User.findById(rooms[i].user);
            if (!student) continue;
            data.push({ room_no: rooms[i].room_no, name: rooms[i].name, email: student.email });
        }
        return res.json({ response: true, data });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'server error', response: false });
    }
});

router.get('/allcomplains', fetchadmin, async (req, res) => {
    try {
        const userId = req.user;
        const admin = await Admin.findById(userId);
        if (!admin || admin.role !== 'admin') {
            return res.status(401).json({ message: "Access denied", response: false });
        }
        const allcomps = await Complain.find({ status: "Pending" }).sort({ date: -1 });
        return res.json({ allcomps, complains_length: allcomps.length, response: true });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'server error', response: false });
    }
});
router.get('/getallpasses', fetchadmin, async (req, res) => {
    try {
        const admin = await Admin.findById(req.user);
        if (!admin || admin.role !== 'admin') {
            return res.status(401).json({ message: "Access denied", response: false });
        }
        const allpasses = await Token.find().sort({ _id: -1 });
        return res.json({ allpasses, allpasses_length: allpasses.length, response: true });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'server error', response: false });
    }
});

router.get('/allattendance', fetchadmin, async (req, res) => {
    try {
        const admin = await Admin.findById(req.user);
        if (!admin || admin.role !== 'admin') {
            return res.status(401).json({ message: "Access denied", response: false });
        }
        const filter = {};
        if (req.query.date) {
            const parsed = new Date(req.query.date);
            if (!Number.isNaN(parsed.getTime())) {
                const start = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
                const end = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate() + 1);
                filter.date = { $gte: start, $lt: end };
            }
        }
        const records = await Attend.find(filter).sort({ date: -1 });
        return res.json({ records, count: records.length, response: true });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'server error', response: false });
    }
});

router.get('/stats', fetchadmin, async (req, res) => {
    try {
        const admin = await Admin.findById(req.user);
        if (!admin || admin.role !== 'admin') {
            return res.status(401).json({ message: "Access denied", response: false });
        }
        const today = new Date();
        const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        const TOTAL_ROOMS = 90;

        const [bookedRooms, pendingComplains, todayAttendance, todayPasses, totalStudents, totalFeedbacks] = await Promise.all([
            Room.countDocuments(),
            Complain.countDocuments({ status: 'Pending' }),
            Attend.countDocuments({ date: { $gte: startOfDay, $lt: endOfDay }, status: 'Present' }),
            Token.countDocuments({ date: { $gte: startOfDay, $lt: endOfDay } }),
            User.countDocuments(),
            Feedback.countDocuments()
        ]);

        return res.json({
            response: true,
            stats: {
                totalRooms: TOTAL_ROOMS,
                bookedRooms,
                roomsLeft: Math.max(0, TOTAL_ROOMS - bookedRooms),
                pendingComplains,
                todayAttendance,
                todayPasses,
                totalStudents,
                totalFeedbacks
            }
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: 'server error', response: false });
    }
});


module.exports=router