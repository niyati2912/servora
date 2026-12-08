const mongoose = require("mongoose");
const User = require("../models/User");
const Job = require("../models/Job");
const Booking = require("../models/Booking");
const Business = require("../models/Business");
const ServiceRequest = require("../models/ServiceRequest");
const ServiceProvider = require("../models/ServiceProvider");
const Report = require("../models/Report");

const getAdminOverview = async (req, res) => {
  try {
    const [
      totalUsers,
      totalJobs,
      totalBookings,
      totalBusinesses,
      totalRequests,
      totalProviders,
      openReports,
      users,
      jobs,
      rawBookings,
      rawRequests,
      providers,
      businesses,
      reports
    ] = await Promise.all([
      User.countDocuments().catch(() => 0),
      Job.countDocuments().catch(() => 0),
      Booking.countDocuments().catch(() => 0),
      Business.countDocuments().catch(() => 0),
      ServiceRequest.countDocuments().catch(() => 0),
      ServiceProvider.countDocuments().catch(() => 0),
      Report.countDocuments({ status: { $in: ["open", "reviewing"] } }).catch(() => 0),
      User.find()
        .select("-password")
        .sort({ createdAt: -1 })
        .limit(100)
        .catch(() => []),
      Job.find()
        .populate("business", "name category locality address")
        .populate("postedBy", "name email phone")
        .sort({ createdAt: -1 })
        .limit(100)
        .catch(() => []),
      Booking.find()
        .populate("customer", "name email phone")
        .populate({ path: "provider", populate: { path: "user", select: "name phone email" } })
        .populate("service", "name category basePrice pricingType")
        .sort({ createdAt: -1 })
        .limit(100)
        .catch(() => []),
      ServiceRequest.find()
        .populate("customer", "name email phone")
        .populate({ path: "acceptedProvider", populate: { path: "user", select: "name phone" } })
        .sort({ createdAt: -1 })
        .limit(100)
        .catch(() => []),
      ServiceProvider.find()
        .select("-driverLicense.storageName")
        .populate("user", "name email phone city isActive")
        .sort({ createdAt: -1 })
        .limit(100)
        .catch(() => []),
      Business.find()
        .populate("owner", "name email phone")
        .sort({ createdAt: -1 })
        .limit(100)
        .catch(() => []),
      Report.find()
        .populate("reporter", "name email")
        .sort({ createdAt: -1 })
        .limit(100)
        .catch(() => [])
    ]);

    // Format bookings cleanly for frontend display
    const bookings = (rawBookings || []).map(b => {
      const obj = b.toObject ? b.toObject() : b;
      const providerUser = obj.provider?.user || {};
      return {
        ...obj,
        provider: {
          _id: obj.provider?._id,
          providerType: obj.provider?.providerType,
          name: providerUser.name || obj.providerPhone || "Assigned Provider",
          phone: providerUser.phone || obj.providerPhone || "",
          email: providerUser.email || ""
        }
      };
    });

    return res.status(200).json({
      stats: {
        totalUsers,
        totalJobs,
        totalBookings,
        totalBusinesses,
        totalRequests,
        totalProviders,
        openReports
      },
      users: users || [],
      jobs: jobs || [],
      bookings: bookings || [],
      requests: rawRequests || [],
      providers: providers || [],
      businesses: businesses || [],
      reports: reports || []
    });
  } catch (error) {
    console.error("Admin overview error:", error);
    return res.status(500).json({ message: "Failed to fetch admin overview: " + error.message });
  }
};

const updateUserActiveStatus = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ message: "You cannot deactivate your own admin account" });
    }

    const { isActive } = req.body || {};
    if (typeof isActive !== "boolean") {
      return res.status(400).json({ message: "isActive must be a boolean" });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive } },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: isActive ? "User account activated" : "User account deactivated",
      user
    });
  } catch (error) {
    console.error("Update user status error:", error);
    return res.status(500).json({ message: "Failed to update user status" });
  }
};

const updateAdminJobStatus = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid job ID" });
    }

    const { status } = req.body || {};
    if (!["open", "closed"].includes(status)) {
      return res.status(400).json({ message: "Status must be open or closed" });
    }

    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    return res.status(200).json({
      message: `Job marked as ${status}`,
      job
    });
  } catch (error) {
    console.error("Admin update job status error:", error);
    return res.status(500).json({ message: "Failed to update job status" });
  }
};

module.exports = {
  getAdminOverview,
  updateUserActiveStatus,
  updateAdminJobStatus
};
