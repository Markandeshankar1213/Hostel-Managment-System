const jwt = require('jsonwebtoken');
const Admin = require('../models/admins');
const { ADMIN_JWT_SECRET: JWT_SECRET } = require('../config');

const fetchadmin = async (req, res, next) => {
    const token = req.header('auth-token');
    if (!token) {
        return res.status(401).json({ error: "Please login", response: false });
    }
    try {
        const data = jwt.verify(token, JWT_SECRET);
        if (!data.id) {
            return res.status(401).json({ error: "invalid Session", response: false });
        }
        const usera = await Admin.findById(data.id);
        if (!usera) {
            return res.status(401).json({ error: "Admin not found", response: false });
        }
        req.user = data.id;
        return next();
    } catch (error) {
        console.log(error.message);
        return res.status(401).json({ error: "invalid Session", response: false });
    }
};

module.exports = fetchadmin;