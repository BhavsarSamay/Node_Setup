import express from "express";
const router = express.Router();
import path from "path";
import multer from "multer";
import fs from "fs";
const folderPath = process.env.ADMIN_PROFILE || "public/uploads/admin/";
// const adminController = require("../../controller/admin/adminController");
import { AdminCtrl } from "../../../controllers/v1/admin/index.js";
import { adminAuth, makeRequest, cacheMiddleware } from "../../../middleware/index.js";
// const helper = require("../../helper/helper");
// const { commonUtil } = require("../../../utils")
import { joiValidate } from "../../../utils/index.js";
import { adminValidate } from "../../../validators/index.js";
import { multerUtil } from "../../../utils/index.js";
const absoluteFolderPath = path.resolve(folderPath);

const upload = multerUtil.createMulterUpload(absoluteFolderPath, [
    "image/png",
    "image/jpg",
    "image/jpeg",
    "image/gif",
    "image/svg+xml",
]);

/**
 * @swagger
 * /api/v1/admin/add:
 *   post:
 *     summary: Create a new admin
 *     tags:
 *       - Admin
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 example: samaybhavsar6@gmail.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: Pass@123
 *               profile_pic:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Admin created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Admin created successfully
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Validation error
 *                 errors:
 *                   type: object
 *       409:
 *         description: Email already exists
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Email already exists
 *       500:
 *         description: Internal Server Error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Internal Server Error
 */
router.post("/add", makeRequest, upload.single("profile_pic"), joiValidate(adminValidate.addAdmin), AdminCtrl.addAdmin);

/**
 * @swagger
 * /api/v1/admin/login:
 *   post:
 *     summary: Admin Login
 *     tags: [Admin]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: samaybhavsar6@gmail.com
 *               password:
 *                 type: string
 *                 example: 123456
 *     responses:
 *       200:
 *         description: Admin logged in successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Admin Logged in successfully.
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6...
 *                 result:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     email:
 *                       type: string
 *                     profile_pic:
 *                       type: string
 *       307:
 *         description: Two-Factor Authentication required
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 Two_FA:
 *                   type: boolean
 *                   example: true
 *       406:
 *         description: Invalid credentials or no record found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Invalid email or password
 *       422:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Validation error
 *                 errors:
 *                   type: object
 *                   additionalProperties:
 *                     type: array
 *                     items:
 *                       type: string
 */
router.post("/login", makeRequest, joiValidate(adminValidate.login), AdminCtrl.adminLogin);

/**
 * @swagger
 * /api/v1/admin/update:
 *   put:
 *     summary: Update Admin Profile
 *     tags:
 *       - Admin
 *     security:
 *       - adminAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 example: asahi.developer@mailinator.com
 *               profile_pic:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Admin has been successfully updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Admin has been successfully updated
 *                 result:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     profile_pic:
 *                       type: string
 *                       example: https://example.com/uploads/admin/profile_pic.webp
 *       404:
 *         description: Admin not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Admin not found
 *       409:
 *         description: Email already exists
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Email already exists
 */
router.put("/update", makeRequest, adminAuth, upload.single("profile_pic"), joiValidate(adminValidate.editAdmin), AdminCtrl.editAdmin);

/**
 * @swagger
 * /api/v1/admin/change_password:
 *   put:
 *     summary: Change Admin Password
 *     tags:
 *       - Admin
 *     security:
 *       - adminAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - old_password
 *               - new_password
 *             properties:
 *               old_password:
 *                 type: string
 *                 example: currentPass123
 *               new_password:
 *                 type: string
 *                 minLength: 6
 *                 example: newSecurePass456
 *     responses:
 *       200:
 *         description: Password updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6...
 *                 message:
 *                   type: string
 *                   example: Password updated successfully.
 *       409:
 *         description: Conflict or invalid password conditions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   examples:
 *                     invalid_current_password:
 *                       summary: Invalid current password
 *                       value: Invalid current password
 *                     same_password:
 *                       summary: New password same as current
 *                       value: New password cannot be same as current password
 *                     deactivated_account:
 *                       summary: Deactivated account
 *                       value: Your account is currently deactivated. Please contact the administrator for assistance.
 *                     not_found:
 *                       summary: No record found
 *                       value: No Record Found.
 *       422:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Validation error
 *                 errors:
 *                   type: object
 *                   additionalProperties:
 *                     type: array
 *                     items:
 *                       type: string
 */
router.put("/change_password", makeRequest, adminAuth, joiValidate(adminValidate.changePassword), AdminCtrl.changePassword);

