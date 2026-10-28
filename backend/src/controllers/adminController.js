const User = require("../models/User");
const Job = require("../models/Job");
const Booking = require("../models/Booking");
const Business = require("../models/Business");
const ServiceRequest = require("../models/ServiceRequest");
const ServiceProvider = require("../models/ServiceProvider");
const Service = require("../models/Service");

const getAdminOverview = async (req, res) => {
  try {
    const [
      totalUsers,
      totalJobs,
      totalBookings,
      totalBusinesses,
      totalRequests,
      users,
      jobs,
      rawBookings,
      rawRequests
    ] = await Promise.all([
      User.countDocuments().catch(() => 0),
      Job.countDocuments().catch(() => 0),
      Booking.countDocuments().catch(() => 0),
      Business.countDocuments().catch(() => 0),
      ServiceRequest.countDocuments().catch(() => 0),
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
        .populate("service", "name category price")
        .sort({ createdAt: -1 })
        .limit(100)
        .catch(() => []),
      ServiceRequest.find()
        .populate("customer", "name email phone")
        .populate({ path: "acceptedProvider", populate: { path: "user", select: "name phone" } })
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
        totalRequests
      },
      users: users || [],
      jobs: jobs || [],
      bookings: bookings || [],
      requests: rawRequests || []
    });
  } catch (error) {
    console.error("Admin overview error:", error);
    return res.status(500).json({ message: "Failed to fetch admin overview: " + error.message });
  }
};

module.exports = {
  getAdminOverview
};
