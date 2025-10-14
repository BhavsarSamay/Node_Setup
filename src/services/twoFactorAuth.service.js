import { db } from "../models/index.js";
import mongoose from "mongoose";

export const findOne = async (findObj) => {
    return await db.TFA_Model.findOne(findObj);
};

export const deleteOne = async (deleteObj) => {
    db.TFA_Model.deleteOne(deleteObj);
}

export const create = async (data) => {
    return await db.TFA_Model(data).save();
};
