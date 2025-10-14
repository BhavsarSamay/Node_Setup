import { db } from "../models/index.js";
import mongoose from "mongoose";

export const createAdmin = async (data) => {
    return await db.Admin.create(data);
};

export const findByEmail = async (email) => {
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

export const getAdminById = async (id) => {
    return await db.Admin.findById(id);
};

export const updateAdminById = async (id, updateObj) => {
    return await db.Admin.findByIdAndUpdate(id, { $set: updateObj }, { new: true });
};

export const findOne = async (findObj) => {
    return await db.Admin.findOne(findObj);
};

export const getAuthData = async (id) => {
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