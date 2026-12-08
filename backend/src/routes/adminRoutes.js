const express = require("express");
const {
  getAdminOverview,
  updateUserActiveStatus,
  updateAdminJobStatus
} = require("../controllers/adminController");
const {
  updateProviderVerification,
  getAdminProviderLicenseFile,
  updateBusinessVerification
} = require("../controllers/verificationController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect, authorizeRoles("admin"));

router.get("/overview", getAdminOverview);
router.patch("/users/:id/status", updateUserActiveStatus);
router.patch("/jobs/:id/status", updateAdminJobStatus);
router.get("/providers/:id/driver-license", getAdminProviderLicenseFile);
router.patch("/providers/:id/verification", updateProviderVerification);
router.patch("/businesses/:id/verification", updateBusinessVerification);

module.exports = router;
