const { db } = require("../models");
const mongoose = require("mongoose");

const createAdmin = async (data) => {
    return await db.Admin.create(data);
};

const findByEmail = async (email) => {
    const adminData = await db.Admin.aggregate([
        {
            $match: {
                $expr: {
                    $eq: [{ $toLower: "$email" }, email.trim().toLowerCase()],
                },
            },
        },
    ]);

    return adminData[0];
};

const getAdminById = async (id) => {
    return await db.Admin.findById(id);
};

const updateAdminById = async (id, updateObj) => {
    return await db.Admin.findByIdAndUpdate(id, { $set: updateObj }, { new: true });
};


const findOne = async (findObj) => {
    return await db.Admin.findOne(findObj);
};


const getAuthData = async (id) => {
    const adminData = await db.Admin.aggregate([
        { $match: { _id: new mongoose.Types.ObjectId(id) } },
        {
            $project: {
                name: 1,
                email: 1,
                profile_pic: 1,
                status: 1,
                two_factor_authentication: 1,
            },
        },
    ]);

    return adminData[0];
};

module.exports = {
    createAdmin,
    findByEmail,
    getAdminById,
    updateAdminById,
    getAuthData,
    findOne
};
