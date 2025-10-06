const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const fs = require("fs");
const path = require("path");
const response = require("../../../responses")
const { commonUtil, emailUtil } = require("../../../utils");
const { AdminService, TFAService } = require("../../../services");
const redisClient = require("../../../config/redis");
const cacheMiddleware = require("../../../middleware/cache");

exports.addAdmin = async (req, res, next) => {
    try {

        let { name, email, password } = req.body;

        const checkEmail = await AdminService.findByEmail(email);

        if (checkEmail) {
            return response.failConflict(0, "Email already exists").send(res);
        }

        let adminObject = {
            name,
            email,
            password: await bcrypt.hash(password, 10),
        };

        if (req.file) {
            const rootDir = path.resolve(__dirname, "../../../..");
            const uploadDir = path.join(rootDir, process.env.ADMIN_PROFILE);

            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }

            const webpFileName = await commonUtil.convertToWebP(req.file.path, uploadDir);

            adminObject.profile_pic = webpFileName;
        }

        await AdminService.createAdmin(adminObject);

        return response.createdResponse(1, "Admin created successfully").send(res);
    } catch (error) {
        next(error);
    }
};
// Admin login
exports.adminLogin = async (req, res, next) => {
    try {
        let { email, password } = req.body;

        const admin = await AdminService.findByEmail(email);


        // let admin = admin_data[0];

        if (admin === null || admin === undefined) {
            return response.notFound(0, "No record Found with this email address").send(res);
        }

        const passwordResult = await bcrypt.compare(
            password?.trim(),
            admin.password
        );

        if (passwordResult === false) {
            return response.failConflict(0, "Invalid email or password").send(res);
        }

        if (admin.two_factor_authentication) {
            return response.temporaryRedirect(1, "Two factor authentication enabled", { Two_FA: admin.two_factor_authentication }).send(res);
        }

        const jwt_token = await jwt.sign(
            {
                email: admin?.email,
                id: admin?._id,
                version: admin?.version,
            },
            process.env.JWT_KEY,
            {
                expiresIn: "2d",
            }
        );
        if (
            admin.profile_pic == "" ||
            admin.profile_pic == null ||
            admin.profile_pic == undefined
        ) {
            admin.profile_pic = "";
        } else {
            admin.profile_pic =
                process.env.SITE_URL + process.env.ADMIN_PROFILE + admin.profile_pic;
        }

        delete admin.version;
        delete admin.password;
        delete admin.createdAt;
        delete admin.updatedAt;
        delete admin.__v;

        return response.successResponse(1, "Admin Logged in successfully.", { token: jwt_token, result: admin }).send(res);
    } catch (error) {
        next(error);
    }
};

// // Update the two factor authentication status
exports.updateStatus = async (req, res, next) => {
    try {
        const id = req.userData.id;

        await cacheMiddleware.clearCache(id, "admin");

        const two_factor_authentication = req.body.status;

        await AdminService.updateAdminById(id, { two_factor_authentication: two_factor_authentication });

        return response.successResponse(1, "Status has been successfully updated").send(res);
    } catch (error) {
        next(error);
    }
};

// // Admin change password
exports.changePassword = async (req, res, next) => {
    try {

        let { new_password, old_password } = req.body;
        const id = req.userData.id;

        await cacheMiddleware.clearCache(id, "admin");

        const admin = await AdminService.getAdminById(id);

        const compare = await bcrypt.compare(old_password, admin.password);

        if (!compare) {
            return response.failConflict(0, "Invalid current password").send(res);
        }

        if (await bcrypt.compare(admin.password, new_password)) {

            return response.failConflict(0, "New password cannot be same as current password").send(res);
        }

        if (req.userData.status == 1) {
            const hash = await bcrypt.hash(new_password, 10);

            const result = await AdminService.updateAdminById(id, { password: hash, version: Date.now() });

            const token = jwt.sign(
                {
                    email: result?.email,
                    id: result?._id,
                    version: result?.version,
                },
                process.env.JWT_KEY,
                {
                    expiresIn: "2d",
                }
            );

            return response.successResponse(1, "Password updated successfully.", { token: token }).send(res);
        } else if (req.userData.status == 0) {
            return response.failConflict(0, "Your account is currently deactivated. Please contact the administrator for assistance.").send(res);
        } else {
            return response.notFound(0, "No Record Found.").send(res);
        }
    } catch (error) {
        next(error);
    }
};