/**
 * @swagger
 * /api/v1/admin/update-status:
 *   put:
 *     summary: Update Two-Factor Authentication Status
 *     tags:
 *       - Admin
 *     security:
 *       - adminAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: Status has been successfully updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Status has been successfully updated
 *                 result:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     email:
 *                       type: string
 *                     name:
 *                       type: string
 *                     two_factor_authentication:
 *                       type: boolean
 *                       example: true
 *                     profile_pic:
 *                       type: string
 *                       example: https://example.com/uploads/admin/profile.webp
 *       401:
 *         description: Unauthorized (Missing or invalid token)
 *       500:
 *         description: Internal server error
 */
router.put("/update-status", makeRequest, adminAuth, joiValidate(adminValidate.updateStatus), AdminCtrl.updateStatus);

/**
 * @swagger
 * /api/v1/admin/send-email:
 *   post:
 *     summary: Send or Resend Verification Email to Admin
 *     tags:
 *       - Admin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - resend
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: samaybhavsar6@gmail.com
 *               resend:
 *                 type: integer
 *                 enum: [1, 2]
 *                 example: 1
 *                 description: "1 = Send, 2 = Resend"
 *     responses:
 *       200:
 *         description: Verification code sent or resent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   examples:
 *                     sent:
 *                       value: Verification code has been sent to your email address.
 *                     resent:
 *                       value: Verification code has been resent to your email address.
 *                 token:
 *                   type: string
 *                   example: 123456abcdef
 *       404:
 *         description: Admin email not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: No admin with this email found
 *       422:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Validation error
 *                 error:
 *                   type: object
 *                   additionalProperties:
 *                     type: array
 *                     items:
 *                       type: string
 */
router.post("/send-email", makeRequest, joiValidate(adminValidate.sendMail), AdminCtrl.sendMail);

/**
 * @swagger
 * /api/v1/admin/verify-otp:
 *   post:
 *     summary: Verify OTP for Admin Login
 *     tags:
 *       - Admin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - otp
 *               - token
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: samaybhavsar6@gmail.com
 *               otp:
 *                 type: string
 *                 example: "123456"
 *                 description: 6-digit numeric code
 *               token:
 *                 type: string
 *                 example: abcd1234efgh5678
 *     responses:
 *       200:
 *         description: OTP verified and login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Verification code verified successfully.
 *                 token:
 *                   type: string
 *                   example: jwt.token.here
 *                 result:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     name:
 *                       type: string
 *                     email:
 *                       type: string
 *                     profile_pic:
 *                       type: string
 *                       example: https://example.com/uploads/admin/profile.webp
 *                     two_factor_authentication:
 *                       type: boolean
 *       402:
 *         description: Invalid OTP or token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Invalid verification details, Please try again.
 *       409:
 *         description: Invalid email
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Invalid email
 *       422:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: validation error
 *                 error:
 *                   type: object
 *                   additionalProperties:
 *                     type: array
 *                     items:
 *                       type: string
 */
router.post("/verify-otp", makeRequest, joiValidate(adminValidate.checkOTP), AdminCtrl.checkOTP);

/**
 * @swagger
 * /api/v1/admin/auth:
 *   get:
 *     summary: Get authenticated admin data
 *     tags:
 *       - Admin
 *     security:
 *       - adminAuth: []
 *     responses:
 *       200:
 *         description: Admin profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Admin auth Retrieved
 *                 result:
 *                   type: object
 *                   properties:
 *                     name:
 *                       type: string
 *                       example: John Doe
 *                     email:
 *                       type: string
 *                       example: admin@example.com
 *                     profile_pic:
 *                       type: string
 *                       example: https://example.com/uploads/admin/profile.webp
 *                     status:
 *                       type: integer
 *                       example: 1
 *                     two_factor_authentication:
 *                       type: boolean
 *                       example: true
 *       401:
 *         description: Unauthorized or missing token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.get("/auth", makeRequest, adminAuth, cacheMiddleware("admin", 500), AdminCtrl.auth);

/**
 * @swagger
 * /api/v1/admin/logout:
 *   post:
 *     summary: Logout admin
 *     tags:
 *       - Admin
 *     security:
 *       - adminAuth: []
 *     responses:
 *       200:
 *         description: Successfully logged out
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Logged Out Successfully
 *       401:
 *         description: Unauthorized or invalid token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.post(
    "/logout",
    makeRequest,
    adminAuth,
    AdminCtrl.logout
);

export default router;
