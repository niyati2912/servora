const express = require("express");
const {
  register,
  login,
  logout,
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
router.post("/logout", logout);

router.get("/me", protect, getMe);
router.patch("/me", protect, updateMe);
router.patch("/password", protect, changePassword);
router.post(
  "/me/avatar",
  protect,
  (req, res, next) => {
    uploadAvatar.single("avatar")(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          message: error.code === "LIMIT_FILE_SIZE"
            ? "The profile photo must be 5 MB or smaller."
            : error.message || "Invalid image upload."
        });
      }
      next();
    });
  },
  uploadProfileAvatar
);

module.exports = router;
