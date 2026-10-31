const express = require("express");
const { getAdminOverview } = require("../controllers/adminController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, authorizeRoles("admin"));

router.get("/overview", getAdminOverview);

module.exports = router;
