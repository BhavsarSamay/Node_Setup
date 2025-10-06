const multer = require("multer");
const fs = require("fs");
const path = require("path");
const commonUtil = require("../utils/common.util"); // adjust path if needed

const sanitizeFileName = (filename) => {
    return filename.replace(/[^a-zA-Z0-9.]/g, "_");
};

const createMulterUpload = (folderPath, allowedMimeTypes = []) => {
    console.log("Multer Folder Path Input:");
    const absoluteFolderPath = path.resolve(folderPath);

    try {

        console.log("Multer Folder Path:", absoluteFolderPath);
        if (!fs.existsSync(absoluteFolderPath)) {
            fs.mkdirSync(absoluteFolderPath, { recursive: true });
        }
    } catch (error) {
        console.log("Multer Folder Creation Error:", error.message);
    }

    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            console.log("📂 MULTER DESTINATION PATH:", absoluteFolderPath);
            cb(null, absoluteFolderPath);
        },
        filename: function (req, file, cb) {
            const sanitizedFileName =
                commonUtil.generateRandomString(5) + "-" + sanitizeFileName(file.originalname);
            cb(null, sanitizedFileName);
        },
    });
    // console.log("Storage Object:", storage);
    // console.log("storage destination", storage.getDestination); // ✅ Function
    // console.log("storage file name", storage.getFilename);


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

module.exports = { createMulterUpload };
