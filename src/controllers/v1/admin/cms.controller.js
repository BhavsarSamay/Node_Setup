import mongoose from "mongoose";
import { commonUtil } from "../../../utils/index.js";
import { CMSService } from "../../../services/index.js";
import path from "path";
import fs from "fs";
import response from "../../../responses/index.js";

// Add CMS
export const addCms = async (req, res, next) => {
    try {

        const { page_title, content, type, sub_title } = req.body;

        let banner_image = "";

        const normalizedName = page_title.toLowerCase();

        const existingCMS = await CMSService.findOne({
            page_title: { $regex: new RegExp(`^${normalizedName}$`, "i") },
        });

        if (existingCMS) {

            return response.failConflict(0, "CMS Title is Already Exist").send(res);
        }

        if (req.file) {
            const cms_image = await commonUtil.convertToWebP(
                req.file.path,
                process.env.CMS_BANNER
            );

            try {
                await commonUtil.resizeImageThumb(
                    cms_image.webpFileName,
                    cms_image.webpFilePath,
                    process.env.CMS_BANNER_THUMBNAIL
                );
            } catch (thumbErr) {
                console.log("Thumbnail creation error:", thumbErr);
            }

            banner_image = cms_image?.webpFileName;
        }

        const slug = await commonUtil.getSlugName(page_title);

        let loop = true;
        let code = "";

        if (loop) {
            code = await commonUtil.generateRandomString(8);
            const checkcode = await CMSService.findOne({ code: code });
            if (!checkcode) {
                loop = false;
            }
        }

        const cms = CMSService.createCms({
            page_title,
            content,
            slug: slug,
            banner_image,
            code: code,
            sub_title,
            type: type,
        })


        return response.successResponse(1, "CMS data added successfully!").send(res);
    } catch (error) {
        next(error);
    }
};

// Get CMS details by id
export const getCmsById = async (req, res, next) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return response.failConflict(0, "Invalid user ID").send(res);
        }

        const cms = await CMSService.getCmsById(req.params.id);

        if (!cms) {
            return response.notFound(0, "No data found", []).send(res);
        }

        let result = cms.toObject ? cms.toObject() : cms;

        delete result.createdAt;
        delete result.updatedAt;
        delete result.__v;

        if (result.banner_image) {
            result.banner_image = `${process.env.SITE_URL}${process.env.CMS_BANNER}${result.banner_image}`;
        }

        response.successResponse(1, "CMS has been retrieved", result).send(res);

    } catch (error) {
        next(error);
    }
};

// CMS update status
export const updateCmsStatus = async (req, res, next) => {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {

        return response.failConflict(0, "Invalid cms ID").send(res);
    }

    try {
        const { status } = req.body;

        const updateObject = {};
        updateObject.status = parseInt(status);
        let message = "CMS has been successfully enabled";
        if (status == 2) message = "CMS has been successfully disabled";
        await CMSService.updateCmsById(id, updateObject);

        const cms = await CMSService.getCmsById(id);

        let result = cms.toObject ? cms.toObject() : cms;

        delete result.createdAt;
        delete result.updatedAt;
        delete result.__v;


        if (!result) {
            return res.status(404).json({
                message: "CMS not found!",
            });
        }


        return response.successResponse(1, message, result).send(res);
    } catch (error) {
        next(error);
    }
};

// Get all CMS details
export const getCmsList = async (req, res, next) => {
    let { limit, page, search, type } = req.query;
    if ([null, undefined, "", 1, "null", "undefined"].includes(page)) {
        page = 1;
    }
    if ([null, undefined, "", 1, "null", "undefined"].includes(limit)) {
        limit = 10;
    }

    if ([1, "", 0, "undefined", "null", undefined, null].includes(search)) {
        search = "";
    }

    const option = {
        limit: limit,
        page: page,
    };

    const matchObject = {};
    matchObject.status = { $in: [1, 2] };

    if (type) {
        matchObject.type = Number(type);
    } else {
        matchObject.type = 1;
    }
    if (search) {
        matchObject.$or = [
            {
                page_title: {
                    $regex: search,
                    $options: "i",
                },
            },
        ];
    }
    try {

        const result = await CMSService.listCms(matchObject, option);

        return response.successResponse(1, "ok", result).send(res);
    } catch (error) {
        next(error);
    }
};

