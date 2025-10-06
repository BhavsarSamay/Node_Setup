const express = require("express");
const router = express.Router();

router.use("/", require("./admin.routes"));
router.use("/cms", require("./cms.routes"));


module.exports = router;
