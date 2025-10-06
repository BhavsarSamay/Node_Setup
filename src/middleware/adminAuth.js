
const { db } = require("../models")
const jwt = require("jsonwebtoken");
const Admin = require("../models/admin.model");

module.exports = async (req, res, next) => {
    try {
        console.log("Admin Auth Middleware");
        const token = req.headers.authorization.split(" ")[1];
        const decoded = await jwt.verify(token, process.env.JWT_KEY);

        const { id } = decoded;
        const userData = await db.Admin.findOne({ _id: id });

        if (!userData || decoded.version !== userData.version) {
            return res.status(401).json({
                message: "Authentication failed. Please try again.",
            });
        }
        req.userData = userData;
        console.log("Admin Authenticated: cleared");
        next();
    } catch (err) {
        return res.status(401).json({
            message: "Authentication failed. Please try again.",
        });
    }
};