// // Update Admin
exports.editAdmin = async (req, res, next) => {
    try {

        const id = req.userData.id;

        await cacheMiddleware.clearCache(id, "admin");

        const { name, email } = req.body;
        const updateObj = {};

        const existingAdmin = await AdminService.getAdminById(id);

        if (!existingAdmin) {
            return response.notFound(0, "Admin not found").send(res);
        }

        const rootDir = path.resolve(__dirname, "../../../..");

        const uploadDir = path.join(rootDir, process.env.ADMIN_PROFILE);
        console.log("reached")
        if (req.file) {
            console.log("reached 2")
            // Convert uploaded image to WebP

            console.log(req.file.path, "llllllllllllllllll")

            const webpFileName = await commonUtil.convertToWebP(req.file.path, uploadDir);


            // delete file from upload folder
            if (
                existingAdmin.profile_pic &&
                fs.existsSync(
                    path.join(
                        rootDir,
                        process.env.ADMIN_PROFILE,
                        existingAdmin.profile_pic
                    )
                )
            ) {
                fs.unlinkSync(
                    path.join(
                        rootDir,
                        process.env.ADMIN_PROFILE,
                        existingAdmin.profile_pic
                    )
                );
            }

            updateObj.profile_pic = webpFileName; //req.file.filename;
        }

        // Update the name if provided
        if (name) updateObj.name = name;

        // Validate and update email if provided
        if (email) {
            const userResult = await AdminService.findOne(
                {
                    _id: { $ne: new mongoose.Types.ObjectId(id) },
                    email: email,
                    status: { $in: [1, 2] }
                }
            );

            if (userResult) {
                return response.failConflict(0, "Email already exists").send(res);
            }

            updateObj.email = email;
        }

        await AdminService.updateAdminById(
            id,
            updateObj
        );


        return response.successResponse(1, "Admin has been successfully updated").send(res);
    } catch (error) {
        next(error);
    }
};

// // Send Verification Mail
exports.sendMail = async (req, res, next) => {
    try {

        const { resend, email } = req.body;

        let checkEmail = await AdminService.findByEmail(email);

        if (checkEmail) {
            const otp = commonUtil.generateRandomString(6, true);
            const token = await generateUniqueToken();

            await TFAService.create({ token: token, code: otp });
            let subject = "Node_Setup - Email Verification";

            let data = {};
            data.OTP = otp;
            data.support_email = process.env.SUPPORT_EMAIL;
            data.LOGO = process.env.SITE_URL + process.env.LOGO_PNG;

            const content = await emailUtil.emailTemplate(data, 1);

            await emailUtil.sendMail(email, subject, content);
            let message = "Verification code has been sent to your email address.";
            if (resend == 2) {
                message = "Verification code has been resent to your email address.";
            }

            return response.successResponse(1, message, { token: token }).send(res);
        } else {

            return response.notFound(0, "No admin with this email found").send(res);
        }
    } catch (error) {
        next(error);
    }
};

// // Generate a new unique token for otp verification
const generateUniqueToken = async () => {
    while (true) {
        const token = commonUtil.generateRandomString(56);
        const existsToken = await TFAService.findOne({ token: token });
        if (!existsToken) {
            return token;
        }
    }
};

// Check otp
exports.checkOTP = async (req, res, next) => {

    const { otp, email } = req.body;

    try {
        const loginData = await TFAService.findOne(
            {
                code: Number(otp),
                token: req.body.token,
            }
        );

        if (!loginData) {

            return response.failConflict(0, "Invalid verification details, Please try again.").send(res);
        }

        let admin = await AdminService.findByEmail(email);


        if (admin === null || admin === undefined) {
            return response.failConflict(0, "Invalid email").send(res);
        }

        const token = await jwt.sign(
            {
                email: admin.email,
                id: admin._id,
                version: admin?.version,
            },
            process.env.JWT_KEY,
            {
                expiresIn: "2d",
            }
        );

        if (
            admin.profile_pic == "" ||
            admin.profile_pic == null ||
            admin.profile_pic == undefined
        ) {
            admin.profile_pic = "";
        } else {
            admin.profile_pic =
                process.env.SITE_URL + process.env.ADMIN_PROFILE + admin.profile_pic;
        }

        delete admin.password;
        delete admin.createdAt;
        delete admin.updatedAt;
        delete admin.__v;

        // delete the token and otp after verified
        await TFAService.deleteOne({ _id: loginData._id });

        return response.successResponse(1, "Verification code verified successfully.", { token: token, result: admin }).send(res);
    } catch (error) {
        next(error);
    }
};

// // Retrieve admin data
exports.auth = async (req, res, next) => {
    try {

        let user = await AdminService.getAuthData(req.userData.id);

        if (user.profile_pic == "") {
            user.profile_pic = await helper.getImageUrl(user.profile_pic, user.name);
        } else {
            user.profile_pic =
                process.env.SITE_URL + process.env.ADMIN_PROFILE + user.profile_pic;
        }

        return response.successResponse(1, "Admin auth Retrieved", user).send(res);
    } catch (error) {
        next(error);
    }
};

// // Admin Logout
exports.logout = async (req, res, next) => {
    try {
        cacheMiddleware.clearCache(req.userData.id, "admin");
        return response.successResponse(1, "Logged Out Successfully").send(res);
    } catch (error) {
        next(error);
    }
};
