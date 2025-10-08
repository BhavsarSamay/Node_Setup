const express = require("express");
const router = express.Router();
const folderPath = process.env.CMS_BANNER || "public/uploads/cms/";
const folderPaththumbnail = process.env.CMS_BANNER_THUMBNAIL || "public/uploads/cmss/";
const { CMSCtrl } = require("../../../controllers/v1/admin");
const { adminAuth } = require("../../../middleware");
const { makeRequest } = require("../../../middleware");
// const helper = require("../../helper/helper");
// const { commonUtil } = require("../../../utils")
const { joiValidate } = require("../../../utils");
const { cmsValidate } = require("../../../validators");
const { multerUtil } = require("../../../utils");
const path = require("path");
const absoluteFolderPath = path.resolve(folderPath);
const absoluteFolderPaththumbnail = path.resolve(folderPaththumbnail);
const cacheMiddleware = require("../../../middleware/cache");

const uploadthumbnail = multerUtil.createMulterUpload(absoluteFolderPaththumbnail, [
    "image/png",
    "image/jpg",
    "image/jpeg",
    "image/gif",
    "image/svg+xml",
]);

const upload = multerUtil.createMulterUpload(absoluteFolderPath, [
    "image/png",
    "image/jpg",
    "image/jpeg",
    "image/gif",
    "image/svg+xml",
]);

/**
 * @swagger
 * /api/v1/admin/cms/add-cms:
 *   post:
 *     summary: Add CMS or Template Page
 *     description: Create a new CMS or template page with required title, content, and type (1 = CMS, 2 = Template). Optionally supports banner image upload.
 *     tags:
 *       - Admin CMS
 *     security:
 *       - adminAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               page_title:
 *                 type: string
 *                 description: Title of the CMS or template page
 *                 example: "About Us"
 *               content:
 *                 type: string
 *                 description: HTML content of the page
 *                 example: "<p>Welcome to our About Us page...</p>"
 *               type:
 *                 type: integer
 *                 enum: [1, 2]
 *                 description: Page type (1 = CMS, 2 = Template)
 *                 example: 1
 *               banner_image:
 *                 type: string
 *                 format: binary
 *                 description: Optional banner image file
 *     responses:
 *       200:
 *         description: CMS data added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "CMS data added successfully!"
 *       409:
 *         description: CMS title already exists
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "CMS Title is Already Exist"
 *       422:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Validation error"
 *                 errors:
 *                   type: object
 *                   example:
 *                     page_title: ["The page_title field is required."]
 *                     content: ["The content field is required."]
 *                     type: ["The type field must be either 1 or 2."]
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An unexpected error occurred"
 */
router.post(
    "/add-cms",
    makeRequest,
    adminAuth,
    upload.single("banner_image"),
    joiValidate(cmsValidate.cmsValidate.addCms),
    async (req, res, next) => {
        await cacheMiddleware.clearCache(req.userData._id, "cms");
        next();
    },
    CMSCtrl.addCms
);

/**
 * @swagger
 * /api/v1/admin/cms/update-cms/{id}:
 *   put:
 *     summary: Update CMS Page
 *     description: Update an existing CMS or template page. You can update the title, content, type, and optionally replace the banner image.
 *     tags:
 *       - Admin CMS
 *     security:
 *       - adminAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: The ID of the CMS entry to update
 *         schema:
 *           type: string
 *           example: "6656a8f3c25a74b5e4e2cf11"
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - page_title
 *               - content
 *             properties:
 *               page_title:
 *                 type: string
 *                 description: Title of the CMS or template page
 *                 example: "About Us"
 *               content:
 *                 type: string
 *                 description: HTML content of the page
 *                 example: "<p>Welcome to our updated About Us page...</p>"
 *               type:
 *                 type: integer
 *                 enum: [1, 2]
 *                 description: Page type (1 = CMS, 2 = Template)
 *                 example: 1
 *               banner_image:
 *                 type: string
 *                 format: binary
 *                 description: Optional new banner image to replace the existing one
 *     responses:
 *       200:
 *         description: CMS updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "CMS updated successfully"
 *                 result:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: "6656a8f3c25a74b5e4e2cf11"
 *                     page_title:
 *                       type: string
 *                       example: "About Us"
 *                     slug:
 *                       type: string
 *                       example: "about-us"
 *                     content:
 *                       type: string
 *                       example: "<p>Welcome to our updated About Us page...</p>"
 *                     type:
 *                       type: integer
 *                       enum: [1, 2]
 *                       example: 1
 *                     banner_image:
 *                       type: string
 *                       example: "about-us.webp"
 *       404:
 *         description: CMS not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "CMS not found!"
 *       409:
 *         description: CMS title already exists
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "CMS Title is Already Exist"
 *       422:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Validation error"
 *                 errors:
 *                   type: object
 *                   example: {
 *                     page_title: { message: "The page_title field is required." }
 *                   }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An unexpected error occurred"
 */