// Update CMS by id
export const updateCms = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return response.failConflict(0, "Invalid user ID").send(res);
        }

        const existingCms = await CMSService.getCmsById(id);

        if (!existingCms) {
            return response.notFound(0, "CMS not found!").send(res);
        }

        const { page_title, content, type, sub_title } = req.body;
        const updateObject = {};

        if (page_title) {
            updateObject.page_title = page_title || existingCms.page_title;
            updateObject.slug = await commonUtil.getSlugName(page_title);
        }

        updateObject.content = content || existingCms.content;

        if (type) {
            updateObject.type = Number(type);
        }
        // if (sub_title) {
        updateObject.sub_title = sub_title;
        // }

        const rootDir = path.resolve("./");

        if (req.file) {
            let cms_image = await commonUtil.convertToWebP(
                req.file.path,
                process.env.CMS_BANNER
            );

            try {
                await commonUtil.resizeImageThumb(
                    cms_image.webpFileName,
                    cms_image.webpFilePath,
                    process.env.CMS_BANNER_THUMBNAIL
                );
            } catch (error) {
                console.log(error, " thumbnail error");
            }
            if (
                existingCms.banner_image &&
                fs.existsSync(
                    path.join(rootDir, process.env.CMS_BANNER, existingCms.banner_image)
                )
            ) {
                console.log("reached unslink");
                fs.unlinkSync(
                    path.join(rootDir, process.env.CMS_BANNER, existingCms.banner_image)
                );
            }

            if (
                existingCms.banner_image &&
                fs.existsSync(
                    path.join(
                        rootDir,
                        process.env.CMS_BANNER_THUMBNAIL,
                        existingCms.banner_image
                    )
                )
            ) {
                fs.unlinkSync(
                    path.join(
                        rootDir,
                        process.env.CMS_BANNER_THUMBNAIL,
                        existingCms.banner_image
                    )
                );
            }

            updateObject.banner_image = cms_image?.webpFileName;
        }

        const normalizedName = page_title.toLowerCase();

        const existingCMS = await CMSService.findOne({
            page_title: { $regex: new RegExp(`^${normalizedName}$`, "i") },
            _id: { $ne: id }
        })

        if (existingCMS) {
            return response.failConflict(0, "CMS Title is Already Exist").send(res);
        }
        const updatedCms = await CMSService.updateCmsById(id, updateObject);


        let result = updatedCms.toObject ? updatedCms.toObject() : updatedCms;

        delete result.createdAt;
        delete result.updatedAt;
        delete result.__v;


        return response.successResponse(1, "CMS updated successfully", result).send(res);
    } catch (error) {
        next(error);
    }
};

// Delete CMS by id
export const deleteCms = async (req, res, next) => {
    try {
        const id = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return response.failConflict(0, "Invalid cms ID").send(res);
        }
        const existingCms = await CMSService.getCmsById(id);
        if (!existingCms) {
            return response.notFound(0, "CMS not found!").send(res);
        }
        // const deletedCms = await CMSService.deleteCms(id);

        return response.successResponse(1, "CMS deleted successfully").send(res);

    }
    catch (error) {
        next(error);
    }
}

// Get CMS details by code for users
export const cmsByCode = async (req, res, next) => {
    try {
        const { code } = req.params;

        if (!code || code.trim() === "") {
            return response.failConflict(0, "Invalid CMS code").send(res);
        }

        const cms = await CMSService.findOne({ code: code.trim(), status: 1 });

        if (!cms) {
            return response.notFound(0, "No data found", []).send(res);
        }

        let result = cms.toObject ? cms.toObject() : cms;

        delete result.createdAt;
        delete result.updatedAt;
        delete result.__v;

        if (result.banner_image) {
            result.banner_image = `${process.env.SITE_URL}${process.env.CMS_BANNER}${result.banner_image}`;
        }

        response.successResponse(1, "CMS has been retrieved", result).send(res);

    } catch (error) {
        next(error);
    }
};

export const cmsByType = async (req, res, next) => {
    try {

        const { type } = req.params;

        if (!type || isNaN(type)) {
            return response.failConflict(0, "Invalid CMS type").send(res);
        }
        const cms = await CMSService.findOne({ type: Number(type), status: 1 });

        if (!cms) {
            return response.notFound(0, "No data found", []).send(res);
        }
        let result = cms.toObject ? cms.toObject() : cms;

        delete result.createdAt;
        delete result.updatedAt;
        delete result.__v;

        if (result.banner_image) {
            result.banner_image = `${process.env.SITE_URL}${process.env.CMS_BANNER}${result.banner_image}`;
        }

        response.successResponse(1, "CMS has been retrieved", result).send(res);
    } catch (error) {
        next(error);
    }
};