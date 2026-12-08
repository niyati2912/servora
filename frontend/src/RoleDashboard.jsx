import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  AlertCircle, Bell, BriefcaseBusiness, CalendarClock, CheckCircle2,
  CircleUserRound, ExternalLink, FileText, Mail, MapPin, Plus, RefreshCw,
  Save, Search, ShieldCheck, Star, UserRound, Wrench, CarFront, Upload,
  Building2, ClipboardList, Phone, Clock3, Camera, Lock, UsersRound
} from "lucide-react";
import { cities } from "./data";
import AuthenticatedLayout from "./components/layout/AuthenticatedLayout";
import "./role-dashboard.css";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
const ASSET_BASE = API_BASE.replace(/\/api$/, "");
const categories = ["Driver", "Plumbing", "Electrical", "Electrician", "Appliance Repair", "Babysitting", "Maid / House Help", "Household Help", "Cleaning", "Cooking", "Installation", "Delivery", "Retail", "Technician", "Carpentry", "Other"];
const employmentTypes = [
  ["full_time", "Full-time"], ["part_time", "Part-time"],
  ["contract", "Contract"], ["temporary", "Temporary"]
];
const futureDate = () => {
  const d = new Date(Date.now() + 60 * 60 * 1000);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};
const pretty = (value) => String(value || "").replaceAll("_", " ").replace(/\b\w/g, (m) => m.toUpperCase());
const money = (value) => value == null || value === "" ? "Price on request" : `₹${Number(value).toLocaleString("en-IN")}`;

const ROLE_LABELS = {
  customer: "Customer",
  driver: "Driver",
  provider: "Service Provider / Job Seeker",
  employer: "Employer / Hiring",
  admin: "Master Admin"
};

const ALLOWED_TABS_BY_ROLE = {
  customer: new Set(["overview", "activity", "book", "post-request", "jobs", "applications", "profile", "notifications", "settings", "support"]),
  provider: new Set(["overview", "activity", "requests", "jobs", "applications", "worker", "profile", "notifications", "settings", "support"]),
  driver: new Set(["overview", "activity", "requests", "jobs", "applications", "worker", "profile", "notifications", "settings", "support"]),
  employer: new Set(["overview", "business", "post-job", "applicants", "jobs", "profile", "notifications", "settings", "support"]),
  admin: new Set(["admin-overview", "admin-users", "admin-verifications", "admin-jobs", "admin-bookings", "admin-requests", "admin-reports", "profile", "notifications", "settings", "support"])
};

const TAB_LABELS = {
  overview: "Overview",
  activity: "Bookings & Trips",
  book: "Book a Service",
  "post-request": "Custom Requests",
  requests: "Service Requests",
  jobs: "Job Opportunities",
  applications: "My Applications",
  worker: "Worker Profile & Docs",
  business: "My Business",
  "post-job": "Post a Job",
  applicants: "Review Applicants",
  profile: "Personal Profile",
  notifications: "Notifications",
  settings: "Settings & Security",
  support: "Help & Support",
  "admin-overview": "System Overview",
  "admin-users": "User Management",
  "admin-verifications": "Verification Queue",
  "admin-jobs": "Job Postings",
  "admin-bookings": "Booking Oversight",
  "admin-requests": "Service Requests",
  "admin-reports": "Safety Reports"
};

function resolveTab(targetRole, rawTab) {
  const defaultTab = targetRole === "admin" ? "admin-overview" : "overview";
  if (!rawTab) return defaultTab;
  let normalized = rawTab;
  if (rawTab === "bookings" || rawTab === "trips") normalized = "activity";
  else if (rawTab === "explore") normalized = "book";
  else if (rawTab === "skills" || rawTab === "license") normalized = "worker";
  else if (rawTab === "overview" && targetRole === "admin") normalized = "admin-overview";

  const allowed = ALLOWED_TABS_BY_ROLE[targetRole] || ALLOWED_TABS_BY_ROLE.customer;
  return allowed.has(normalized) ? normalized : defaultTab;
}

