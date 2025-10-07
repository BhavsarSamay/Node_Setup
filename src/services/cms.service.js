const { db } = require("../models");
const mongoose = require("mongoose");

const createCms = async (data) => {
    const cms = new db.CMS_Model(data);
    return await cms.save();
};

const getCmsById = async (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) return null;
    return await db.CMS_Model.findById(id)
};

const updateCmsById = async (id, updateObj) => {
    return await db.CMS_Model.findByIdAndUpdate(id, updateObj, { new: true });
};


const listCms = async (matchObject, options) => {
    const aggregate = db.CMS_Model.aggregate([
        { $sort: { createdAt: -1 } },
        { $match: matchObject },
        {
            $project: {
                _id: 1,
                page_title: 1,
                status: 1,
                slug: 1,
                code: 1,
                type: 1,
                sub_title: { $ifNull: ["$sub_title", ""] },
            },
        },
    ]);

    return await db.CMS_Model.aggregatePaginate(aggregate, options);
};

const deleteCms = async (id) => {
    return await db.CMS_Model.findByIdAndDelete(id);
}

const findOne = async (findObj) => {
    return await db.CMS_Model.findOne(findObj);
}

module.exports = {
    createCms,
    getCmsById,
    updateCmsById,
    listCms,
    findOne,
    deleteCms
};