router.put(
    "/update-cms/:id",
    makeRequest,
    adminAuth,
    upload.single("banner_image"),
    joiValidate(cmsValidate.cmsValidate.updateCms),
    async (req, res, next) => {
        await cacheMiddleware.clearCache(req.userData._id, "cms");
        next();
    },
    CMSCtrl.updateCms
);

/**
 * @swagger
 * /api/v1/admin/cms/change-cms-status/{id}:
 *   put:
 *     summary: Update CMS Status
 *     description: Enable or disable a CMS or blog page by updating its status (1 = Active, 2 = Inactive).
 *     tags:
 *       - Admin CMS
 *     security:
 *       - adminAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: The ID of the CMS page to update status
 *         schema:
 *           type: string
 *           example: "6656a8f3c25a74b5e4e2cf11"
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
 *                 type: integer
 *                 enum: [1, 2]
 *                 description: Status to update (1 = Enable, 2 = Disable)
 *                 example: 2
 *     responses:
 *       200:
 *         description: CMS status updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "CMS has been successfully disabled"
 *       404:
 *         description: CMS not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "CMS not found!"
 *       409:
 *         description: Invalid ID format
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Entered Detail is incorrect, please try again later."
 *       422:
 *         description: Validation error (e.g. invalid status)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Validation error"
 *                 errors:
 *                   type: object
 *                   example: {
 *                     status: { message: "The status field is required." }
 *                   }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An unexpected error occurred"
 */
router.put(
    "/change-cms-status/:id",
    makeRequest,
    adminAuth,
    joiValidate(cmsValidate.cmsValidate.updateStatus),
    async (req, res, next) => {
        await cacheMiddleware.clearCache(req.userData._id, "cms");
        next();
    },
    CMSCtrl.updateCmsStatus
);

/**
 * @swagger
 * /api/v1/admin/cms/get-cms/{id}:
 *   get:
 *     summary: Get CMS by ID
 *     description: Retrieve detailed CMS or Blog information by its unique ID. Includes full banner image URL.
 *     tags:
 *       - Admin CMS
 *     security:
 *       - adminAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: CMS document ID to retrieve
 *         schema:
 *           type: string
 *           example: "6656a8f3c25a74b5e4e2cf11"
 *     responses:
 *       200:
 *         description: CMS retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "CMS has been retrieved"
 *                 result:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: "6656a8f3c25a74b5e4e2cf11"
 *                     page_title:
 *                       type: string
 *                       example: "About Us"
 *                     slug:
 *                       type: string
 *                       example: "about-us"
 *                     content:
 *                       type: string
 *                       example: "<p>This is content for About Us page.</p>"
 *                     status:
 *                       type: integer
 *                       enum: [1, 2]
 *                       example: 1
 *                     type:
 *                       type: integer
 *                       enum: [1, 2]
 *                       description: 1 = CMS, 2 = BLOG
 *                       example: 1
 *                     banner_image:
 *                       type: string
 *                       example: "https://example.com/uploads/cms-banner/about-us.webp"
 *       404:
 *         description: No CMS data found with the given ID
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "No data found"
 *                 result:
 *                   type: array
 *                   example: []
 *       409:
 *         description: Invalid ObjectId format
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Invalid user ID"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An unexpected error occurred"
 */
router.get(
    "/get-cms/:id",
    makeRequest,
    adminAuth,
    cacheMiddleware("cms", 500),
    CMSCtrl.getCmsById
);

/**
 * @swagger
 * /api/v1/admin/cms/list:
 *   get:
 *     summary: List CMS Entries
 *     description: Retrieve a paginated list of CMS or template entries, with optional search by page title and filter by type.
 *     tags:
 *       - Admin CMS
 *     security:
 *       - adminAuth: []
 *     parameters:
 *       - name: search
 *         in: query
 *         required: false
 *         description: Search CMS entries by page title
 *         schema:
 *           type: string
 *           example: "about"
 *       - name: type
 *         in: query
 *         required: false
 *         description: Type of CMS entry (1 = CMS, 2 = Template). Defaults to 1.
 *         schema:
 *           type: integer
 *           enum: [1, 2]
 *           example: 1
 *       - name: page
 *         in: query
 *         required: false
 *         description: Page number for pagination (defaults to 1)
 *         schema:
 *           type: integer
 *           example: 1
 *       - name: limit
 *         in: query
 *         required: false
 *         description: Number of results per page (defaults to 10)
 *         schema:
 *           type: integer
 *           example: 10
 *     responses:
 *       200:
 *         description: CMS entries fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "ok"
 *                 result:
 *                   type: object
 *                   properties:
 *                     docs:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             example: "6656a8f3c25a74b5e4e2cf11"
 *                           page_title:
 *                             type: string
 *                             example: "About Us"
 *                           status:
 *                             type: integer
 *                             enum: [1, 2]
 *                             example: 1
 *                           slug:
 *                             type: string
 *                             example: "about-us"
 *                           code:
 *                             type: string
 *                             example: "A1B2C3D4"
 *                           type:
 *                             type: integer
 *                             enum: [1, 2]
 *                             example: 1
 *                     totalDocs:
 *                       type: integer
 *                       example: 25
 *                     limit:
 *                       type: integer
 *                       example: 10
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     totalPages:
 *                       type: integer
 *                       example: 3
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An unexpected error occurred"
 */
