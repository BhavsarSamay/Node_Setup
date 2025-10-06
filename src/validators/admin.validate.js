const Joi = require("joi");

const adminValidate = {
    addAdmin: Joi.object({
        name: Joi.string().required().messages({
            "string.empty": "Name is required",
            "any.required": "Name is required",
        }),
        email: Joi.string().email().required().messages({
            "string.empty": "Email is required",
            "string.email": "Email must be a valid email",
            "any.required": "Email is required",
        }),
        password: Joi.string().min(6).required().messages({
            "string.empty": "Password is required",
            "string.min": "Password must be at least 6 characters",
            "any.required": "Password is required",
        }),
    }),

    login: Joi.object({
        email: Joi.string().email().required().messages({
            "string.empty": "Email is required",
            "string.email": "Email must be valid",
            "any.required": "Email is required",
        }),
        password: Joi.string().required().messages({
            "string.empty": "Password is required",
            "any.required": "Password is required",
        }),
    }),

    changePassword: Joi.object({
        old_password: Joi.string().min(4).required().messages({
            "string.empty": "Old password is required",
            "string.min": "Old password must be at least 4 characters",
            "any.required": "Old password is required",
        }),
        new_password: Joi.string().min(6).required().messages({
            "string.empty": "New password is required",
            "string.min": "New password must be at least 6 characters",
            "any.required": "New password is required",
        }),
    }),

    updateStatus: Joi.object({
        status: Joi.boolean().required().messages({
            "any.required": "Status is required",
        }),
    }),

    sendMail: Joi.object({
        email: Joi.string().email().required().messages({
            "string.empty": "Email is required",
            "string.email": "Email must be valid",
            "any.required": "Email is required",
        }),
        resend: Joi.number().valid(1, 2).required().messages({
            "any.required": "Resend type is required",
            "any.only": "Resend type must be 1 (send) or 2 (resend)",
        }),
    }),

    checkOTP: Joi.object({
        email: Joi.string().email().required().messages({
            "string.empty": "Email is required",
            "string.email": "Email must be valid",
            "any.required": "Email is required",
        }),
        otp: Joi.string().length(6).required().messages({
            "string.empty": "OTP is required",
            "string.length": "OTP must be 6 characters",
            "any.required": "OTP is required",
        }),
        token: Joi.string().required().messages({
            "string.empty": "Token is required",
            "any.required": "Token is required",
        }),
    }),

    editAdmin: Joi.object({
        name: Joi.string().optional(),
        email: Joi.string()
            .email()
            .optional()
            .empty('') // 👈 converts "" to undefined
            .messages({
                "string.email": "Email must be valid",
            }),
        profile_pic: Joi.any().optional(),

    }),
};

module.exports = { adminValidate };
