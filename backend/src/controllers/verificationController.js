const mongoose = require("mongoose");
const path = require("path");
const ServiceProvider = require("../models/ServiceProvider");
const Business = require("../models/Business");
const { uploadDirectory } = require("../middleware/uploadDriverLicense");

const ALLOWED_STATUSES = ["pending", "verified", "rejected"];

const updateProviderVerification = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid provider ID" });
    }

    const { verificationStatus, verificationNote } = req.body || {};
    if (!ALLOWED_STATUSES.includes(verificationStatus)) {
      return res.status(400).json({
        message: "verificationStatus must be pending, verified, or rejected"
      });
    }

    if (verificationNote !== undefined && typeof verificationNote !== "string") {
      return res.status(400).json({ message: "Verification note must be text" });
    }

    const update = {
      verificationStatus,
      verificationNote: typeof verificationNote === "string"
        ? verificationNote.trim().slice(0, 500)
        : "",
      verifiedAt: verificationStatus === "verified" ? new Date() : null
    };

    const provider = await ServiceProvider.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true, runValidators: true }
    )
      .select("-driverLicense.storageName")
      .populate("user", "name email phone city");

    if (!provider) {
      return res.status(404).json({ message: "Provider profile not found" });
    }

    return res.status(200).json({
      message: `Provider marked as ${verificationStatus}`,
      provider
    });
  } catch (error) {
    console.error("Verify provider error:", error);
    return res.status(500).json({ message: "Failed to update provider verification" });
  }
};

const getAdminProviderLicenseFile = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid provider ID" });
    }

    const provider = await ServiceProvider.findById(req.params.id)
      .select("+driverLicense.storageName");

    const licence = provider?.driverLicense;
    if (!licence?.storageName) {
      return res.status(404).json({ message: "No driving licence uploaded for this provider." });
    }

    const filePath = path.join(uploadDirectory, path.basename(licence.storageName));
    const safeName = String(licence.originalName || "driver-licence")
      .replace(/[^\w.\- ]+/g, "_");

    return res.sendFile(
      filePath,
      {
        headers: {
          "Content-Type": licence.mimeType || "application/octet-stream",
          "Content-Disposition": `inline; filename="${safeName}"`,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "private, no-store"
        }
      },
      (error) => {
        if (error && !res.headersSent) {
          res.status(404).json({ message: "The licence file could not be found." });
        }
      }
    );
  } catch (error) {
    console.error("Admin get driver licence error:", error);
    return res.status(500).json({ message: "Could not open the licence file." });
  }
};

const updateBusinessVerification = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid business ID" });
    }

    const { verificationStatus } = req.body || {};
    if (!ALLOWED_STATUSES.includes(verificationStatus)) {
      return res.status(400).json({
        message: "verificationStatus must be pending, verified, or rejected"
      });
    }

    const business = await Business.findByIdAndUpdate(
      req.params.id,
      { $set: { verificationStatus } },
      { new: true, runValidators: true }
    ).populate("owner", "name email phone");

    if (!business) {
      return res.status(404).json({ message: "Business not found" });
    }

    return res.status(200).json({
      message: `Business marked as ${verificationStatus}`,
      business
    });
  } catch (error) {
    console.error("Verify business error:", error);
    return res.status(500).json({ message: "Failed to update business verification" });
  }
};

module.exports = {
  updateProviderVerification,
  getAdminProviderLicenseFile,
  updateBusinessVerification
};