router.get("/list", makeRequest, adminAuth, cacheMiddleware("cms", 500), CMSCtrl.getCmsList);

/**
 * @swagger
 * /api/v1/admin/cms/delete/{id}:
 *   delete:
 *     summary: Delete a CMS Entry
 *     description: Permanently deletes a CMS entry by its unique ID.
 *     tags:
 *       - Admin CMS
 *     security:
 *       - adminAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: The unique ID of the CMS entry to delete
 *         schema:
 *           type: string
 *           example: "6656a8f3c25a74b5e4e2cf11"
 *     responses:
 *       200:
 *         description: CMS entry deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "CMS deleted successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       example: "6656a8f3c25a74b5e4e2cf11"
 *                     page_title:
 *                       type: string
 *                       example: "About Us"
 *                     slug:
 *                       type: string
 *                       example: "about-us"
 *                     status:
 *                       type: integer
 *                       enum: [1, 2]
 *                       example: 1
 *                     type:
 *                       type: integer
 *                       enum: [1, 2]
 *                       example: 1
 *       404:
 *         description: CMS entry not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "CMS not found!"
 *       409:
 *         description: Invalid CMS ID provided
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Invalid CMS ID"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "An unexpected error occurred"
 */
router.delete(
    "/delete/:id",
    makeRequest,
    adminAuth,
    async (req, res, next) => {
        await cacheMiddleware.clearCache(req.userData._id, "cms");
        next();
    },
    CMSCtrl.deleteCms)

/**
* @swagger
* /api/v1/admin/cms/cms-by-code/{code}:
*   get:
*     summary: Get CMS Entry by Code
*     description: Retrieve a specific CMS entry by its unique code. Only active (status = 1) CMS entries are returned.
*     tags:
*       - Admin CMS
*     security:
*       - adminAuth: []
*     parameters:
*       - name: code
*         in: path
*         required: true
*         description: The unique CMS code used to identify a CMS entry
*         schema:
*           type: string
*           example: "A1B2C3D4"
*     responses:
*       200:
*         description: CMS entry retrieved successfully
*         content:
*           application/json:
*             schema:
*               type: object
*               properties:
*                 message:
*                   type: string
*                   example: "CMS has been retrieved"
*                 data:
*                   type: object
*                   properties:
*                     _id:
*                       type: string
*                       example: "6656a8f3c25a74b5e4e2cf11"
*                     page_title:
*                       type: string
*                       example: "About Us"
*                     slug:
*                       type: string
*                       example: "about-us"
*                     description:
*                       type: string
*                       example: "Welcome to our updated About Us page. We strive to deliver quality and innovation..."
*                     banner_image:
*                       type: string
*                       example: "https://example.com/uploads/cms/banner/about.webp"
*                     status:
*                       type: integer
*                       enum: [1, 2]
*                       example: 1
*                     type:
*                       type: integer
*                       enum: [1, 2]
*                       example: 1
*                     code:
*                       type: string
*                       example: "A1B2C3D4"
*       404:
*         description: CMS entry not found for the provided code
*         content:
*           application/json:
*             schema:
*               type: object
*               properties:
*                 message:
*                   type: string
*                   example: "No data found"
*       409:
*         description: Invalid or missing CMS code
*         content:
*           application/json:
*             schema:
*               type: object
*               properties:
*                 message:
*                   type: string
*                   example: "Invalid CMS code"
*       500:
*         description: Internal server error
*         content:
*           application/json:
*             schema:
*               type: object
*               properties:
*                 message:
*                   type: string
*                   example: "An unexpected error occurred"
*/
router.get("/cms-by-code/:code", makeRequest, adminAuth, cacheMiddleware("cms", 500), CMSCtrl.cmsByCode);

module.exports = router;