export default function RoleDashboard({ user, onLogout, onBackHome, onUserUpdated }) {
  const navigate = useNavigate();
  const { role: routeRole, tab: routeTab } = useParams();

  const token = localStorage.getItem("sevoraToken");
  const currentUserId = String(user?.id || user?._id || "");
  const roles = user?.roles || ["customer"];
  const defaultRole = roles.includes("admin") ? "admin" : (roles[0] || "customer");

  const initialRole = routeRole && roles.includes(routeRole) ? routeRole : defaultRole;
  const initialTab = resolveTab(initialRole, routeTab);

  const [activeRole, setActiveRole] = useState(initialRole);
  const [tab, setTab] = useState(initialTab);

  const isEmployer = activeRole === "employer";
  const isDriver = activeRole === "driver";
  const isProvider = activeRole === "provider";
  const isCustomer = activeRole === "customer";
  const isAdmin = activeRole === "admin";
  const isWorker = isDriver || isProvider;
  const workerType = isDriver ? "driver" : "home_service";

  useEffect(() => {
    if (routeRole && roles.includes(routeRole) && routeRole !== activeRole) {
      setActiveRole(routeRole);
    }
  }, [routeRole, roles, activeRole]);

  useEffect(() => {
    const nextTab = resolveTab(activeRole, routeTab);
    if (nextTab && nextTab !== tab) {
      setTab(nextTab);
    }
  }, [routeTab, activeRole, tab]);

  const [city, setCity] = useState(user?.city || localStorage.getItem("sevoraCity") || "Rajpura");
  const [profile, setProfile] = useState({
    name: user?.name || "", phone: user?.phone || "",
    address: user?.address || "", city: user?.city || city
  });
  const [workerProfileId, setWorkerProfileId] = useState("");
  const [workerProfile, setWorkerProfile] = useState({
    skills: "", serviceCategories: isDriver ? "Driver" : "Plumbing, Electrical",
    serviceAreas: city, basePrice: "", availability: isDriver ? "unavailable" : "available"
  });
  const [license, setLicense] = useState(null);
  const [licenseInfo, setLicenseInfo] = useState(null);
  const [licensePreviewUrl, setLicensePreviewUrl] = useState(null);
  const [workerVerificationStatus, setWorkerVerificationStatus] = useState("unverified");
  const [workerVerificationNote, setWorkerVerificationNote] = useState("");
  const [adminLicensePreviews, setAdminLicensePreviews] = useState({});
  const [verifyNotes, setVerifyNotes] = useState({});

  useEffect(() => {
    setProfile({
      name: user?.name || "",
      phone: user?.phone || "",
      address: user?.address || "",
      city: user?.city || localStorage.getItem("sevoraCity") || "Rajpura"
    });
  }, [user?.name, user?.phone, user?.address, user?.city]);

  useEffect(() => {
    return () => {
      if (licensePreviewUrl) URL.revokeObjectURL(licensePreviewUrl);
    };
  }, [licensePreviewUrl]);

  const loadLicensePreview = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE}/providers/me/driver-license`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const blob = await res.blob();
        const objectUrl = URL.createObjectURL(blob);
        setLicensePreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return objectUrl;
        });
      }
    } catch (e) {
      console.error("Could not fetch licence preview", e);
    }
  }, [token]);

  const [jobs, setJobs] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [receivedApplications, setReceivedApplications] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [requests, setRequests] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [myReports, setMyReports] = useState([]);
  const [search, setSearch] = useState("");
  const [filterCity, setFilterCity] = useState(city);
  const [filterCategory, setFilterCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [coverLetters, setCoverLetters] = useState({});
  const [jobForm, setJobForm] = useState({ title: "", description: "", category: "Driver", locality: city, employmentType: "part_time", salaryMin: "", salaryMax: "", business: "" });
  const [showCustomBusiness, setShowCustomBusiness] = useState(false);
  const [customBiz, setCustomBiz] = useState({ name: "", category: "Local Services", address: user?.address || "", locality: city || "Rajpura", description: "" });
  const [businessForm, setBusinessForm] = useState({ name: "", description: "", category: "Local Services", address: "", locality: city });
  const [requestForm, setRequestForm] = useState({ requestType: "home_service", category: "Plumbing", title: "", description: "", locality: city, address: user?.address || "", scheduledAt: futureDate(), estimatedPrice: "", pickup: "", destination: "", tripType: "one_way", vehicleTransmission: "manual" });
  const [bookingForm, setBookingForm] = useState({ serviceId: "", bookingType: "home_service", city, address: user?.address || "", customerPhone: user?.phone || "", scheduledAt: futureDate(), durationMinutes: "60", serviceDescription: "", pickup: "", destination: "", tripType: "one_way", note: "" });
  const [reviewDrafts, setReviewDrafts] = useState({});
  const [reportForm, setReportForm] = useState({ targetType: "booking", targetId: "", reason: "", details: "" });
  const [adminData, setAdminData] = useState({ stats: {}, users: [], jobs: [], bookings: [], requests: [], providers: [], businesses: [], reports: [] });
  const [adminSearch, setAdminSearch] = useState("");
  const [passwords, setPasswords] = useState({ current: "", newPass: "", confirm: "" });
  const [passwordNotice, setPasswordNotice] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [avatarFailedIds, setAvatarFailedIds] = useState({});

  const api = useCallback(async (path, options = {}) => {
    const headers = { ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) };
    const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) {
      onLogout?.();
      const err = new Error(data.message || "Your session has expired. Please log in again.");
      err.status = 401;
      throw err;
    }
    if (!response.ok) { const err = new Error(data.message || `Request failed (${response.status})`); err.status = response.status; throw err; }
    return data;
  }, [token, onLogout]);

  const loadAll = useCallback(async () => {
    if (!token) return;
    setLoading(true); setError("");
    const requestTypeParam = isWorker ? `&requestType=${encodeURIComponent(workerType)}` : "";
    const tasks = [
      ["jobs", `/jobs?locality=${encodeURIComponent(filterCity)}&limit=100${filterCategory ? `&category=${encodeURIComponent(filterCategory)}` : ""}`, (d) => setJobs(d.jobs || [])],
      ["apps", "/applications/my", (d) => setMyApplications(d.applications || [])],
      ["bookings", "/bookings/my", (d) => setBookings(d.bookings || [])],
      ["requests", `/service-requests?locality=${encodeURIComponent(filterCity)}${requestTypeParam}`, (d) => setRequests(d.requests || [])],
      ["myRequests", "/service-requests/my", (d) => setMyRequests(d.requests || [])],
      ["services", "/services?limit=100", (d) => setServices(d.services || [])],
      ["myReports", "/reports/my", (d) => setMyReports(d.reports || [])]
    ];
    if (isAdmin) {
      tasks.push(["adminData", "/admin/overview", (d) => setAdminData(d)]);
    }
    if (isEmployer) {
      tasks.push(["businesses", "/businesses/my", (d) => {
        const list = d.businesses || []; setBusinesses(list);
        setJobForm((p) => ({ ...p, business: p.business || (list[0]?._id || "") }));
      }]);
      tasks.push(["myJobs", "/jobs/my", (d) => setMyJobs(d.jobs || [])]);
      tasks.push(["received", "/applications/received", (d) => setReceivedApplications(d.applications || [])]);
    }
    if (isWorker) {
      tasks.push(["workerProfile", "/providers/me", (d) => {
        const p = d.profile;
        if (p) {
          setWorkerProfileId(String(p._id || ""));
          setWorkerProfile({
            skills: (p.skills || []).join(", "),
            serviceCategories: (p.serviceCategories || []).join(", "),
            serviceAreas: (p.serviceAreas || []).join(", "),
            basePrice: p.basePrice ?? "",
            availability: p.availability || (isDriver && !p.driverLicense?.uploadedAt ? "unavailable" : "available")
          });
          setLicenseInfo(p.driverLicense || null);
          setWorkerVerificationStatus(p.verificationStatus || "unverified");
          setWorkerVerificationNote(p.verificationNote || "");
          if (p.driverLicense?.status === "uploaded") loadLicensePreview();
        } else {
          setWorkerProfileId("");
          setLicenseInfo(null);
          setWorkerVerificationStatus("unverified");
          setWorkerVerificationNote("");
        }
      }]);
    }
    const results = await Promise.allSettled(tasks.map(async ([key, path, apply]) => {
      try {
        const data = await api(path);
        apply(data);
        return key;
      } catch (err) {
        if (key === "workerProfile" && err.status === 404) {
          setWorkerProfileId("");
          return key;
        }
        throw err;
      }
    }));
    const rejected = results.map((r, i) => r.status === "rejected" ? { key: tasks[i][0], reason: r.reason } : null).filter(Boolean);
    if (rejected.length) {
      const hasNetworkError = rejected.some(({ reason }) =>
        reason?.name === "TypeError" || /failed to fetch|networkerror|load failed/i.test(reason?.message || "")
      );
      if (hasNetworkError) {
        setError(`Cannot reach the Sevora API server (${API_BASE}). Make sure the backend server is running and click Refresh.`);
      } else {
        setError(rejected.map(({ key, reason }) => `${key}: ${reason.message}`).join(" · "));
      }
    }
    setLoading(false);
  }, [api, token, filterCity, filterCategory, isEmployer, isWorker, isDriver, workerType, isAdmin, loadLicensePreview]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const jobFilterCategories = useMemo(() => {
    const merged = new Set(categories);
    jobs.forEach((j) => { if (j.category) merged.add(j.category); });
    return [...merged];
  }, [jobs]);

  const appliedJobMap = useMemo(() => {
    const map = new Map();
    myApplications.forEach((a) => {
      const jid = String(a.job?._id || a.job || "");
      if (jid) map.set(jid, a);
    });
    return map;
  }, [myApplications]);

  const visibleJobs = useMemo(() => jobs.filter((j) => {
    const q = search.trim().toLowerCase();
    const text = [j.title, j.description, j.category, j.locality, j.business?.name].join(" ").toLowerCase();
    return !q || text.includes(q);
  }), [jobs, search]);

  const myPostedRequests = useMemo(
    () => myRequests.filter((r) => String(r.customer?._id || r.customer) === currentUserId),
    [myRequests, currentUserId]
  );

  const myAcceptedRequests = useMemo(
    () => myRequests.filter((r) => String(r.customer?._id || r.customer) !== currentUserId),
    [myRequests, currentUserId]
  );

  const selectedBookingService = useMemo(
    () => services.find((s) => s._id === bookingForm.serviceId) || null,
    [services, bookingForm.serviceId]
  );

  const estimatedBookingPrice = useMemo(() => {
    if (!selectedBookingService || selectedBookingService.pricingType === "quote" || typeof selectedBookingService.basePrice !== "number") {
      return null;
    }
    const mins = Math.max(15, Number(bookingForm.durationMinutes) || 60);
    return selectedBookingService.pricingType === "hourly"
      ? selectedBookingService.basePrice * Math.ceil(mins / 60)
      : selectedBookingService.basePrice;
  }, [selectedBookingService, bookingForm.durationMinutes]);

  const notificationItems = useMemo(() => {
    const items = [];
    if (isDriver && !licenseInfo?.uploadedAt) {
      items.push({
        id: "driver-lic",
        tag: "Action Required",
        tagClass: "status-pending",
        time: "Profile check",
        title: "Upload Your Driving Licence",
        body: "Upload a PDF, JPG, or PNG driving licence to mark yourself available for trips.",
        actionTab: "worker",
        actionLabel: "Upload Licence"
      });
    }
    bookings.forEach((b) => {
      const isBProvider = !!(workerProfileId && String(b.provider?._id || b.provider) === workerProfileId);
      if (isBProvider && b.status === "pending") {
        items.push({
          id: `bk-${b._id}`,
          tag: "New Request",
          tagClass: "status-pending",
          time: new Date(b.scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
          title: `Incoming Booking: ${b.service?.name || b.serviceDescription || pretty(b.bookingType)}`,
          body: `${b.customer?.name || "Customer"} in ${b.city || "your area"} is awaiting confirmation.`,
          actionTab: "activity",
          actionLabel: "Respond"
        });
      } else if (!isBProvider && b.status === "completed" && !b.review) {
        items.push({
          id: `rev-${b._id}`,
          tag: "Leave Review",
          tagClass: "status-completed",
          time: new Date(b.scheduledAt).toLocaleDateString("en-IN"),
          title: `Rate Your Experience: ${b.service?.name || b.serviceDescription || pretty(b.bookingType)}`,
          body: "Your service is completed. Share a rating and review to help the community.",
          actionTab: "activity",
          actionLabel: "Rate Now"
        });
      }
    });
    if (isEmployer) {
      const pendingApps = receivedApplications.filter((a) => a.status === "submitted").length;
      if (pendingApps > 0) {
        items.push({
          id: "emp-apps",
          tag: "New Applicants",
          tagClass: "status-submitted",
          time: "Hiring",
          title: `${pendingApps} Job Application${pendingApps > 1 ? "s" : ""} Awaiting Review`,
          body: "Review candidate contact details and shortlist or select applicants.",
          actionTab: "applicants",
          actionLabel: "Review Applicants"
        });
      }
    }
    if (isAdmin && (adminData.stats?.openReports || 0) > 0) {
      items.push({
        id: "adm-reports",
        tag: "Admin Alert",
        tagClass: "status-pending",
        time: "Moderation",
        title: `${adminData.stats.openReports} Open Safety Report${adminData.stats.openReports > 1 ? "s" : ""}`,
        body: "Review user-submitted reports and update moderation statuses.",
        actionTab: "admin-reports",
        actionLabel: "Open Reports"
      });
    }
    return items;
  }, [isDriver, licenseInfo, bookings, workerProfileId, isEmployer, receivedApplications, isAdmin, adminData.stats?.openReports]);

  async function runAction(key, action, success) {
    setBusy(key); setError(""); setNotice("");
    try { await action(); setNotice(success); await loadAll(); }
    catch (e) { setError(e.message || "Something went wrong."); }
    finally { setBusy(""); }
  }

  const [avatarUploading, setAvatarUploading] = useState(false);

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    setError("");
    setNotice("");
    try {
      const formData = new FormData();
      formData.append("avatar", file);

      const res = await fetch(`${API_BASE}/auth/me/avatar`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Failed to upload profile photo.");

      const updated = data.user || data;
      const nextUser = { ...user, ...updated };
      localStorage.setItem("sevoraUser", JSON.stringify(nextUser));
      onUserUpdated?.(nextUser);
      setNotice("Profile photo uploaded successfully via Multer!");
    } catch (err) {
      setError(err.message || "Failed to upload profile photo.");
    } finally {
      setAvatarUploading(false);
      e.target.value = "";
    }
  }

  const switchActiveRole = (newRole) => {
    if (!roles.includes(newRole)) {
      setError(`Your account does not have the ${ROLE_LABELS[newRole] || newRole} role.`);
      return;
    }
    const nextTab = newRole === "admin" ? "admin-overview" : "overview";
    setActiveRole(newRole);
    setTab(nextTab);
    navigate(`/app/${newRole}/${nextTab}`);
  };

  const handleTabChange = (newTab) => {
    const resolved = resolveTab(activeRole, newTab);
    setTab(resolved);
    navigate(`/app/${activeRole}/${resolved}`);
  };

  async function handleChangePassword(e) {
    e.preventDefault();
    setPasswordNotice("");
    setPasswordError("");
    if (passwords.newPass.length < 8) {
      setPasswordError("New password must be at least 8 characters long.");
      return;
    }
    if (passwords.newPass !== passwords.confirm) {
      setPasswordError("New passwords do not match.");
      return;
    }
    await runAction("password", async () => {
      await api("/auth/password", {
        method: "PATCH",
        body: JSON.stringify({ currentPassword: passwords.current, newPassword: passwords.newPass })
      });
      setPasswordNotice("Password updated successfully!");
      setPasswords({ current: "", newPass: "", confirm: "" });
    }, "Password updated successfully!");
  }

  async function saveProfile(e) {
    e.preventDefault();
    await runAction("profile", async () => {
      const data = await api("/auth/me", { method: "PATCH", body: JSON.stringify(profile) });
      const updated = data.user || data;
      const next = { ...user, ...updated };
      localStorage.setItem("sevoraUser", JSON.stringify(next));
      onUserUpdated?.(next);
      setProfile({ name: next.name || "", phone: next.phone || "", address: next.address || "", city: next.city || city });
      setCity(next.city || city); localStorage.setItem("sevoraCity", next.city || city);
    }, "Profile saved successfully.");
  }

  async function saveWorkerProfile(e) {
    e.preventDefault();
    await runAction("worker", async () => {
      await api("/providers/me", { method: "POST", body: JSON.stringify({
        providerType: workerType,
        skills: workerProfile.skills.split(",").map(s => s.trim()).filter(Boolean),
        serviceCategories: workerProfile.serviceCategories.split(",").map(s => s.trim()).filter(Boolean),
        serviceAreas: workerProfile.serviceAreas.split(",").map(s => s.trim()).filter(Boolean),
        basePrice: workerProfile.basePrice === "" ? null : Number(workerProfile.basePrice),
        availability: workerProfile.availability
      }) });
    }, "Worker profile saved.");
  }

  async function uploadLicense(e) {
    e.preventDefault();
    if (!license) { setError("Choose a driving licence file first."); return; }
    await runAction("license", async () => {
      const form = new FormData(); form.append("license", license);
      const data = await api("/providers/me/driver-license", { method: "POST", body: form });
      setLicense(null); setLicenseInfo(data.license || data.driverLicense || { uploadedAt: new Date().toISOString() });
      await loadLicensePreview();
    }, "Driving licence uploaded successfully.");
  }

  async function createBusiness(e) {
    e.preventDefault();
    await runAction("business", async () => {
      const data = await api("/businesses", { method: "POST", body: JSON.stringify(businessForm) });
      const business = data.business;
      if (business?._id) setJobForm(p => ({ ...p, business: business._id }));
      setBusinessForm({ name: "", description: "", category: "Local Services", address: "", locality: city });
    }, "Business added successfully.");
  }

  async function quickCreateBusiness() {
    await runAction("quick-business", async () => {
      const employerName = user?.name ? `${user.name}'s Hiring Profile` : "Local Employer Profile";
      const payload = {
        name: employerName,
        category: jobForm.category || "Local Services",
        locality: jobForm.locality || city || "Rajpura",
        address: user?.address || `Main Area, ${jobForm.locality || city || "Rajpura"}`,
        description: `Direct hiring profile for ${user?.name || "Employer"}`
      };
      const data = await api("/businesses", { method: "POST", body: JSON.stringify(payload) });
      const business = data.business;
      if (business?._id) {
        setBusinesses(prev => [business, ...prev]);
        setJobForm(p => ({ ...p, business: business._id }));
      }
    }, "Employer profile created & selected! You can now publish your job.");
  }

  async function saveCustomBusiness() {
    if (!customBiz.name?.trim()) { setError("Please enter a business or employer name."); return; }
    await runAction("custom-business", async () => {
      const payload = {
        name: customBiz.name.trim(),
        category: customBiz.category || jobForm.category || "Local Services",
        locality: customBiz.locality || jobForm.locality || city || "Rajpura",
        address: customBiz.address?.trim() || user?.address || `Main Area, ${customBiz.locality || city || "Rajpura"}`,
        description: customBiz.description || `Hiring profile for ${customBiz.name}`
      };
      const data = await api("/businesses", { method: "POST", body: JSON.stringify(payload) });
      const business = data.business;
      if (business?._id) {
        setBusinesses(prev => [business, ...prev]);
        setJobForm(p => ({ ...p, business: business._id }));
        setShowCustomBusiness(false);
      }
    }, "Business created & selected successfully!");
  }

  async function postJob(e) {
    e.preventDefault();
    let selectedBusinessId = jobForm.business;

    if (!selectedBusinessId) {
      if (businesses.length > 0) {
        selectedBusinessId = businesses[0]._id;
        setJobForm(p => ({ ...p, business: selectedBusinessId }));
      } else {
        try {
          const employerName = user?.name ? `${user.name}'s Hiring Profile` : "Local Employer Profile";
          const autoPayload = {
            name: employerName,
            category: jobForm.category || "Local Services",
            locality: jobForm.locality || city || "Rajpura",
            address: user?.address || `Main Area, ${jobForm.locality || city || "Rajpura"}`,
            description: `Direct hiring profile for ${user?.name || "Employer"}`
          };
          const bizData = await api("/businesses", { method: "POST", body: JSON.stringify(autoPayload) });
          const newBiz = bizData.business;
          if (newBiz?._id) {
            selectedBusinessId = newBiz._id;
            setBusinesses(prev => [newBiz, ...prev]);
            setJobForm(p => ({ ...p, business: newBiz._id }));
          }
        } catch (err) {
          setError(err.message || "Could not create a hiring profile for your job.");
          return;
        }
      }
    }

    if (!selectedBusinessId) {
      setError("Please create or select a business before posting a job.");
      return;
    }

    await runAction("post-job", async () => {
      await api("/jobs", { method: "POST", body: JSON.stringify({
        ...jobForm,
        business: selectedBusinessId,
        salaryMin: jobForm.salaryMin === "" ? undefined : Number(jobForm.salaryMin),
        salaryMax: jobForm.salaryMax === "" ? undefined : Number(jobForm.salaryMax)
      }) });
      setJobForm(p => ({ ...p, title: "", description: "", salaryMin: "", salaryMax: "", business: selectedBusinessId }));
    }, "Job posted successfully! It is now visible to candidates in Find Jobs.");
  }

  async function applyToJob(job) {
    await runAction(`apply-${job._id}`, async () => {
      await api("/applications", { method: "POST", body: JSON.stringify({
        jobId: job._id, city: filterCity, coverLetter: coverLetters[job._id] || ""
      }) });
      setCoverLetters(p => ({ ...p, [job._id]: "" }));
    }, "Application submitted successfully.");
  }

  async function updateApplication(id, status) {
    await runAction(`application-${id}`, async () => {
      await api(`/applications/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
    }, `Application marked ${pretty(status).toLowerCase()}.`);
  }

  async function createRequest(e) {
    e.preventDefault();
    await runAction("request", async () => {
      const payload = {
        requestType: requestForm.requestType, category: requestForm.category,
        title: requestForm.title, description: requestForm.description,
        locality: requestForm.locality, scheduledAt: new Date(requestForm.scheduledAt).toISOString(),
        ...(requestForm.estimatedPrice !== "" ? { estimatedPrice: Number(requestForm.estimatedPrice) } : {}),
        ...(requestForm.requestType === "home_service" ? { address: requestForm.address } : {
          trip: { pickup: requestForm.pickup, destination: requestForm.destination, tripType: requestForm.tripType, vehicleTransmission: requestForm.vehicleTransmission }
        })
      };
      await api("/service-requests", { method: "POST", body: JSON.stringify(payload) });
      setRequestForm(p => ({ ...p, title: "", description: "", estimatedPrice: "", scheduledAt: futureDate() }));
    }, "Service request posted successfully.");
  }

  async function acceptRequest(request) {
    await runAction(`accept-${request._id}`, async () => {
      await api(`/service-requests/${request._id}/accept`, { method: "POST", body: JSON.stringify({}) });
    }, "Request accepted! View it below under My Accepted Requests.");
  }

  async function updateRequestStatus(request, status) {
    await runAction(`request-status-${request._id}`, async () => {
      await api(`/service-requests/${request._id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
    }, `Request updated to ${pretty(status)}.`);
  }

  async function createBooking(e) {
    e.preventDefault();
    await runAction("booking", async () => {
      const service = services.find(s => s._id === bookingForm.serviceId);
      const payload = {
        ...(bookingForm.serviceId ? { serviceId: bookingForm.serviceId } : {}),
        bookingType: bookingForm.bookingType, city: bookingForm.city,
        scheduledAt: new Date(bookingForm.scheduledAt).toISOString(),
        durationMinutes: Number(bookingForm.durationMinutes),
        address: bookingForm.address,
        customerPhone: bookingForm.customerPhone,
        serviceDescription: service?.name || bookingForm.serviceDescription,
        note: bookingForm.note,
        ...(bookingForm.bookingType === "driver" ? {
          trip: { pickup: bookingForm.pickup, destination: bookingForm.destination, tripType: bookingForm.tripType }
        } : {})
      };
      await api("/bookings", { method: "POST", body: JSON.stringify(payload) });
      setBookingForm(p => ({ ...p, serviceId: "", serviceDescription: "", note: "", scheduledAt: futureDate() }));
    }, "Booking appointment confirmed.");
  }

  async function updateBooking(booking, status) {
    await runAction(`booking-${booking._id}`, async () => {
      await api(`/bookings/${booking._id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
    }, `Booking updated to ${pretty(status)}.`);
  }

  async function submitReview(booking) {
    const draft = reviewDrafts[booking._id] || {};
    await runAction(`review-${booking._id}`, async () => {
      await api("/reviews", { method: "POST", body: JSON.stringify({ bookingId: booking._id, rating: Number(draft.rating || 5), comment: draft.comment || "" }) });
    }, "Review submitted successfully.");
  }

  async function submitReport(e) {
    e.preventDefault();
    await runAction("submit-report", async () => {
      await api("/reports", {
        method: "POST",
        body: JSON.stringify(reportForm)
      });
      setReportForm({ targetType: "booking", targetId: "", reason: "", details: "" });
    }, "Safety report submitted. Our moderation team will review it.");
  }

  async function updateUserStatus(userId, isActive) {
    await runAction(`admin-user-${userId}`, async () => {
      await api(`/admin/users/${userId}/status`, { method: "PATCH", body: JSON.stringify({ isActive }) });
    }, isActive ? "User account activated." : "User account deactivated.");
  }

  async function updateAdminJobStatus(jobId, status) {
    await runAction(`admin-job-${jobId}`, async () => {
      await api(`/admin/jobs/${jobId}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
    }, `Job marked as ${status}.`);
  }

  async function verifyProvider(providerId, verificationStatus) {
    await runAction(`verify-provider-${providerId}`, async () => {
      await api(`/admin/providers/${providerId}/verification`, {
        method: "PATCH",
        body: JSON.stringify({ verificationStatus, verificationNote: verifyNotes[providerId] || "" })
      });
    }, `Provider marked as ${verificationStatus}.`);
  }

  async function previewProviderLicense(provider) {
    if (!token) return;
    setBusy(`preview-license-${provider._id}`);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/admin/providers/${provider._id}/driver-license`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Could not load driving licence file.");
      }
      const blob = await res.blob();
      const mime = res.headers.get("content-type") || provider.driverLicense?.mimeType || blob.type;
      const objectUrl = URL.createObjectURL(blob);
      setAdminLicensePreviews((prev) => {
        if (prev[provider._id]?.url) URL.revokeObjectURL(prev[provider._id].url);
        return { ...prev, [provider._id]: { url: objectUrl, mime } };
      });
    } catch (err) {
      setError(err.message || "Could not preview driving licence.");
    } finally {
      setBusy("");
    }
  }

  async function verifyBusiness(businessId, verificationStatus) {
    await runAction(`verify-business-${businessId}`, async () => {
      await api(`/admin/businesses/${businessId}/verification`, { method: "PATCH", body: JSON.stringify({ verificationStatus }) });
    }, `Business marked as ${verificationStatus}.`);
  }

  async function updateReportStatus(reportId, status) {
    await runAction(`report-${reportId}`, async () => {
      await api(`/reports/${reportId}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
    }, `Report marked ${status}.`);
  }

  const tabLabel = TAB_LABELS[tab] || "Dashboard";
  const currentUserCity = city || "Choose city";

  return (
    <AuthenticatedLayout
      user={user}
      activeRole={activeRole}
      onRoleChange={switchActiveRole}
      activeTab={tab}
      onTabChange={handleTabChange}
      onLogout={onLogout}
      onBackHome={() => (onBackHome ? onBackHome() : navigate("/"))}
      city={city}
      onCityChange={(newCity) => {
        setCity(newCity);
        setFilterCity(newCity);
        setProfile((p) => ({ ...p, city: newCity }));
        if (newCity) {
          setBookingForm((p) => ({ ...p, city: newCity }));
          setRequestForm((p) => ({ ...p, locality: newCity }));
          setJobForm((p) => ({ ...p, locality: newCity }));
          setBusinessForm((p) => ({ ...p, locality: newCity }));
          localStorage.setItem("sevoraCity", newCity);
        }
      }}
      cities={cities}
      notificationCount={notificationItems.length}
    >
      <div className="sev-dash-content">
        <div className="sev-dash-title-row">
            <div>
              <p className="sev-eyebrow">{ROLE_LABELS[activeRole]?.toUpperCase()} PORTAL</p>
              <h1>{tab === "overview" ? `Welcome, ${user?.name?.split(" ")[0] || "there"}` : tabLabel}</h1>
              <p className="sev-muted">
                {tab === "overview"
                  ? isDriver
                    ? "Manage your driving appointments, license documents and trip requests."
                    : isProvider
                    ? "Manage your service appointments, customer requests, and job opportunities."
                    : isEmployer
                    ? "Post job vacancies, manage your business, and hire local talent."
                    : "Track your booked services, arrange home help, and view appointments."
                  : `Manage your ${tabLabel.toLowerCase()} in ${currentUserCity}.`}
              </p>
            </div>
            <button className="sev-button sev-button-outline" onClick={loadAll} disabled={loading}>
              <RefreshCw size={15}/> {loading ? "Refreshing…" : "Refresh"}
            </button>
          </div>

          {error && <div className="sev-alert sev-alert-error">{error}</div>}
          {notice && <div className="sev-alert sev-alert-success"><CheckCircle2 size={17}/>{notice}</div>}

          {/* ADMIN OVERVIEW */}
          {isAdmin && tab === "admin-overview" && (
            <section className="sev-dash-section">
              <div style={{
                padding: "20px",
                borderRadius: "16px",
                background: "linear-gradient(135deg, #2b1725 0%, #4a213b 100%)",
                color: "#ffffff",
                marginBottom: "16px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "16px"
              }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                    <ShieldCheck size={22} color="#ffffff" />
                    <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: "#ffffff" }}>
                      Platform Administration Console
                    </h2>
                    <span className="sev-tag" style={{ background: "#ffffff", color: "#2b1725", fontWeight: 800 }}>
                      Administrator
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: "13px", color: "#f8d7e6" }}>
                    Full platform visibility: monitor users, verify providers and businesses, oversee bookings, and moderate reports.
                  </p>
                </div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button className="sev-button sev-button-outline" onClick={() => handleTabChange("admin-verifications")}>
                    Verification Queue
                  </button>
                  <button className="sev-button sev-button-primary" onClick={loadAll}>
                    <RefreshCw size={14} /> Refresh Live Data
                  </button>
                </div>
              </div>

              {/* KPI Stat Cards */}
              <div className="sev-stat-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))" }}>
                <article style={{ borderTop: "3px solid #ef438b" }}>
                  <span>Total Users</span>
                  <strong>{adminData.stats?.totalUsers || adminData.users?.length || 0}</strong>
                  <small>Registered accounts</small>
                </article>
                <article style={{ borderTop: "3px solid #7952b3" }}>
                  <span>Platform Jobs</span>
                  <strong>{adminData.stats?.totalJobs || adminData.jobs?.length || 0}</strong>
                  <small>Active & closed vacancies</small>
                </article>
                <article style={{ borderTop: "3px solid #00b4d8" }}>
                  <span>All Bookings</span>
                  <strong>{adminData.stats?.totalBookings || adminData.bookings?.length || 0}</strong>
                  <small>Service appointments</small>
                </article>
                <article style={{ borderTop: "3px solid #e76f51" }}>
                  <span>Providers & Drivers</span>
                  <strong>{adminData.stats?.totalProviders || adminData.providers?.length || 0}</strong>
                  <small>{adminData.stats?.totalBusinesses || 0} businesses</small>
                </article>
                <article style={{ borderTop: "3px solid #2a9d8f" }}>
                  <span>Service Requests</span>
                  <strong>{adminData.stats?.totalRequests || adminData.requests?.length || 0}</strong>
                  <small>{adminData.stats?.openReports || 0} open reports</small>
                </article>
              </div>

              {/* Split Quick Views: Recent Jobs & Recent Bookings */}
              <div className="sev-dash-cards">
                <div className="sev-panel">
                  <div className="sev-panel-head">
                    <h3>Recent Platform Jobs</h3>
                    <button className="sev-button sev-button-outline" onClick={() => handleTabChange("admin-jobs")}>
                      View All ({adminData.jobs?.length || 0})
                    </button>
                  </div>
                  <div className="sev-list">
                    {(adminData.jobs || []).slice(0, 4).map(j => (
                      <article className="sev-item-card" key={j._id} style={{ padding: "12px 16px" }}>
                        <div className="sev-item-top">
                          <span className={`sev-tag status-${j.status}`}>{pretty(j.status)}</span>
                          <small>{j.locality}</small>
                        </div>
                        <h4 style={{ margin: "6px 0 2px", fontSize: "14px" }}>{j.title}</h4>
                        <p style={{ margin: 0, fontSize: "11px", color: "#8d7886" }}>
                          Posted by {j.postedBy?.name || "Employer"} · {j.business?.name || "Business"} · {money(j.salaryMin)}{j.salaryMax ? ` – ${money(j.salaryMax)}` : ""}
                        </p>
                      </article>
                    ))}
                    {!adminData.jobs?.length && <p className="sev-muted">No jobs posted yet.</p>}
                  </div>
                </div>

                <div className="sev-panel">
                  <div className="sev-panel-head">
                    <h3>Recent Bookings & Appointments</h3>
                    <button className="sev-button sev-button-outline" onClick={() => handleTabChange("admin-bookings")}>
                      View All ({adminData.bookings?.length || 0})
                    </button>
                  </div>
                  <div className="sev-list">
                    {(adminData.bookings || []).slice(0, 4).map(b => (
                      <article className="sev-item-card" key={b._id} style={{ padding: "12px 16px" }}>
                        <div className="sev-item-top">
                          <span className={`sev-tag status-${b.status}`}>{pretty(b.status)}</span>
                          <small>{new Date(b.scheduledAt).toLocaleDateString()}</small>
                        </div>
                        <h4 style={{ margin: "6px 0 2px", fontSize: "14px" }}>{b.service?.name || b.serviceDescription || pretty(b.bookingType)}</h4>
                        <p style={{ margin: 0, fontSize: "11px", color: "#8d7886" }}>
                          Customer: {b.customer?.name || "User"} {b.customer?.phone ? `· ${b.customer.phone}` : ""} · Total: {money(b.quotedPrice)}
                        </p>
                      </article>
                    ))}
                    {!adminData.bookings?.length && <p className="sev-muted">No bookings recorded yet.</p>}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ADMIN ALL USERS */}
          {isAdmin && tab === "admin-users" && (
            <section className="sev-panel">
              <div className="sev-panel-head">
                <div>
                  <h2>All Registered Platform Users</h2>
                  <p className="sev-muted">Total of {adminData.users?.length || 0} user accounts on Sevora.</p>
                </div>
                <div style={{ display: "flex", gap: "10px" }}>
                  <input
                    placeholder="Search name, email, city..."
                    value={adminSearch}
                    onChange={e => setAdminSearch(e.target.value)}
                    style={{ minWidth: "220px", padding: "8px 12px", borderRadius: "10px", border: "1px solid #ead9e3", fontSize: "12px" }}
                  />
                </div>
              </div>
              <div className="sev-list">
                {(adminData.users || [])
                  .filter(u => `${u.name} ${u.email} ${u.city} ${u.phone} ${(u.roles || []).join(' ')}`.toLowerCase().includes(adminSearch.toLowerCase()))
                  .map(u => {
                    const isSelf = String(u._id) === currentUserId;
                    const avatarSrc = u.avatar && !avatarFailedIds[u._id] ? `${ASSET_BASE}${u.avatar}` : null;
                    return (
                      <article className="sev-item-card" key={u._id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                          <div style={{ width: "42px", height: "42px", borderRadius: "50%", background: "#ffe4ef", color: "#bd2f70", display: "grid", placeItems: "center", fontWeight: 800, fontSize: "16px", overflow: "hidden" }}>
                            {avatarSrc ? (
                              <img src={avatarSrc} alt={u.name} onError={() => setAvatarFailedIds(p => ({ ...p, [u._id]: true }))} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            ) : (
                              (u.name || "U").slice(0, 1).toUpperCase()
                            )}
                          </div>
                          <div>
                            <h3 style={{ margin: 0, fontSize: "15px" }}>{u.name}</h3>
                            <p style={{ margin: "2px 0 0", fontSize: "11px", color: "#8d7886" }}>
                              {u.email} · {u.phone || "No phone"} · {u.city || "No city specified"}
                            </p>
                          </div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          {(u.roles || ["customer"]).map(r => (
                            <span key={r} className="sev-tag" style={{ background: r === "admin" ? "#2b1725" : r === "employer" ? "#fff0f6" : "#f1edff", color: r === "admin" ? "#ffffff" : r === "employer" ? "#c72e74" : "#7952b3" }}>
                              {r.toUpperCase()}
                            </span>
                          ))}
                          <span className={`sev-tag ${u.isActive === false ? "status-rejected" : "status-verified"}`}>
                            {u.isActive === false ? "Inactive" : "Active"}
                          </span>
                          <small style={{ color: "#a08b99", fontSize: "10px" }}>
                            Joined {new Date(u.createdAt).toLocaleDateString()}
                          </small>
                          {!isSelf && (
                            <button
                              type="button"
                              className="sev-button sev-button-outline"
                              disabled={busy === `admin-user-${u._id}`}
                              onClick={() => updateUserStatus(u._id, u.isActive === false)}
                            >
                              {u.isActive === false ? "Activate" : "Deactivate"}
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                {!adminData.users?.length && <Empty message="No registered users found." />}
              </div>
            </section>
          )}

          {/* ADMIN VERIFICATIONS */}
          {isAdmin && tab === "admin-verifications" && (
            <section className="sev-dash-section">
              <div className="sev-panel">
                <div className="sev-panel-head">
                  <div>
                    <h2>Service Providers & Drivers</h2>
                    <p className="sev-muted">Approve or reject worker and driver verification statuses.</p>
                  </div>
                  <input
                    placeholder="Filter providers by name, city, skill..."
                    value={adminSearch}
                    onChange={e => setAdminSearch(e.target.value)}
                    style={{ minWidth: "220px", padding: "8px 12px", borderRadius: "10px", border: "1px solid #ead9e3", fontSize: "12px" }}
                  />
                </div>
                <div className="sev-list">
                  {(adminData.providers || [])
                    .filter(p => `${p.user?.name} ${p.user?.email} ${p.providerType} ${(p.serviceAreas || []).join(' ')} ${(p.skills || []).join(' ')}`.toLowerCase().includes(adminSearch.toLowerCase()))
                    .map(p => {
                      const preview = adminLicensePreviews[p._id];
                      const hasUploadedLicense = p.driverLicense?.status === "uploaded";
                      return (
                        <article className="sev-item-card" key={p._id}>
                          <div className="sev-item-top">
                            <span className={`sev-tag status-${p.verificationStatus}`}>{pretty(p.verificationStatus)}</span>
                            <small>{pretty(p.providerType)} · Availability: {pretty(p.availability)}</small>
                          </div>
                          <h3>{p.user?.name || "Service Provider"}</h3>
                          <p>{p.user?.email} · {p.user?.phone || "No phone"} · Areas: {(p.serviceAreas || []).join(", ") || "Not set"}</p>
                          <div className="sev-item-meta">
                            <span><Wrench size={14} /> Skills: {(p.skills || []).join(", ") || "None listed"}</span>
                            {p.providerType === "driver" && (
                              <span><FileText size={14} /> Licence: {pretty(p.driverLicense?.status || "not_submitted")}</span>
                            )}
                            <span><Star size={14} /> Rating: {p.averageRating || 0} ({p.completedJobs || 0} completed)</span>
                          </div>
                          {p.verificationNote && (
                            <p style={{ fontSize: "12px", color: "#7a5c6e" }}><strong>Review note:</strong> {p.verificationNote}</p>
                          )}
                          {preview && (
                            <div style={{ margin: "12px 0", padding: "12px", borderRadius: "12px", border: "1px solid #e2e8f0", background: "#f8fafc" }}>
                              {(preview.mime === "application/pdf" || /\.pdf$/i.test(p.driverLicense?.originalName || "")) ? (
                                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px" }}>
                                  <span style={{ fontSize: "12px", fontWeight: 700, color: "#334155" }}>PDF Licence: {p.driverLicense?.originalName || "driver-licence.pdf"}</span>
                                  <a href={preview.url} target="_blank" rel="noopener noreferrer" className="sev-button sev-button-outline" style={{ textDecoration: "none" }}>
                                    <ExternalLink size={14} /> Open PDF Document
                                  </a>
                                </div>
                              ) : (
                                <div style={{ textAlign: "center" }}>
                                  <img src={preview.url} alt={`${p.user?.name || "Driver"} licence`} style={{ maxWidth: "100%", maxHeight: "220px", borderRadius: "8px", objectFit: "contain" }} />
                                  <div style={{ marginTop: "8px" }}>
                                    <a href={preview.url} target="_blank" rel="noopener noreferrer" className="sev-button sev-button-outline" style={{ textDecoration: "none" }}>
                                      <ExternalLink size={14} /> Open Full Image
                                    </a>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                          <div style={{ marginTop: "10px" }}>
                            <input
                              placeholder="Optional verification note (e.g. Clear DL verified, or reason for rejection)"
                              value={verifyNotes[p._id] || ""}
                              onChange={e => setVerifyNotes(prev => ({ ...prev, [p._id]: e.target.value }))}
                              style={{ width: "100%", padding: "9px 12px", borderRadius: "10px", border: "1px solid #ead9e3", fontSize: "12px" }}
                            />
                          </div>
                          <div className="sev-inline-actions">
                            {p.providerType === "driver" && hasUploadedLicense && (
                              <button type="button" className="sev-button sev-button-outline" disabled={busy === `preview-license-${p._id}`} onClick={() => previewProviderLicense(p)}>
                                <FileText size={14} /> {preview ? "Refresh Licence" : "Inspect Licence"}
                              </button>
                            )}
                            {p.verificationStatus !== "verified" && (
                              <button className="sev-button sev-button-primary" disabled={busy === `verify-provider-${p._id}`} onClick={() => verifyProvider(p._id, "verified")}>
                                Approve / Verify
                              </button>
                            )}
                            {p.verificationStatus !== "rejected" && (
                              <button className="sev-button sev-button-outline" disabled={busy === `verify-provider-${p._id}`} onClick={() => verifyProvider(p._id, "rejected")}>
                                Reject
                              </button>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  {!adminData.providers?.length && <Empty message="No provider profiles registered yet." />}
                </div>
              </div>

              <div className="sev-panel">
                <div className="sev-panel-head">
                  <div>
                    <h2>Employer Businesses</h2>
                    <p className="sev-muted">Verify local employers posting job vacancies.</p>
                  </div>
                </div>
                <div className="sev-list">
                  {(adminData.businesses || [])
                    .filter(b => `${b.name} ${b.category} ${b.locality} ${b.owner?.name}`.toLowerCase().includes(adminSearch.toLowerCase()))
                    .map(b => (
                      <article className="sev-item-card" key={b._id}>
                        <div className="sev-item-top">
                          <span className={`sev-tag status-${b.verificationStatus}`}>{pretty(b.verificationStatus)}</span>
                          <small>{b.locality}</small>
                        </div>
                        <h3>{b.name}</h3>
                        <p>{b.category} · {b.address}</p>
                        <div className="sev-item-meta">
                          <span><UserRound size={14} /> Owner: {b.owner?.name || "Employer"} ({b.owner?.email || ""})</span>
                        </div>
                        <div className="sev-inline-actions">
                          {b.verificationStatus !== "verified" && (
                            <button className="sev-button sev-button-primary" disabled={busy === `verify-business-${b._id}`} onClick={() => verifyBusiness(b._id, "verified")}>
                              Verify Business
                            </button>
                          )}
                          {b.verificationStatus !== "rejected" && (
                            <button className="sev-button sev-button-outline" disabled={busy === `verify-business-${b._id}`} onClick={() => verifyBusiness(b._id, "rejected")}>
                              Reject
                            </button>
                          )}
                        </div>
                      </article>
                    ))}
                  {!adminData.businesses?.length && <Empty message="No businesses registered yet." />}
                </div>
              </div>
            </section>
          )}

          {/* ADMIN ALL JOBS */}
          {isAdmin && tab === "admin-jobs" && (
            <section className="sev-panel">
              <div className="sev-panel-head">
                <div>
                  <h2>All Platform Job Listings</h2>
                  <p className="sev-muted">Manage and audit all jobs posted by employers.</p>
                </div>
                <input
                  placeholder="Filter jobs by title, trade, employer..."
                  value={adminSearch}
                  onChange={e => setAdminSearch(e.target.value)}
                  style={{ minWidth: "220px", padding: "8px 12px", borderRadius: "10px", border: "1px solid #ead9e3", fontSize: "12px" }}
                />
              </div>
              <div className="sev-list">
                {(adminData.jobs || [])
                  .filter(j => `${j.title} ${j.category} ${j.locality} ${j.postedBy?.name} ${j.business?.name}`.toLowerCase().includes(adminSearch.toLowerCase()))
                  .map(j => (
                    <article className="sev-item-card" key={j._id}>
                      <div className="sev-item-top">
                        <span className={`sev-tag status-${j.status}`}>{pretty(j.status)}</span>
                        <small>Posted {new Date(j.createdAt).toLocaleDateString()}</small>
                      </div>
                      <h3>{j.title}</h3>
                      <p>{j.description}</p>
                      <div className="sev-item-meta">
                        <span><Building2 size={14} />{j.business?.name || "Employer Business"}</span>
                        <span><MapPin size={14} />{j.locality}</span>
                        <span><UserRound size={14} />Posted by: {j.postedBy?.name || "User"} ({j.postedBy?.email})</span>
                        <strong>{money(j.salaryMin)}{j.salaryMax ? ` – ${money(j.salaryMax)}` : ""}</strong>
                      </div>
                      <div className="sev-inline-actions">
                        {j.status === "open" ? (
                          <button className="sev-button sev-button-outline" disabled={busy === `admin-job-${j._id}`} onClick={() => updateAdminJobStatus(j._id, "closed")}>
                            Close Job Listing
                          </button>
                        ) : (
                          <button className="sev-button sev-button-outline" disabled={busy === `admin-job-${j._id}`} onClick={() => updateAdminJobStatus(j._id, "open")}>
                            Reopen Job Listing
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                {!adminData.jobs?.length && <Empty message="No platform jobs posted yet." />}
              </div>
            </section>
          )}

          {/* ADMIN ALL BOOKINGS */}
          {isAdmin && tab === "admin-bookings" && (
            <section className="sev-panel">
              <div className="sev-panel-head">
                <div>
                  <h2>All Bookings & Service Appointments</h2>
                  <p className="sev-muted">Track customer appointments and assigned workers across Sevora.</p>
                </div>
                <input
                  placeholder="Filter by customer, service, city..."
                  value={adminSearch}
                  onChange={e => setAdminSearch(e.target.value)}
                  style={{ minWidth: "220px", padding: "8px 12px", borderRadius: "10px", border: "1px solid #ead9e3", fontSize: "12px" }}
                />
              </div>
              <div className="sev-list">
                {(adminData.bookings || [])
                  .filter(b => `${b.service?.name} ${b.serviceDescription} ${b.customer?.name} ${b.customer?.phone} ${b.city} ${b.status}`.toLowerCase().includes(adminSearch.toLowerCase()))
                  .map(b => (
                    <article className="sev-item-card" key={b._id}>
                      <div className="sev-item-top">
                        <span className={`sev-tag status-${b.status}`}>
                          {pretty(b.status)}
                        </span>
                        <small>Scheduled: {new Date(b.scheduledAt).toLocaleString()}</small>
                      </div>
                      <h3>{b.service?.name || b.serviceDescription || pretty(b.bookingType)}</h3>
                      <div className="sev-item-meta">
                        <span><UserRound size={14} />Customer: {b.customer?.name || "User"} ({b.customerPhone || b.customer?.phone || "No phone"})</span>
                        <span><MapPin size={14} />{b.city || b.address || "Local"}</span>
                        <span><Clock3 size={14} />{b.durationMinutes || 60} mins</span>
                        <strong>{money(b.quotedPrice)}</strong>
                      </div>
                      {b.note && <p style={{ fontSize: "12px" }}><strong>Note:</strong> {b.note}</p>}
                      {b.provider && (
                        <p style={{ margin: "4px 0 0", fontSize: "11px", color: "#6e4f62" }}>
                          Assigned Worker: <strong>{b.provider.name}</strong> {b.provider.phone ? `(${b.provider.phone})` : ""}
                        </p>
                      )}
                    </article>
                  ))}
                {!adminData.bookings?.length && <Empty message="No bookings recorded yet." />}
              </div>
            </section>
          )}

          {/* ADMIN ALL REQUESTS */}
          {isAdmin && tab === "admin-requests" && (
            <section className="sev-panel">
              <div className="sev-panel-head">
                <div>
                  <h2>All Customer Service Requests</h2>
                  <p className="sev-muted">Community posted tasks and worker assignments.</p>
                </div>
                <input
                  placeholder="Filter requests..."
                  value={adminSearch}
                  onChange={e => setAdminSearch(e.target.value)}
                  style={{ minWidth: "220px", padding: "8px 12px", borderRadius: "10px", border: "1px solid #ead9e3", fontSize: "12px" }}
                />
              </div>
              <div className="sev-list">
                {(adminData.requests || [])
                  .filter(r => `${r.title} ${r.customer?.name} ${r.locality} ${r.category}`.toLowerCase().includes(adminSearch.toLowerCase()))
                  .map(r => (
                    <article className="sev-item-card" key={r._id}>
                      <div className="sev-item-top">
                        <span className={`sev-tag status-${r.status}`}>{pretty(r.status)}</span>
                        <small>{new Date(r.scheduledAt).toLocaleString()}</small>
                      </div>
                      <h3>{r.title}</h3>
                      <p>{r.description}</p>
                      <div className="sev-item-meta">
                        <span><UserRound size={14} />By: {r.customer?.name || "User"}</span>
                        <span><MapPin size={14} />{r.locality}</span>
                        {r.acceptedProvider?.user?.name && (
                          <span><Wrench size={14} />Accepted by: {r.acceptedProvider.user.name}</span>
                        )}
                        {r.estimatedPrice != null && <strong>{money(r.estimatedPrice)}</strong>}
                      </div>
                    </article>
                  ))}
                {!adminData.requests?.length && <Empty message="No service requests found." />}
              </div>
            </section>
          )}

          {/* ADMIN REPORTS */}
          {isAdmin && tab === "admin-reports" && (
            <section className="sev-panel">
              <div className="sev-panel-head">
                <div>
                  <h2>Safety & Moderation Reports</h2>
                  <p className="sev-muted">Review issues reported by community members.</p>
                </div>
                <input
                  placeholder="Filter reports..."
                  value={adminSearch}
                  onChange={e => setAdminSearch(e.target.value)}
                  style={{ minWidth: "220px", padding: "8px 12px", borderRadius: "10px", border: "1px solid #ead9e3", fontSize: "12px" }}
                />
              </div>
              <div className="sev-list">
                {(adminData.reports || [])
                  .filter(r => `${r.reason} ${r.details} ${r.targetType} ${r.reporter?.name} ${r.status}`.toLowerCase().includes(adminSearch.toLowerCase()))
                  .map(r => (
                    <article className="sev-item-card" key={r._id}>
                      <div className="sev-item-top">
                        <span className={`sev-tag status-${r.status}`}>{pretty(r.status)}</span>
                        <small>{pretty(r.targetType)} · {new Date(r.createdAt).toLocaleString()}</small>
                      </div>
                      <h3>{r.reason}</h3>
                      {r.details && <p>{r.details}</p>}
                      <div className="sev-item-meta">
                        <span><UserRound size={14} />Reporter: {r.reporter?.name || "User"} ({r.reporter?.email || ""})</span>
                        <span>Target ID: {r.targetId}</span>
                      </div>
                      <div className="sev-inline-actions">
                        {["reviewing", "resolved", "dismissed"].filter(s => s !== r.status).map(s => (
                          <button key={s} className="sev-button sev-button-outline" disabled={busy === `report-${r._id}`} onClick={() => updateReportStatus(r._id, s)}>
                            Mark {pretty(s)}
                          </button>
                        ))}
                      </div>
                    </article>
                  ))}
                {!adminData.reports?.length && <Empty message="No reports submitted yet." />}
              </div>
            </section>
          )}

          {/* OVERVIEW TAB */}
          {tab === "overview" && (
            <section className="sev-dash-section">
              <div className="sev-stat-grid">
                {isDriver ? (
                  <>
                    <article><span>Assigned Trips</span><strong>{bookings.length}</strong><small>Ride appointments</small></article>
                    <article><span>Open Requests</span><strong>{requests.filter(r => r.requestType === "driver").length}</strong><small>Driver tasks in {filterCity}</small></article>
                    <article><span>Licence Status</span><strong style={{ fontSize: "18px" }}>{licenseInfo?.uploadedAt ? "Uploaded" : "Pending"}</strong><small>Verification record</small></article>
                    <article><span>Availability</span><strong style={{ fontSize: "18px" }}>{pretty(workerProfile.availability)}</strong><small>Driver status</small></article>
                  </>
                ) : isProvider ? (
                  <>
                    <article><span>Active Bookings</span><strong>{bookings.length}</strong><small>Customer appointments</small></article>
                    <article><span>Service Requests</span><strong>{requests.filter(r => r.requestType === "home_service").length}</strong><small>In {filterCity}</small></article>
                    <article><span>Applications</span><strong>{myApplications.length}</strong><small>Job applications</small></article>
                    <article><span>Availability</span><strong style={{ fontSize: "18px" }}>{pretty(workerProfile.availability)}</strong><small>Worker status</small></article>
                  </>
                ) : isEmployer ? (
                  <>
                    <article><span>Businesses</span><strong>{businesses.length}</strong><small>Registered businesses</small></article>
                    <article><span>Active Jobs</span><strong>{myJobs.length}</strong><small>Posted vacancies</small></article>
                    <article><span>Applicants</span><strong>{receivedApplications.length}</strong><small>Candidate submissions</small></article>
                    <article><span>City</span><strong style={{ fontSize: "20px" }}>{city}</strong><small>Hiring region</small></article>
                  </>
                ) : (
                  <>
                    <article><span>My Bookings</span><strong>{bookings.length}</strong><small>Service appointments</small></article>
                    <article><span>My Requests</span><strong>{myPostedRequests.length}</strong><small>Custom requests</small></article>
                    <article><span>Available Services</span><strong>{services.length}</strong><small>Catalogue options</small></article>
                    <article><span>Area</span><strong style={{ fontSize: "20px" }}>{city}</strong><small>Current city</small></article>
                  </>
                )}
              </div>

              <div className="sev-dash-cards">
                {isCustomer && (
                  <>
                    <article className="sev-dash-card sev-dash-card-feature">
                      <span className="sev-card-icon"><CalendarClock size={20}/></span>
                      <h3>Your Booked Appointments</h3>
                      <p>View confirmed bookings, matched professionals, and their contact details.</p>
                      <button className="sev-button sev-button-primary" onClick={() => handleTabChange("activity")}>
                        View My Bookings ({bookings.length})
                      </button>
                    </article>
                    <article className="sev-dash-card">
                      <span className="sev-card-icon lavender"><Plus size={20}/></span>
                      <h3>Book Home Service or Driver</h3>
                      <p>Choose household help, cleaning, cooking, plumbing, or a personal driver.</p>
                      <div className="sev-inline-actions">
                        <button className="sev-button sev-button-primary" onClick={() => handleTabChange("book")}>Book Service</button>
                        <button className="sev-button sev-button-outline" onClick={onBackHome}>Explore Catalogue</button>
                      </div>
                    </article>
                  </>
                )}

                {isDriver && (
                  <>
                    <article className="sev-dash-card sev-dash-card-feature">
                      <span className="sev-card-icon"><CarFront size={20}/></span>
                      <h3>Driver Trips & Bookings</h3>
                      <p>View upcoming customer rides, update trip progress, and complete journeys.</p>
                      <button className="sev-button sev-button-primary" onClick={() => handleTabChange("activity")}>
                        View Rides ({bookings.length})
                      </button>
                    </article>
                    <article className="sev-dash-card">
                      <span className="sev-card-icon lavender"><ShieldCheck size={20}/></span>
                      <h3>Driver Verification &amp; Licence</h3>
                      <div style={{ margin: "6px 0 8px", display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <span className={`sev-tag status-${workerVerificationStatus}`}>{pretty(workerVerificationStatus)}</span>
                        {licenseInfo?.uploadedAt && (
                          <span className="sev-tag status-completed">Licence Uploaded</span>
                        )}
                      </div>
                      {workerVerificationStatus === "verified" ? (
                        <p style={{ color: "#047857", fontWeight: 700, margin: "6px 0 10px" }}>Your driver profile and licence are verified.</p>
                      ) : workerVerificationStatus === "rejected" ? (
                        <p style={{ color: "#ae244e", fontWeight: 700, margin: "6px 0 10px" }}>
                          Verification rejected{workerVerificationNote ? `: ${workerVerificationNote}` : ". Please upload a clear driving licence."}
                        </p>
                      ) : licenseInfo?.uploadedAt ? (
                        <p style={{ color: "#95611b", fontWeight: 700, margin: "6px 0 10px" }}>Licence uploaded and pending administrator verification.</p>
                      ) : (
                        <p style={{ color: "#b45309", fontWeight: 700, margin: "6px 0 10px" }}>Action required: Upload your driving licence for verification.</p>
                      )}
                      <button className="sev-button sev-button-primary" onClick={() => handleTabChange("worker")}>
                        {licenseInfo?.uploadedAt ? "View / Manage Licence" : "Upload Licence Now"}
                      </button>
                    </article>
                  </>
                )}

                {isProvider && (
                  <>
                    <article className="sev-dash-card sev-dash-card-feature">
                      <span className="sev-card-icon"><ClipboardList size={20}/></span>
                      <h3>Service Appointments</h3>
                      <p>Accept new customer bookings, view addresses, and update job status.</p>
                      <button className="sev-button sev-button-primary" onClick={() => handleTabChange("activity")}>
                        View Appointments ({bookings.length})
                      </button>
                    </article>
                    <article className="sev-dash-card">
                      <span className="sev-card-icon lavender"><BriefcaseBusiness size={20}/></span>
                      <h3>Find Local Jobs</h3>
                      <p>Browse job vacancies posted by local employers in {city}.</p>
                      <button className="sev-button sev-button-outline" onClick={() => handleTabChange("jobs")}>
                        Browse Jobs ({jobs.length})
                      </button>
                    </article>
                  </>
                )}

                {isEmployer && (
                  <>
                    <article className="sev-dash-card sev-dash-card-feature">
                      <span className="sev-card-icon"><Plus size={20}/></span>
                      <h3>Post a New Vacancy</h3>
                      <p>Publish an open position for drivers, house help, or skilled workers.</p>
                      <button className="sev-button sev-button-primary" onClick={() => handleTabChange("post-job")}>
                        Post a Job Now
                      </button>
                    </article>
                    <article className="sev-dash-card">
                      <span className="sev-card-icon lavender"><ClipboardList size={20}/></span>
                      <h3>Candidate Applicants</h3>
                      <p>Review applicants, contact details, and shortlist candidates.</p>
                      <button className="sev-button sev-button-outline" onClick={() => handleTabChange("applicants")}>
                        View Applicants ({receivedApplications.length})
                      </button>
                    </article>
                  </>
                )}
              </div>
            </section>
          )}

          {/* BOOKINGS & ACTIVITY TAB */}
          {tab === "activity" && (
            <section className="sev-panel">
              <div className="sev-panel-head">
                <div>
                  <h2>{isDriver ? "Assigned Rides & Bookings" : isProvider ? "Assigned Service Bookings" : "My Bookings"}</h2>
                  <p className="sev-muted">Real-time appointments saved in the Sevora database.</p>
                </div>
                {isCustomer && (
                  <button className="sev-button sev-button-primary" onClick={() => handleTabChange("book")}>
                    <Plus size={15}/> Book New Service
                  </button>
                )}
              </div>

              <div className="sev-list">
                {bookings.map((b) => {
                  const providerName = b.provider?.user?.name || "Matched Professional";
                  const providerPhone = b.providerPhone || b.provider?.user?.phone || "";
                  const customerName = b.customer?.name || "Customer";
                  const customerPhone = b.customerPhone || b.customer?.phone || "";
                  const isBookingCustomer = String(b.customer?._id || b.customer) === currentUserId;
                  const isBookingProvider = !isBookingCustomer;
                  const isBusy = busy === `booking-${b._id}`;

                  return (
                    <article className="sev-item-card" key={b._id}>
                      <div className="sev-item-top">
                        <span className={`sev-tag status-${b.status}`}>
                          {pretty(b.status)}
                        </span>
                        <small>{new Date(b.scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</small>
                      </div>

                      <h3>{b.service?.name || b.serviceDescription || pretty(b.bookingType)}</h3>

                      {b.bookingType === "driver" && b.trip ? (
                        <p>
                          <strong>Pickup:</strong> {b.trip.pickup} → <strong>Destination:</strong> {b.trip.destination} ({pretty(b.trip.tripType)}
                          {b.trip.vehicleTransmission ? ` · ${pretty(b.trip.vehicleTransmission)}` : ""})
                        </p>
                      ) : (
                        <p><strong>Address:</strong> {b.address || b.city || "Service location"}</p>
                      )}

                      {b.note && (
                        <p style={{ fontSize: "12px", color: "#5e4554" }}><strong>Note:</strong> {b.note}</p>
                      )}
                      {b.status === "cancelled" && b.cancellationReason && (
                        <p style={{ fontSize: "12px", color: "#9b3030" }}><strong>Cancellation reason:</strong> {b.cancellationReason}</p>
                      )}

                      <div className="sev-item-meta">
                        {isBookingProvider ? (
                          <>
                            <span><UserRound size={14}/> Customer: {customerName}</span>
                            {customerPhone && (
                              <span><Phone size={14}/> <a href={`tel:${customerPhone}`}>{customerPhone}</a></span>
                            )}
                          </>
                        ) : (
                          <>
                            <span><UserRound size={14}/> Professional: {providerName}</span>
                            {providerPhone && (
                              <span><Phone size={14}/> <a href={`tel:${providerPhone}`}>{providerPhone}</a></span>
                            )}
                          </>
                        )}
                        <span><Clock3 size={14}/> {b.durationMinutes || 60} mins</span>
                        {b.quotedPrice != null && <strong>₹{Number(b.quotedPrice).toLocaleString("en-IN")}</strong>}
                        <span>ID: {b._id.slice(-6)}</span>
                      </div>

                      {/* WORKER WORKFLOW CONTROLS */}
                      {isBookingProvider && b.status === "pending" && (
                        <div className="sev-inline-actions">
                          <button className="sev-button sev-button-primary" disabled={isBusy} onClick={() => updateBooking(b, "accepted")}>Accept Booking</button>
                          <button className="sev-button sev-button-outline" disabled={isBusy} onClick={() => updateBooking(b, "rejected")}>Decline</button>
                        </div>
                      )}
                      {isBookingProvider && b.status === "accepted" && (
                        <div className="sev-inline-actions">
                          {b.bookingType === "driver" ? (
                            <button className="sev-button sev-button-primary" disabled={isBusy} onClick={() => updateBooking(b, "driver_arrived")}>Driver Arrived</button>
                          ) : (
                            <button className="sev-button sev-button-primary" disabled={isBusy} onClick={() => updateBooking(b, "in_progress")}>Start Service</button>
                          )}
                        </div>
                      )}
                      {isBookingProvider && b.status === "driver_arrived" && (
                        <div className="sev-inline-actions">
                          <button className="sev-button sev-button-primary" disabled={isBusy} onClick={() => updateBooking(b, "trip_started")}>Start Trip</button>
                        </div>
                      )}
                      {isBookingProvider && ["in_progress", "trip_started"].includes(b.status) && (
                        <div className="sev-inline-actions">
                          <button className="sev-button sev-button-primary" disabled={isBusy} onClick={() => updateBooking(b, "completed")}>Mark Completed</button>
                        </div>
                      )}

                      {/* CUSTOMER CONTROLS */}
                      {isBookingCustomer && ["pending", "accepted"].includes(b.status) && (
                        <div className="sev-inline-actions">
                          <button className="sev-button sev-button-outline" disabled={isBusy} onClick={() => updateBooking(b, "cancelled")}>
                            Cancel Booking
                          </button>
                        </div>
                      )}

                      {/* STAR REVIEW SYSTEM */}
                      {b.status === "completed" && isBookingCustomer && (
                        b.review ? (
                          <div className="sev-review-summary">
                            <div>
                              <strong style={{ color: "#ef438b" }}>{"★".repeat(b.review.rating || 5)}{"☆".repeat(Math.max(0, 5 - (b.review.rating || 5)))}</strong>
                              <span style={{ marginLeft: "8px", fontWeight: 700 }}>Rated {b.review.rating}/5</span>
                              {b.review.comment && <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#6e5666" }}>"{b.review.comment}"</p>}
                            </div>
                            <span className="sev-tag status-completed">Review Submitted</span>
                          </div>
                        ) : (
                          <div className="sev-review-form">
                            <label>
                              Rating
                              <select value={reviewDrafts[b._id]?.rating || "5"} onChange={e => setReviewDrafts(p => ({ ...p, [b._id]: { ...p[b._id], rating: e.target.value } }))}>
                                <option value="5">⭐⭐⭐⭐⭐ (5 stars)</option>
                                <option value="4">⭐⭐⭐⭐ (4 stars)</option>
                                <option value="3">⭐⭐⭐ (3 stars)</option>
                                <option value="2">⭐⭐ (2 stars)</option>
                                <option value="1">⭐ (1 star)</option>
                              </select>
                            </label>
                            <input
                              placeholder="Write a review for this professional (optional)"
                              value={reviewDrafts[b._id]?.comment || ""}
                              onChange={e => setReviewDrafts(p => ({ ...p, [b._id]: { ...p[b._id], comment: e.target.value } }))}
                            />
                            <button className="sev-button sev-button-primary" disabled={busy === `review-${b._id}`} onClick={() => submitReview(b)}>
                              <Star size={14}/> Submit Review
                            </button>
                          </div>
                        )
                      )}
                    </article>
                  );
                })}

                {!bookings.length && (
                  <Empty message={isWorker ? "No bookings assigned to you yet." : "You have no bookings yet. Book a service to get started!"}/>
                )}
              </div>
            </section>
          )}

          {/* BOOK A SERVICE TAB */}
          {tab === "book" && (
            <section className="sev-panel">
              <h2>Book a Service</h2>
              <p className="sev-muted">Choose your service type and city. Sevora matches an available provider in that area.</p>
              <form className="sev-form-grid" onSubmit={createBooking}>
                <label>
                  Service type
                  <select value={bookingForm.bookingType} onChange={e => setBookingForm(p => ({ ...p, bookingType: e.target.value, serviceId: "" }))}>
                    <option value="home_service">Home service (plumbing, cleaning, cook, etc.)</option>
                    <option value="driver">Personal Driver (drives your car)</option>
                  </select>
                </label>
                <label>
                  City
                  <select value={bookingForm.city} onChange={e => setBookingForm(p => ({ ...p, city: e.target.value }))}>
                    {cities.map(c => <option key={c.name}>{c.name}</option>)}
                  </select>
                </label>
                <label>
                  Catalogue service
                  <select
                    required={bookingForm.bookingType === "home_service"}
                    value={bookingForm.serviceId}
                    onChange={e => {
                      const nextId = e.target.value;
                      const picked = services.find(s => s._id === nextId);
                      setBookingForm(p => ({
                        ...p,
                        serviceId: nextId,
                        durationMinutes: String(picked?.estimatedDurationMinutes || p.durationMinutes || 60),
                        tripType: picked?.tripType || p.tripType
                      }));
                    }}
                  >
                    <option value="">Choose a service…</option>
                    {services.filter(s => s.providerType === bookingForm.bookingType).map(s => (
                      <option key={s._id} value={s._id}>{s.name} · {money(s.basePrice)}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Appointment Date & Time
                  <input type="datetime-local" min={futureDate()} required value={bookingForm.scheduledAt} onChange={e => setBookingForm(p => ({ ...p, scheduledAt: e.target.value }))}/>
                </label>
                <label>
                  Duration (minutes)
                  <input type="number" min="15" max="1440" step="15" required value={bookingForm.durationMinutes} onChange={e => setBookingForm(p => ({ ...p, durationMinutes: e.target.value }))}/>
                </label>
                <label>
                  Contact Phone
                  <input type="tel" value={bookingForm.customerPhone} onChange={e => setBookingForm(p => ({ ...p, customerPhone: e.target.value }))} placeholder="10-digit mobile number"/>
                </label>

                {bookingForm.bookingType === "home_service" ? (
                  <label className="wide">
                    Service Address
                    <input required value={bookingForm.address} onChange={e => setBookingForm(p => ({ ...p, address: e.target.value }))} placeholder="House/Flat number, Street, Locality"/>
                  </label>
                ) : (
                  <>
                    <label>Pickup Location<input required value={bookingForm.pickup} onChange={e => setBookingForm(p => ({ ...p, pickup: e.target.value }))} placeholder="Pickup address"/></label>
                    <label>Destination<input required value={bookingForm.destination} onChange={e => setBookingForm(p => ({ ...p, destination: e.target.value }))} placeholder="Drop-off destination"/></label>
                    <label>Trip Type
                      <select value={bookingForm.tripType} onChange={e => setBookingForm(p => ({ ...p, tripType: e.target.value }))}>
                        <option value="one_way">One way</option>
                        <option value="round_trip">Round trip</option>
                        <option value="hourly">Hourly</option>
                      </select>
                    </label>
                  </>
                )}

                <label className="wide">
                  Special Notes
                  <textarea rows="3" value={bookingForm.note} onChange={e => setBookingForm(p => ({ ...p, note: e.target.value }))} placeholder="Any specific requirements or instructions…"/>
                </label>

                <div className="wide sev-booking-price-preview">
                  <span>{selectedBookingService?.pricingType === "quote" ? "Price confirmed after inspection" : "Estimated Total"}</span>
                  <strong>{estimatedBookingPrice != null ? `₹${estimatedBookingPrice.toLocaleString("en-IN")}` : "Quote on assessment"}</strong>
                </div>

                <div className="wide">
                  <button className="sev-button sev-button-primary" disabled={busy === "booking"}>
                    <CalendarClock size={15}/> Confirm Appointment
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* PERSONAL PROFILE TAB */}
          {tab === "profile" && (
            <section className="sev-panel">
              <div style={{ marginBottom: "20px" }}>
                <h2>Personal Details & Settings</h2>
                <p className="sev-muted">Update your profile photo, contact details, and location.</p>
              </div>

              {/* PROFILE PHOTO UPLOAD CARD (MULTER) */}
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: "24px",
                padding: "20px",
                background: "linear-gradient(135deg, #fff5f9 0%, #ffffff 100%)",
                borderRadius: "16px",
                border: "1px solid #f8d7e6",
                marginBottom: "24px",
                flexWrap: "wrap"
              }}>
                <div style={{ position: "relative", width: "88px", height: "88px", flexShrink: 0 }}>
                  <div style={{
                    width: "88px",
                    height: "88px",
                    borderRadius: "50%",
                    overflow: "hidden",
                    border: "3px solid #ef438b",
                    boxShadow: "0 6px 16px rgba(239, 67, 139, 0.2)",
                    background: "#ffe4ef",
                    display: "grid",
                    placeItems: "center",
                    fontSize: "32px",
                    fontWeight: 900,
                    color: "#bd2f70"
                  }}>
                    {user?.avatar && !avatarFailedIds.me ? (
                      <img
                        src={`${ASSET_BASE}${user.avatar}`}
                        alt={user?.name || "User Avatar"}
                        onError={() => setAvatarFailedIds(p => ({ ...p, me: true }))}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      (user?.name || "S").slice(0, 1).toUpperCase()
                    )}
                  </div>
                  <label
                    title="Change profile photo via Multer"
                    style={{
                      position: "absolute",
                      bottom: "-2px",
                      right: "-2px",
                      background: "#ef438b",
                      color: "#fff",
                      width: "30px",
                      height: "30px",
                      borderRadius: "50%",
                      display: "grid",
                      placeItems: "center",
                      cursor: "pointer",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.25)"
                    }}
                  >
                    <Camera size={15} />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleAvatarUpload}
                      disabled={avatarUploading}
                      style={{ display: "none" }}
                    />
                  </label>
                </div>

                <div style={{ flex: "1 1 250px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                    <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 800, color: "#291a25" }}>
                      Profile Photo
                    </h3>
                    <span className="sev-tag" style={{ background: "#ffe8f2", color: "#c72e74", fontSize: "10px" }}>
                      Multer Upload
                    </span>
                  </div>
                  <p style={{ margin: "4px 0 12px", fontSize: "12px", color: "#8d7886", lineHeight: 1.5 }}>
                    Upload a JPG, PNG, or WEBP image (max 5 MB). Stored on backend via Multer disk storage.
                  </p>
                  <label
                    className="sev-button sev-button-primary"
                    style={{
                      cursor: avatarUploading ? "wait" : "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "8px 16px",
                      fontSize: "12px",
                      fontWeight: 700
                    }}
                  >
                    <Camera size={15} />
                    {avatarUploading ? "Uploading with Multer..." : "Choose Profile Photo"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleAvatarUpload}
                      disabled={avatarUploading}
                      style={{ display: "none" }}
                    />
                  </label>
                </div>
              </div>

              <form className="sev-form-grid" onSubmit={saveProfile}>
                <label>Full name<input required value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))}/></label>
                <label>Email address<input disabled value={user?.email || ""} style={{ background: "#f8f5f7" }}/></label>
                <label>Phone number<input value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} placeholder="10-digit number"/></label>
                <label>City<select value={profile.city || city} onChange={e => { setProfile(p => ({ ...p, city: e.target.value })); setCity(e.target.value); setFilterCity(e.target.value); }}>{cities.map(c => <option key={c.name}>{c.name}</option>)}</select></label>
                <label className="wide">Saved Address<textarea rows="3" value={profile.address} onChange={e => setProfile(p => ({ ...p, address: e.target.value }))} placeholder="Complete address for service visits"/></label>
                <div className="wide">
                  <button className="sev-button sev-button-primary" disabled={busy === "profile"}>
                    <Save size={15}/> Save Details
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* WORKER / DRIVER PROFILE TAB */}
          {(isDriver || isProvider) && tab === "worker" && (
            <section className="sev-panel">
              <h2>{isDriver ? "Driver Profile & Licence" : "Professional Trade Profile"}</h2>
              <p className="sev-muted">
                {isDriver
                  ? "Upload your driving licence file and vehicle skills for assignment."
                  : "Add your trade skills, service categories and local service areas."}
              </p>
              <form className="sev-form-grid" onSubmit={saveWorkerProfile}>
                <label>Skills (comma separated)<input value={workerProfile.skills} onChange={e => setWorkerProfile(p => ({ ...p, skills: e.target.value }))} placeholder={isDriver ? "Manual, Automatic, City driving" : "Pipe repair, wiring, deep clean"}/></label>
                <label>Service categories<input value={workerProfile.serviceCategories} onChange={e => setWorkerProfile(p => ({ ...p, serviceCategories: e.target.value }))}/></label>
                <label className="wide">Service areas (comma separated)<input value={workerProfile.serviceAreas} onChange={e => setWorkerProfile(p => ({ ...p, serviceAreas: e.target.value }))} placeholder="Rajpura, Patiala, Chandigarh"/></label>
                <label>Starting price (₹)<input type="number" min="0" value={workerProfile.basePrice} onChange={e => setWorkerProfile(p => ({ ...p, basePrice: e.target.value }))}/></label>
                <label>Availability status
                  <select value={workerProfile.availability} onChange={e => setWorkerProfile(p => ({ ...p, availability: e.target.value }))}>
                    <option value="available" disabled={isDriver && !licenseInfo?.uploadedAt}>
                      Available for bookings{isDriver && !licenseInfo?.uploadedAt ? " (upload licence first)" : ""}
                    </option>
                    <option value="busy">Busy right now</option>
                    <option value="unavailable">Unavailable / Offline</option>
                  </select>
                </label>
                <div className="wide">
                  <button className="sev-button sev-button-primary" disabled={busy === "worker"}>
                    <Save size={15}/> Save Profile
                  </button>
                </div>
              </form>

              {isDriver && (
                <div className="sev-license-box" style={{ marginTop: "24px", display: "block" }}>
                  <div style={{ marginBottom: "16px" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px", marginBottom: "6px" }}>
                      <h3 style={{ margin: 0 }}>Driver Verification &amp; Driving Licence</h3>
                      <span className={`sev-tag status-${workerVerificationStatus}`}>
                        Verification: {pretty(workerVerificationStatus)}
                      </span>
                    </div>
                    <p className="sev-muted">Saved securely in private storage on the backend server using Multer with magic-byte validation.</p>
                    {workerVerificationNote && (
                      <div className={`sev-alert ${workerVerificationStatus === "rejected" ? "sev-alert-error" : "sev-alert-success"}`} style={{ marginTop: "10px" }}>
                        <AlertCircle size={16} /> <span><strong>Reviewer note:</strong> {workerVerificationNote}</span>
                      </div>
                    )}
                    {licenseInfo?.uploadedAt ? (
                      <div style={{ marginTop: "12px", background: "#f8fafc", padding: "16px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
                        <p className="sev-license-status" style={{ color: "#047857", fontWeight: 700, margin: "0 0 8px" }}>
                          <CheckCircle2 size={16}/> Driving licence is uploaded and active
                        </p>
                        <p style={{ margin: "0 0 12px", fontSize: "12px", color: "#64748b" }}>
                          File: <strong>{licenseInfo.originalName || "driver_licence"}</strong> · Uploaded: {new Date(licenseInfo.uploadedAt).toLocaleDateString()}
                        </p>
                        {licensePreviewUrl && (
                          (licenseInfo.mimeType === "application/pdf" || /\.pdf$/i.test(licenseInfo.originalName || "")) ? (
                            <div style={{ marginTop: "12px", background: "#fff", padding: "16px", borderRadius: "10px", border: "1px solid #cbd5e1", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
                              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                <span style={{ background: "#fee2e2", color: "#dc2626", fontWeight: 800, padding: "4px 8px", borderRadius: "6px", fontSize: "11px" }}>PDF</span>
                                <span style={{ fontSize: "13px", color: "#334155" }}>PDF driving licence verified & securely saved</span>
                              </div>
                              <a
                                href={licensePreviewUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="sev-button sev-button-outline"
                                style={{ textDecoration: "none" }}
                              >
                                <ExternalLink size={14} /> Open PDF
                              </a>
                            </div>
                          ) : (
                            <div style={{ textAlign: "center", margin: "14px 0", background: "#fff", padding: "12px", borderRadius: "8px", border: "1px solid #cbd5e1" }}>
                              <p style={{ margin: "0 0 8px", fontSize: "12px", color: "#64748b", fontWeight: 600 }}>Licence Preview:</p>
                              <img
                                src={licensePreviewUrl}
                                alt="Licence Preview"
                                style={{ maxWidth: "100%", maxHeight: "220px", borderRadius: "6px", objectFit: "contain" }}
                              />
                              <div style={{ marginTop: "10px" }}>
                                <a
                                  href={licensePreviewUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="sev-button sev-button-outline"
                                  style={{ textDecoration: "none" }}
                                >
                                  <ExternalLink size={14} /> Open Full Document
                                </a>
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    ) : (
                      <p style={{ color: "#b45309", background: "#fffbeb", padding: "10px 14px", borderRadius: "8px", border: "1px solid #fef3c7", fontSize: "13px", marginTop: "10px", display: "flex", alignItems: "center", gap: "8px" }}>
                        <AlertCircle size={16} /> You haven't uploaded your driving licence yet. Upload your licence below to unlock "Available for bookings".
                      </p>
                    )}
                  </div>
                  <form onSubmit={uploadLicense} style={{ marginTop: "12px" }}>
                    <p style={{ margin: "0 0 8px", fontSize: "12px", fontWeight: 700, color: "#475569" }}>
                      {licenseInfo ? "Replace / upload new licence file:" : "Choose licence file (PDF, JPG, PNG up to 5 MB):"}
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" }}>
                      <label className="sev-file-label" style={{ flex: "1 1 240px", margin: 0 }}>
                        <Upload size={17}/>
                        <span>{license?.name || (licenseInfo ? "Choose new file to replace" : "Select licence file")}</span>
                        <input type="file" accept=".pdf,.jpg,.jpeg,.png,image/jpeg,image/png,application/pdf" onChange={e => setLicense(e.target.files?.[0] || null)}/>
                      </label>
                      <button className="sev-button sev-button-primary" disabled={busy === "license" || !license}>
                        <Upload size={15}/> {busy === "license" ? "Uploading…" : licenseInfo ? "Update Licence" : "Upload Licence"}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </section>
          )}

          {/* REQUESTS TAB */}
          {tab === "requests" && (
            <section className="sev-dash-section">
              <div className="sev-panel">
                <h2>{isDriver ? "Available Ride Requests" : "Open Service Requests"} in {filterCity}</h2>
                <p className="sev-muted">Browse custom requests matching your service type and area.</p>
                <div className="sev-filter-row">
                  <label><MapPin size={16}/><select value={filterCity} onChange={e => setFilterCity(e.target.value)}>{cities.map(c => <option key={c.name}>{c.name}</option>)}</select></label>
                  <button className="sev-button sev-button-outline" onClick={loadAll}>Refresh Requests</button>
                </div>
                <div className="sev-list">
                  {requests
                    .filter(r => r.requestType === workerType && r.locality?.toLowerCase() === filterCity.toLowerCase())
                    .map(r => (
                      <article className="sev-item-card" key={r._id}>
                        <div className="sev-item-top">
                          <span className={`sev-tag status-${r.status}`}>{pretty(r.requestType)} · {r.category}</span>
                          <small>{new Date(r.scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</small>
                        </div>
                        <h3>{r.title}</h3>
                        <p>{r.description}</p>
                        {r.requestType === "driver" && r.trip && (
                          <p style={{ fontSize: "12px" }}>
                            <strong>Trip:</strong> {pretty(r.trip.tripType)}
                            {r.trip.vehicleTransmission ? ` · ${pretty(r.trip.vehicleTransmission)} car` : ""}
                          </p>
                        )}
                        <div className="sev-item-meta">
                          <span><MapPin size={14}/>{r.locality}</span>
                          <strong>{money(r.estimatedPrice)}</strong>
                        </div>
                        <button className="sev-button sev-button-primary" disabled={busy === `accept-${r._id}`} onClick={() => acceptRequest(r)}>
                          Accept Request
                        </button>
                      </article>
                    ))}
                  {!requests.filter(r => r.requestType === workerType && r.locality?.toLowerCase() === filterCity.toLowerCase()).length && (
                    <Empty message={`No open ${isDriver ? "ride" : "service"} requests in ${filterCity} currently.`}/>
                  )}
                </div>
              </div>

              <div className="sev-panel">
                <h2>My Accepted Requests ({myAcceptedRequests.length})</h2>
                <p className="sev-muted">Requests you have claimed. Update progress as you start and finish work.</p>
                <div className="sev-list">
                  {myAcceptedRequests.map(r => (
                    <article className="sev-item-card" key={r._id}>
                      <div className="sev-item-top">
                        <span className={`sev-tag status-${r.status}`}>{pretty(r.status)}</span>
                        <small>{new Date(r.scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</small>
                      </div>
                      <h3>{r.title}</h3>
                      <p>{r.description}</p>
                      {r.requestType === "driver" && r.trip ? (
                        <p><strong>Pickup:</strong> {r.trip.pickup} → <strong>Destination:</strong> {r.trip.destination} ({pretty(r.trip.tripType)})</p>
                      ) : r.address ? (
                        <p><strong>Address:</strong> {r.address}</p>
                      ) : null}
                      <div className="sev-item-meta">
                        <span><UserRound size={14}/> Customer: {r.customer?.name || "Customer"}</span>
                        {r.customer?.phone && (
                          <span><Phone size={14}/> <a href={`tel:${r.customer.phone}`}>{r.customer.phone}</a></span>
                        )}
                        <span><MapPin size={14}/>{r.locality}</span>
                        {r.estimatedPrice != null && <strong>{money(r.estimatedPrice)}</strong>}
                      </div>
                      <div className="sev-inline-actions">
                        {r.status === "accepted" && (
                          <button className="sev-button sev-button-primary" disabled={busy === `request-status-${r._id}`} onClick={() => updateRequestStatus(r, "in_progress")}>
                            Start Work
                          </button>
                        )}
                        {r.status === "in_progress" && (
                          <button className="sev-button sev-button-primary" disabled={busy === `request-status-${r._id}`} onClick={() => updateRequestStatus(r, "completed")}>
                            Mark Completed
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                  {!myAcceptedRequests.length && <Empty message="You haven't accepted any custom requests yet." />}
                </div>
              </div>
            </section>
          )}

          {/* POST REQUEST TAB */}
          {tab === "post-request" && (
            <section className="sev-dash-section">
              <div className="sev-panel">
                <h2>Post a Custom Task Request</h2>
                <p className="sev-muted">Describe what you need so matching local professionals can accept and contact you.</p>
                <form className="sev-form-grid" onSubmit={createRequest}>
                  <label>
                    Request type
                    <select value={requestForm.requestType} onChange={e => setRequestForm(p => ({ ...p, requestType: e.target.value, category: e.target.value === "driver" ? "Driver" : "Plumbing" }))}>
                      <option value="home_service">Home service</option>
                      <option value="driver">Driver for my car</option>
                    </select>
                  </label>
                  <label>Category<select value={requestForm.category} onChange={e => setRequestForm(p => ({ ...p, category: e.target.value }))}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
                  <label>Title<input required value={requestForm.title} onChange={e => setRequestForm(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Deep cleaning before Diwali"/></label>
                  <label>City/locality<select value={requestForm.locality} onChange={e => setRequestForm(p => ({ ...p, locality: e.target.value }))}>{cities.map(c => <option key={c.name}>{c.name}</option>)}</select></label>
                  <label>Schedule<input required type="datetime-local" min={futureDate()} value={requestForm.scheduledAt} onChange={e => setRequestForm(p => ({ ...p, scheduledAt: e.target.value }))}/></label>
                  <label>Estimated budget (₹)<input type="number" min="0" value={requestForm.estimatedPrice} onChange={e => setRequestForm(p => ({ ...p, estimatedPrice: e.target.value }))}/></label>
                  {requestForm.requestType === "home_service" ? (
                    <label className="wide">Address<input required value={requestForm.address} onChange={e => setRequestForm(p => ({ ...p, address: e.target.value }))} placeholder="Service address"/></label>
                  ) : (
                    <>
                      <label>Pickup<input required value={requestForm.pickup} onChange={e => setRequestForm(p => ({ ...p, pickup: e.target.value }))}/></label>
                      <label>Destination<input required value={requestForm.destination} onChange={e => setRequestForm(p => ({ ...p, destination: e.target.value }))}/></label>
                      <label>Trip type<select value={requestForm.tripType} onChange={e => setRequestForm(p => ({ ...p, tripType: e.target.value }))}><option value="one_way">One way</option><option value="round_trip">Round trip</option><option value="hourly">Hourly</option></select></label>
                      <label>Vehicle transmission<select value={requestForm.vehicleTransmission} onChange={e => setRequestForm(p => ({ ...p, vehicleTransmission: e.target.value }))}><option value="manual">Manual</option><option value="automatic">Automatic</option></select></label>
                    </>
                  )}
                  <label className="wide">Details<textarea required rows="4" value={requestForm.description} onChange={e => setRequestForm(p => ({ ...p, description: e.target.value }))}/></label>
                  <div className="wide"><button className="sev-button sev-button-primary" disabled={busy === "request"}><Plus size={15}/> Publish Request</button></div>
                </form>
              </div>

              <div className="sev-panel">
                <h2>My Posted Requests ({myPostedRequests.length})</h2>
                <p className="sev-muted">Track the status of your custom requests and assigned professionals.</p>
                <div className="sev-list">
                  {myPostedRequests.map(r => (
                    <article className="sev-item-card" key={r._id}>
                      <div className="sev-item-top">
                        <span className={`sev-tag status-${r.status}`}>{pretty(r.status)}</span>
                        <small>{new Date(r.scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</small>
                      </div>
                      <h3>{r.title}</h3>
                      <p>{r.description}</p>
                      <div className="sev-item-meta">
                        <span><MapPin size={14}/>{r.locality}</span>
                        <span>{pretty(r.requestType)} · {r.category}</span>
                        {r.acceptedProvider?.user?.name && (
                          <span><UserRound size={14}/> Professional: {r.acceptedProvider.user.name}</span>
                        )}
                        {r.acceptedProvider?.user?.phone && (
                          <span><Phone size={14}/> <a href={`tel:${r.acceptedProvider.user.phone}`}>{r.acceptedProvider.user.phone}</a></span>
                        )}
                        {r.estimatedPrice != null && <strong>{money(r.estimatedPrice)}</strong>}
                      </div>
                      {["open", "accepted"].includes(r.status) && (
                        <div className="sev-inline-actions">
                          <button className="sev-button sev-button-outline" disabled={busy === `request-status-${r._id}`} onClick={() => updateRequestStatus(r, "cancelled")}>
                            Cancel Request
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                  {!myPostedRequests.length && <Empty message="You haven't posted any custom task requests yet." />}
                </div>
              </div>
            </section>
          )}

          {/* JOBS TAB */}
          {tab === "jobs" && (
            <section className="sev-panel">
              <div className="sev-panel-head">
                <div><h2>Local Job Opportunities</h2><p className="sev-muted">Search vacancies and apply directly.</p></div>
              </div>
              <div className="sev-filter-row">
                <label><Search size={16}/><input placeholder="Search title, trade or employer" value={search} onChange={e => setSearch(e.target.value)}/></label>
                <select value={filterCity} onChange={e => setFilterCity(e.target.value)}>{cities.map(c => <option key={c.name}>{c.name}</option>)}</select>
                <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}><option value="">All categories</option>{jobFilterCategories.map(c => <option key={c}>{c}</option>)}</select>
                <button className="sev-button sev-button-outline" onClick={loadAll}>Refresh</button>
              </div>
              <div className="sev-list">
                {visibleJobs.map(job => {
                  const isOwnJob = String(job.postedBy?._id || job.postedBy) === currentUserId;
                  const existingApp = appliedJobMap.get(String(job._id));
                  const alreadyApplied = existingApp && existingApp.status !== "withdrawn";
                  const canApply = !isEmployer && !isOwnJob && !alreadyApplied;

                  return (
                    <article className="sev-item-card" key={job._id}>
                      <div className="sev-item-top"><span className="sev-tag">{pretty(job.employmentType)}</span><small>{job.category} · {job.locality}</small></div>
                      <h3>{job.title}</h3>
                      <p>{job.description}</p>
                      <div className="sev-item-meta">
                        <span><Building2 size={14}/>{job.business?.name || "Employer"}</span>
                        <span><MapPin size={14}/>{job.locality}</span>
                        {job.postedBy?.name && <span><UserRound size={14}/>{job.postedBy.name}</span>}
                        {job.postedBy?.phone && <span><Phone size={14}/><a href={`tel:${job.postedBy.phone}`}>{job.postedBy.phone}</a></span>}
                        <strong>{money(job.salaryMin)}{job.salaryMax ? ` – ${money(job.salaryMax)}` : ""}</strong>
                      </div>
                      {canApply ? (
                        <>
                          <textarea placeholder="Brief note / cover letter (optional)" rows="2" value={coverLetters[job._id] || ""} onChange={e => setCoverLetters(p => ({ ...p, [job._id]: e.target.value }))}/>
                          <button className="sev-button sev-button-primary" disabled={busy === `apply-${job._id}`} onClick={() => applyToJob(job)}>Apply Now</button>
                        </>
                      ) : (
                        <div className="sev-inline-actions">
                          {alreadyApplied && (
                            <span className={`sev-tag status-${existingApp.status}`}>Applied · {pretty(existingApp.status)}</span>
                          )}
                          {isOwnJob && <span className="sev-tag">Your Listing</span>}
                          {isEmployer && !isOwnJob && <span className="sev-tag">Employer Preview</span>}
                        </div>
                      )}
                    </article>
                  );
                })}
                {!visibleJobs.length && <Empty message="No open jobs found in this city yet."/>}
              </div>
            </section>
          )}

          {/* MY APPLICATIONS TAB */}
          {tab === "applications" && (
            <section className="sev-panel">
              <h2>My Job Applications</h2>
              <div className="sev-list">
                {myApplications.map(a => (
                  <article className="sev-item-card" key={a._id}>
                    <div className="sev-item-top"><span className={`sev-tag status-${a.status}`}>{pretty(a.status)}</span><small>{new Date(a.createdAt).toLocaleDateString()}</small></div>
                    <h3>{a.job?.title || "Job Opportunity"}</h3>
                    <p>{a.job?.business?.name || "Employer"} · {a.job?.locality || ""}</p>
                    <p>{a.coverLetter || "No note attached."}</p>
                    <div className="sev-item-meta">
                      {a.job?.postedBy?.name && <span><UserRound size={14}/>{a.job.postedBy.name}</span>}
                      {a.job?.postedBy?.phone && <span><Phone size={14}/><a href={`tel:${a.job.postedBy.phone}`}>{a.job.postedBy.phone}</a></span>}
                    </div>
                    {["submitted", "shortlisted"].includes(a.status) && (
                      <button className="sev-button sev-button-outline" disabled={busy === `withdraw-${a._id}`} onClick={() => runAction(`withdraw-${a._id}`, () => api(`/applications/${a._id}/withdraw`, { method: "PATCH", body: JSON.stringify({}) }), "Application withdrawn.")}>
                        Withdraw Application
                      </button>
                    )}
                  </article>
                ))}
                {!myApplications.length && <Empty message="You haven't submitted any job applications yet."/>}
              </div>
            </section>
          )}

          {/* EMPLOYER BUSINESS TAB */}
          {tab === "business" && (
            <section className="sev-panel">
              <h2>Your Business Profile</h2>
              <p className="sev-muted">Jobs must be published under a registered business entity.</p>
              <div className="sev-list">
                {businesses.map(b => (
                  <article className="sev-item-card" key={b._id}>
                    <div className="sev-item-top">
                      <span className={`sev-tag status-${b.verificationStatus}`}>{pretty(b.verificationStatus)}</span>
                      <small>{b.locality}</small>
                    </div>
                    <h3>{b.name}</h3>
                    <p>{b.category} · {b.locality}</p>
                    <small>{b.address}</small>
                  </article>
                ))}
              </div>
              <h3 className="sev-form-heading">Add a Business</h3>
              <form className="sev-form-grid" onSubmit={createBusiness}>
                <label>Business name<input required value={businessForm.name} onChange={e => setBusinessForm(p => ({ ...p, name: e.target.value }))}/></label>
                <label>Category<input required value={businessForm.category} onChange={e => setBusinessForm(p => ({ ...p, category: e.target.value }))}/></label>
                <label>City/locality<select value={businessForm.locality} onChange={e => setBusinessForm(p => ({ ...p, locality: e.target.value }))}>{cities.map(c => <option key={c.name}>{c.name}</option>)}</select></label>
                <label>Address<input required value={businessForm.address} onChange={e => setBusinessForm(p => ({ ...p, address: e.target.value }))}/></label>
                <label className="wide">Description<textarea value={businessForm.description} onChange={e => setBusinessForm(p => ({ ...p, description: e.target.value }))}/></label>
                <div className="wide"><button className="sev-button sev-button-primary" disabled={busy === "business"}><Plus size={15}/> Save Business</button></div>
              </form>
            </section>
          )}

          {/* POST JOB TAB */}
          {tab === "post-job" && (
            <section className="sev-panel">
              <h2>Post a New Job</h2>
              <p className="sev-muted">Select your business and publish an open vacancy.</p>
              
              {!businesses.length && (
                <div style={{
                  padding: "16px 20px",
                  borderRadius: "14px",
                  background: "#fff5f9",
                  border: "1px solid #f8d7e6",
                  marginBottom: "20px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "12px"
                }}>
                  <div>
                    <strong style={{ color: "#bd2f70", fontSize: "14px", display: "flex", alignItems: "center", gap: "6px" }}>
                      <Building2 size={16} /> No business registered yet
                    </strong>
                    <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#7a5c6e" }}>
                      Jobs need an employer profile. Create one instantly with 1-click or customize below:
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="sev-button sev-button-primary"
                      disabled={busy === "quick-business"}
                      onClick={quickCreateBusiness}
                    >
                      <Plus size={14} /> {busy === "quick-business" ? "Creating Profile..." : `1-Click: "${user?.name || "Employer"}'s Hiring Profile"`}
                    </button>
                    <button
                      type="button"
                      className="sev-button sev-button-outline"
                      onClick={() => setShowCustomBusiness(p => !p)}
                    >
                      {showCustomBusiness ? "Cancel" : "+ Custom Business Name"}
                    </button>
                  </div>
                </div>
              )}

              {showCustomBusiness && (
                <div style={{
                  padding: "18px",
                  borderRadius: "14px",
                  background: "#ffffff",
                  border: "1.5px solid #ef438b",
                  marginBottom: "20px"
                }}>
                  <h3 style={{ margin: "0 0 12px", fontSize: "15px", color: "#291a25" }}>Quick Add Custom Business</h3>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px" }}>
                    <label style={{ display: "grid", gap: "5px", fontSize: "11px", fontWeight: 700 }}>
                      Business / Employer Name
                      <input
                        placeholder="e.g. Sharma Interiors / Private Household"
                        value={customBiz.name}
                        onChange={e => setCustomBiz(p => ({ ...p, name: e.target.value }))}
                      />
                    </label>
                    <label style={{ display: "grid", gap: "5px", fontSize: "11px", fontWeight: 700 }}>
                      Category
                      <input
                        value={customBiz.category}
                        onChange={e => setCustomBiz(p => ({ ...p, category: e.target.value }))}
                      />
                    </label>
                    <label style={{ display: "grid", gap: "5px", fontSize: "11px", fontWeight: 700 }}>
                      Address
                      <input
                        placeholder="e.g. 112 MG Road"
                        value={customBiz.address}
                        onChange={e => setCustomBiz(p => ({ ...p, address: e.target.value }))}
                      />
                    </label>
                    <label style={{ display: "grid", gap: "5px", fontSize: "11px", fontWeight: 700 }}>
                      City / Locality
                      <select
                        value={customBiz.locality}
                        onChange={e => setCustomBiz(p => ({ ...p, locality: e.target.value }))}
                      >
                        {cities.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                      </select>
                    </label>
                  </div>
                  <div style={{ marginTop: "12px", display: "flex", gap: "10px" }}>
                    <button
                      type="button"
                      className="sev-button sev-button-primary"
                      disabled={busy === "custom-business"}
                      onClick={saveCustomBusiness}
                    >
                      <Save size={14} /> Save & Select Business
                    </button>
                    <button
                      type="button"
                      className="sev-button sev-button-outline"
                      onClick={() => setShowCustomBusiness(false)}
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}

              <form className="sev-form-grid" onSubmit={postJob}>
                <label>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span>Business</span>
                    <button
                      type="button"
                      onClick={() => setShowCustomBusiness(p => !p)}
                      style={{ border: "none", background: "transparent", color: "#ef438b", fontSize: "11px", fontWeight: 700, cursor: "pointer", padding: 0 }}
                    >
                      + Add New Business
                    </button>
                  </div>
                  <select
                    value={jobForm.business}
                    onChange={e => {
                      if (e.target.value === "__new__") {
                        setShowCustomBusiness(true);
                      } else {
                        setJobForm(p => ({ ...p, business: e.target.value }));
                      }
                    }}
                  >
                    <option value="">{businesses.length ? "Choose business" : "Click '1-Click Create' above (or auto on Publish)"}</option>
                    {businesses.map(b => (
                      <option value={b._id} key={b._id}>
                        {b.name} — {b.locality}
                      </option>
                    ))}
                    <option value="__new__">+ Create New Business...</option>
                  </select>
                </label>
                <label>Job title<input required value={jobForm.title} onChange={e => setJobForm(p => ({ ...p, title: e.target.value }))}/></label>
                <label>Category<select value={jobForm.category} onChange={e => setJobForm(p => ({ ...p, category: e.target.value }))}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
                <label>Employment type<select value={jobForm.employmentType} onChange={e => setJobForm(p => ({ ...p, employmentType: e.target.value }))}>{employmentTypes.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
                <label>City/locality<select value={jobForm.locality} onChange={e => setJobForm(p => ({ ...p, locality: e.target.value }))}>{cities.map(c => <option key={c.name}>{c.name}</option>)}</select></label>
                <label>Min salary (₹)<input type="number" min="0" value={jobForm.salaryMin} onChange={e => setJobForm(p => ({ ...p, salaryMin: e.target.value }))}/></label>
                <label>Max salary (₹)<input type="number" min="0" value={jobForm.salaryMax} onChange={e => setJobForm(p => ({ ...p, salaryMax: e.target.value }))}/></label>
                <label className="wide">Job description<textarea required rows="4" value={jobForm.description} onChange={e => setJobForm(p => ({ ...p, description: e.target.value }))}/></label>
                <div className="wide"><button className="sev-button sev-button-primary" disabled={busy === "post-job"}><Plus size={15}/> Publish Job</button></div>
              </form>
            </section>
          )}

          {/* APPLICANTS TAB */}
          {tab === "applicants" && (
            <section className="sev-panel">
              <h2>Applicants for Your Jobs</h2>
              <div className="sev-list">
                {receivedApplications.map(a => {
                  const nextStatuses = a.status === "submitted"
                    ? ["shortlisted", "selected", "rejected"]
                    : a.status === "shortlisted"
                    ? ["selected", "rejected"]
                    : [];

                  return (
                    <article className="sev-item-card" key={a._id}>
                      <div className="sev-item-top">
                        <span className={`sev-tag status-${a.status}`}>{pretty(a.status)}</span>
                        <small>{a.city || a.applicant?.city || "Area not provided"} · Applied {new Date(a.createdAt).toLocaleDateString()}</small>
                      </div>
                      <h3>{a.applicant?.name || "Candidate"}</h3>
                      <p>{a.job?.title} · {a.job?.locality}</p>
                      <p>{a.coverLetter || "No note attached."}</p>
                      <div className="sev-item-meta">
                        {a.applicant?.phone && <span><Phone size={14}/><a href={`tel:${a.applicant.phone}`}>{a.applicant.phone}</a></span>}
                        {a.applicant?.email && <span><Mail size={14}/><a href={`mailto:${a.applicant.email}`}>{a.applicant.email}</a></span>}
                        {a.applicant?.address && <span><MapPin size={14}/>{a.applicant.address}</span>}
                      </div>
                      {nextStatuses.length > 0 && (
                        <div className="sev-inline-actions">
                          {nextStatuses.map(s => (
                            <button key={s} className={s === "selected" ? "sev-button sev-button-primary" : "sev-button sev-button-outline"} disabled={busy === `application-${a._id}`} onClick={() => updateApplication(a._id, s)}>
                              {pretty(s)}
                            </button>
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })}
                {!receivedApplications.length && <Empty message="No candidate applications received yet."/>}
              </div>

              <h3 className="sev-form-heading">Your Job Listings</h3>
              <div className="sev-list">
                {myJobs.map(j => (
                  <article className="sev-item-card" key={j._id}>
                    <div className="sev-item-top"><span className={`sev-tag status-${j.status}`}>{pretty(j.status)}</span><small>{j.locality}</small></div>
                    <h3>{j.title}</h3>
                    <p>{j.description}</p>
                    <div className="sev-item-meta">
                      <span><Building2 size={14}/>{j.business?.name || "Business"}</span>
                      <strong>{money(j.salaryMin)}{j.salaryMax ? ` – ${money(j.salaryMax)}` : ""}</strong>
                    </div>
                    {j.status === "open" && (
                      <button className="sev-button sev-button-outline" disabled={busy === `close-${j._id}`} onClick={() => runAction(`close-${j._id}`, () => api(`/jobs/${j._id}/close`, { method: "PATCH", body: JSON.stringify({}) }), "Job vacancy closed.")}>
                        Close Job Listing
                      </button>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* SETTINGS & SECURITY TAB */}
          {tab === "settings" && (
            <section className="sev-panel">
              <h2>Account Settings & Security</h2>
              <p className="sev-muted">Manage your security credentials and update your password.</p>

              {passwordNotice && (
                <div className="sev-alert sev-alert-success" style={{ margin: "14px 0" }}>
                  <CheckCircle2 size={16} /> {passwordNotice}
                </div>
              )}
              {passwordError && (
                <div className="sev-alert sev-alert-error" style={{ margin: "14px 0" }}>
                  {passwordError}
                </div>
              )}

              <form className="sev-form-grid" onSubmit={handleChangePassword} style={{ maxWidth: "560px", marginTop: "16px" }}>
                <label className="wide">
                  Current Password
                  <input
                    type="password"
                    required
                    value={passwords.current}
                    onChange={(e) => setPasswords((p) => ({ ...p, current: e.target.value }))}
                    placeholder="Enter current password"
                  />
                </label>
                <label>
                  New Password
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={passwords.newPass}
                    onChange={(e) => setPasswords((p) => ({ ...p, newPass: e.target.value }))}
                    placeholder="At least 8 characters"
                  />
                </label>
                <label>
                  Confirm New Password
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={passwords.confirm}
                    onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))}
                    placeholder="Repeat new password"
                  />
                </label>
                <div className="wide">
                  <button className="sev-button sev-button-primary" disabled={busy === "password"}>
                    <Lock size={15} /> Update Password
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* NOTIFICATIONS TAB */}
          {tab === "notifications" && (
            <section className="sev-panel">
              <div className="sev-panel-head">
                <div>
                  <h2>Notifications & Activity Log</h2>
                  <p className="sev-muted">Recent platform alerts, booking confirmations, and trip updates.</p>
                </div>
              </div>
              <div className="sev-list" style={{ marginTop: "16px" }}>
                <article className="sev-item-card" style={{ borderLeft: "4px solid #ef438b" }}>
                  <div className="sev-item-top">
                    <span className="sev-tag">Account Security</span>
                    <small>Active session</small>
                  </div>
                  <h3>Session Authenticated</h3>
                  <p>You are securely signed in as <strong>{user?.name}</strong> with role <strong>{ROLE_LABELS[activeRole] || activeRole}</strong>.</p>
                </article>
                {notificationItems.map((item) => (
                  <article className="sev-item-card" key={item.id}>
                    <div className="sev-item-top">
                      <span className={`sev-tag ${item.tagClass}`}>{item.tag}</span>
                      <small>{item.time}</small>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                    {item.actionTab && (
                      <button className="sev-button sev-button-outline" onClick={() => handleTabChange(item.actionTab)}>
                        {item.actionLabel}
                      </button>
                    )}
                  </article>
                ))}
                {bookings.slice(0, 4).map((b) => (
                  <article className="sev-item-card" key={b._id}>
                    <div className="sev-item-top">
                      <span className={`sev-tag status-${b.status}`}>{pretty(b.status)}</span>
                      <small>{new Date(b.scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</small>
                    </div>
                    <h3>Booking Update: {b.service?.name || b.serviceDescription || pretty(b.bookingType)}</h3>
                    <p>Status: <strong>{pretty(b.status)}</strong> · City: {b.city || "Punjab region"}</p>
                  </article>
                ))}
                {!notificationItems.length && !bookings.length && (
                  <div className="sev-empty">
                    <span><Bell size={20} /></span>
                    <p>No new alerts. All services and bookings are up to date.</p>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* HELP & SUPPORT TAB */}
          {tab === "support" && (
            <section className="sev-dash-section">
              <div className="sev-panel">
                <h2>Sevora Help & Support</h2>
                <p className="sev-muted">Hyperlocal services, booking policies, and direct assistance.</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px", marginTop: "20px" }}>
                  <div style={{ padding: "18px", borderRadius: "14px", border: "1px solid #f0e0e9", background: "#fffbfd" }}>
                    <h3 style={{ margin: "0 0 8px", fontSize: "15px", color: "#291a25" }}>Booking & Appointments</h3>
                    <p style={{ margin: 0, fontSize: "12px", color: "#7a6272", lineHeight: 1.6 }}>
                      Bookings can be rescheduled or cancelled from the Bookings tab. If a worker hasn't arrived within 15 minutes of the scheduled slot, contact support.
                    </p>
                  </div>
                  <div style={{ padding: "18px", borderRadius: "14px", border: "1px solid #f0e0e9", background: "#fffbfd" }}>
                    <h3 style={{ margin: "0 0 8px", fontSize: "15px", color: "#291a25" }}>Verified Drivers & Safety</h3>
                    <p style={{ margin: 0, fontSize: "12px", color: "#7a6272", lineHeight: 1.6 }}>
                      All drivers are required to upload valid driving licences and documentation. Trip details include pickup, destination, and vehicle transmission.
                    </p>
                  </div>
                  <div style={{ padding: "18px", borderRadius: "14px", border: "1px solid #f0e0e9", background: "#fffbfd" }}>
                    <h3 style={{ margin: "0 0 8px", fontSize: "15px", color: "#291a25" }}>Employers & Local Hiring</h3>
                    <p style={{ margin: 0, fontSize: "12px", color: "#7a6272", lineHeight: 1.6 }}>
                      Post full-time, part-time, or contract vacancies directly in your city. Candidates apply with their trade profile and contact details.
                    </p>
                  </div>
                </div>
                <div style={{ marginTop: "24px", padding: "16px", borderRadius: "12px", background: "#fff0f6", border: "1px solid #f8d7e6", display: "flex", alignItems: "center", gap: "12px" }}>
                  <Phone size={18} color="#ef438b" />
                  <span style={{ fontSize: "12px", color: "#9b3f6f" }}>
                    Need urgent support? Reach our support team at <strong>support@sevora.in</strong> (Monday to Saturday, 9:00 AM to 8:00 PM IST).
                  </span>
                </div>
              </div>

              <div className="sev-panel">
                <h2>Report a Safety or Service Issue</h2>
                <p className="sev-muted">Flag problematic bookings, job listings, or accounts for moderation review.</p>
                <form className="sev-form-grid" onSubmit={submitReport}>
                  <label>
                    Issue Category
                    <select value={reportForm.targetType} onChange={e => setReportForm(p => ({ ...p, targetType: e.target.value, targetId: "" }))}>
                      <option value="booking">Booking</option>
                      <option value="job">Job Listing</option>
                      <option value="provider">Service Provider / Driver</option>
                      <option value="business">Business</option>
                      <option value="user">User Account</option>
                    </select>
                  </label>
                  <label>
                    Target Record ID
                    {reportForm.targetType === "booking" && bookings.length > 0 ? (
                      <select value={reportForm.targetId} onChange={e => setReportForm(p => ({ ...p, targetId: e.target.value }))} required>
                        <option value="">Choose a booking…</option>
                        {bookings.map(b => (
                          <option key={b._id} value={b._id}>
                            {(b.service?.name || b.serviceDescription || pretty(b.bookingType))} · {new Date(b.scheduledAt).toLocaleDateString()} ({b._id.slice(-6)})
                          </option>
                        ))}
                      </select>
                    ) : reportForm.targetType === "job" && jobs.length > 0 ? (
                      <select value={reportForm.targetId} onChange={e => setReportForm(p => ({ ...p, targetId: e.target.value }))} required>
                        <option value="">Choose a job…</option>
                        {jobs.map(j => (
                          <option key={j._id} value={j._id}>{j.title} · {j.locality}</option>
                        ))}
                      </select>
                    ) : (
                      <input
                        required
                        pattern="[a-fA-F0-9]{24}"
                        title="Enter the 24-character record ID"
                        value={reportForm.targetId}
                        onChange={e => setReportForm(p => ({ ...p, targetId: e.target.value }))}
                        placeholder="24-character record ID"
                      />
                    )}
                  </label>
                  <label className="wide">
                    Reason
                    <input required value={reportForm.reason} onChange={e => setReportForm(p => ({ ...p, reason: e.target.value }))} placeholder="Brief summary of the issue"/>
                  </label>
                  <label className="wide">
                    Additional Details
                    <textarea rows="3" value={reportForm.details} onChange={e => setReportForm(p => ({ ...p, details: e.target.value }))} placeholder="Describe what happened so our team can investigate…"/>
                  </label>
                  <div className="wide">
                    <button className="sev-button sev-button-primary" disabled={busy === "submit-report"}>
                      <AlertCircle size={15} /> Submit Report
                    </button>
                  </div>
                </form>

                {myReports.length > 0 && (
                  <>
                    <h3 className="sev-form-heading">My Submitted Reports ({myReports.length})</h3>
                    <div className="sev-list">
                      {myReports.map(r => (
                        <article className="sev-item-card" key={r._id}>
                          <div className="sev-item-top">
                            <span className={`sev-tag status-${r.status}`}>{pretty(r.status)}</span>
                            <small>{pretty(r.targetType)} · {new Date(r.createdAt).toLocaleDateString()}</small>
                          </div>
                          <h3>{r.reason}</h3>
                          {r.details && <p>{r.details}</p>}
                        </article>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </section>
          )}
        </div>
      </AuthenticatedLayout>
    );
  }

function Empty({ message }) {
  return (
    <div className="sev-empty">
      <span><Search size={20}/></span>
      <p>{message}</p>
    </div>
  );
}
