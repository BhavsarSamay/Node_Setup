const { db } = require("../models");
const mongoose = require("mongoose");

const findOne = async (findObj) => {
    return await db.TFA_Model.findOne(findObj);
};

const deleteOne = async (deleteObj) => {
    db.TFA_Model.deleteOne(deleteObj);
}

const create = async (data) => {
    return await db.TFA_Model(data).save();
};

module.exports = {
    findOne,
    deleteOne,
    create
};
