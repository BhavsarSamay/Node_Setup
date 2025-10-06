const Joi = require("joi");

const cmsValidate = {
    addCms: Joi.object({
        page_title: Joi.string().required().messages({
            "string.empty": "Page title is required",
        }),
        content: Joi.string().required().messages({
            "string.empty": "Content is required",
        }),
        type: Joi.number().valid(1, 2).required().messages({
            "any.only": "Type must be 1 or 2",
            "any.required": "Type is required",
        }),
        sub_title: Joi.string().optional(),
        banner_image: Joi.any().optional(),
    }),

    updateCms: Joi.object({
        page_title: Joi.string().required().messages({
            "string.empty": "Page title is required",
        }),
        content: Joi.string().required().messages({
            "string.empty": "Content is required",
        }),
        type: Joi.number().valid(1, 2).optional(),
        sub_title: Joi.string().optional(),
        banner_image: Joi.any().optional(),
    }),

    updateStatus: Joi.object({
        status: Joi.number().valid(1, 2).required().messages({
            "any.only": "Status must be 1 or 2",
            "any.required": "Status is required",
        }),
    }),
};

module.exports = { cmsValidate };
