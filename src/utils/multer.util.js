import multer from "multer";
import fs from "fs";
import path from "path";
import { generateRandomString } from "../utils/common.util.js"; // adjust path if needed

const sanitizeFileName = (filename) => {
    return filename.replace(/[^a-zA-Z0-9.]/g, "_");
};

export const createMulterUpload = (folderPath, allowedMimeTypes = []) => {
    const absoluteFolderPath = path.resolve(folderPath);    

    try {
        if (!fs.existsSync(absoluteFolderPath)) {
            fs.mkdirSync(absoluteFolderPath, { recursive: true });
        }
    } catch (error) {
        console.log("Multer Folder Creation Error:", error.message);
    }

    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, absoluteFolderPath);
        },
        filename: function (req, file, cb) {
            const sanitizedFileName =
                generateRandomString(5) + "-" + sanitizeFileName(file.originalname);
            cb(null, sanitizedFileName);
        },
    });

    const fileFilter = (req, file, cb) => {
        if (!allowedMimeTypes.length) return cb(null, true); // allow all if not specified

        if (allowedMimeTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(
                new Error("Only .png, .jpg, .gif, .svg, and .jpeg formats are allowed!"),
                false
            );
        }
    };

    return multer({
        storage: storage,
        limits: { fileSize: 1024 * 1024 * 10 }, // 10MB
        fileFilter: fileFilter,
    });
};

