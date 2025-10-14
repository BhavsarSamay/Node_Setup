// const CMSModel = require("../models/cmsModel");
import nodemailer from "nodemailer";
import fs from "fs";

export const sendMail = async (to, subject, message, attachments = []) => {
    try {
        let transporter = nodemailer.createTransport({
            host: process.env.MAIL_HOST, //"mail.saturncube.com",
            port: process.env.MAIL_PORT, // 587
            secure: process.env.MAIL_SECURE, // true for 465, false for other ports
            auth: {
                user: process.env.MAIL_USER,
                pass: process.env.MAIL_PASSWORD,
            },
        });
        let info = await transporter.sendMail({
            from: process.env.MAIL_FROM, // sender address
            to: to, // list of receivers
            subject: subject, // Subject line
            html: message, // html body
            attachments: attachments, // <-- support for attachments here
        });
        return info;
    } catch (err) {
        console.log(err);
        return err;
    }
};

export const emailTemplate = async (data, type) => {
    let htmlContent;

    if (type == 1) {
        htmlContent = fs.readFileSync("./src/templates/email-template.html", "utf-8");
    }

    for (const key in data) {
        const regex = new RegExp(`{{${key}}}`, "g");
        htmlContent = htmlContent.replace(regex, data[key]);
    }
    return htmlContent;
};

export const template2 = async (data, code) => {
    htmlContent = fs.readFileSync("./template/base_template.html", "utf-8");

    let Content = await CMSModel.findOne({
        type: 2,
        code,
    });

    if (Content) {
        let contentString = Content.content;
        for (const key in data) {
            const regex = new RegExp(`{{${key}}}`, "g");
            contentString = contentString.replace(regex, data[key]);
        }

        let data_tem = {};
        data_tem.LOGO = process.env.SITE_URL + process.env.LOGO_PNG;
        data_tem.CONTENT = contentString;

        for (const key in data_tem) {
            const regex = new RegExp(`{{${key}}}`, "g");
            htmlContent = htmlContent.replace(regex, data_tem[key]);
        }

        return htmlContent;
    }

    return null;
};

export const renderFileTemplate = (data, absoluteFilePath) => {
    try {
        if (!fs.existsSync(absoluteFilePath)) {
            throw new Error("Template file not found");
        }

        let template = fs.readFileSync(absoluteFilePath, "utf-8");

        for (const key in data) {
            const regex = new RegExp(`{{${key}}}`, "g");
            template = template.replace(regex, data[key]);
        }

        return template;
    } catch (err) {
        console.error("Error rendering file template:", err.message);
        return null;
    }
};