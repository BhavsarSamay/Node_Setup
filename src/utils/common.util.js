import fs from "fs";
import path from "path";
import sharp from "sharp";

export const getSlugName = (title) => {
    const titleLOwerCase = title.toLowerCase();
    const slug = titleLOwerCase.replace(/ /g, "-");
    return slug;
};

export const convertToWebP = async (
    filePath,
    outputDir,
    uploadthumb = "",
    boolean
) => {
    console.log("reached convert to webp")
    try {
        if (!fs.existsSync(filePath)) {
            throw new Error("File not found");
        }
        const originalFileName = path.basename(filePath);
        const fileExt = path.extname(originalFileName)

        // Thumbnail helper
        const generateThumbnail = async (inputPath, outputName) => {
            const thumbnailFilePath = path.join(uploadthumb, outputName);
            await sharp(inputPath)
                .resize(
                    parseInt(process.env.HEIGHT) || 150,
                    parseInt(process.env.WIDTH) || 150,
                    {
                        fit: sharp.fit.cover,
                        position: sharp.strategy.entropy,
                    }
                )
                .toFile(thumbnailFilePath);
        };


        // If file is already webp, skip conversion but maybe create a thumbnail
        if (fileExt === ".webp") {
            if (boolean && uploadthumb) {
                await generateThumbnail(filePath, originalFileName);
            }
            return originalFileName;
        }

        // Convert to WebP
        const webpFileName = originalFileName.replace(fileExt, ".webp");
        const webpFilePath = path.join(outputDir, webpFileName);
        console.log(webpFilePath, "000000000000000000000")

        await sharp(filePath).webp({ quality: 80 }).toFile(webpFilePath);
        console.log("khdddddddddddddddddddk")

        // Create thumbnail if requested
        if (boolean && uploadthumb) {
            await generateThumbnail(webpFilePath, webpFileName);
        }

        fs.unlinkSync(filePath); // Delete original

        return { webpFileName, webpFilePath };
    } catch (error) {
        console.error("Error converting image to WebP:", error);
        throw error;
    }
};

export const resizeImageThumb = async (name, imagePath, outputFolder) => {
    try {
        // Ensure output folder exists
        if (!fs.existsSync(outputFolder)) { 
            fs.mkdirSync(outputFolder, { recursive: true });
        }

        const newFilePath = path.join(outputFolder, name);

        // Use sharp to resize without rotating based on EXIF
        const image = sharp(imagePath);
        const targetWidth = parseInt(process.env.P_THUMBNAIL_WIDTH) || 350;
        const targetHeight = parseInt(process.env.P_THUMBNAIL_HEIGHT) || 350;

        // Resize the image without rotating based on EXIF orientation
        await image
            .withMetadata()
            .resize({ width: 1200 })
            .resize(targetWidth, targetHeight)
            .sharpen() // add sharpening
            .toFile(newFilePath); // Save the file

        return name;
    } catch (err) {
        console.error("Error resizing image:", err);
        return null;
    }
};

export const generateRandomString = (length, isNumber = false) => {
    var result = "";
    if (isNumber) {
        var characters = "123456789";
    } else {
        var characters =
            "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    }
    var charactersLength = characters.length;
    for (var i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
};

export const getImageUrl = async (filename, name = "AD") => {
    if (filename === "" || filename === undefined || filename === null) {
        filename =
            "https://ui-avatars.com/api/?name=" +
            name +
            "&rounded=true&background=c39a56&color=fff&format=png";
    }
    return filename;
};