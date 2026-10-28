const express = require("express");
const {
  register,
  login,
  getMe,
  updateMe,
  changePassword,
  uploadProfileAvatar
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const uploadAvatar = require("../middleware/uploadAvatar");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

router.get("/me", protect, getMe);
router.patch("/me", protect, updateMe);
router.patch("/password", protect, changePassword);
router.post("/me/avatar", protect, uploadAvatar.single("avatar"), uploadProfileAvatar);

module.exports = router;
