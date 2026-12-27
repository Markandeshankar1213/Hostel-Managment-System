const jwt = require('jsonwebtoken');
const User = require('../models/user');
const Room = require("../models/room");
const { JWT_SECRET } = require('../config');

const fetchuser = async (req, res, next) => {
    const token = req.header('auth-token');
    if (!token) {
        return res.status(401).json({ error: "Please login", response: false });
    }
    try {
        const data = jwt.verify(token, JWT_SECRET);
        if (!data.id) {
            return res.status(401).json({ error: "invalid Session", response: false });
        }
        const usera = await User.findById(data.id);
        if (!usera) {
            return res.status(401).json({ error: "User not found", response: false });
        }
        if (!usera.room) {
            return res.json({ error: "Please book room ", userkaname: usera.name, response: false });
        }
        req.user = data.id;
        const room = await Room.findOne({ user: req.user });
        req.room_no = room ? room.room_no : null;
        return next();
    } catch (error) {
        console.log(error.message);
        return res.status(401).json({ error: "invalid Session", response: false });
    }
};

module.exports = fetchuser;