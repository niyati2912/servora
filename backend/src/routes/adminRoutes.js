const express = require("express");
const { getAdminOverview } = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/overview", getAdminOverview);

module.exports = router;
