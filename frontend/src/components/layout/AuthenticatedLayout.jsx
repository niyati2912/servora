import React, { useState, useEffect, useRef } from "react";
import {
  House,
  Sparkles,
  CalendarClock,
  FileText,
  UserRound,
  MapPin,
  Bell,
  Settings,
  CircleHelp,
  BriefcaseBusiness,
  ClipboardList,
  Wrench,
  ShieldCheck,
  CarFront,
  Upload,
  PlusCircle,
  Building2,
  UsersRound,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Menu,
  LogOut,
  ArrowUpRight,
  LockKeyhole
} from "lucide-react";
import "./authenticated-layout.css";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

// Pure Lucide SVG iconography and readable labels for each role
const ROLE_CONFIGS = {
  customer: {
    label: "Customer Workspace",
    sublabel: "Personal services & home care",
    icon: House,
    badgeColor: "#ef438b",
    groups: [
      {
        title: "Main",
        items: [
          { id: "overview", label: "Overview", icon: House },
          { id: "book", label: "Explore Services", icon: Sparkles },
          { id: "activity", label: "My Bookings", icon: CalendarClock },
          { id: "post-request", label: "Custom Requests", icon: FileText },
          { id: "jobs", label: "Explore Local Jobs", icon: BriefcaseBusiness },
          { id: "applications", label: "My Applications", icon: ClipboardList }
        ]
      },
      {
        title: "Account",
        items: [
          { id: "profile", label: "My Profile", icon: UserRound },
          { id: "notifications", label: "Notifications", icon: Bell },
          { id: "settings", label: "Settings & Security", icon: Settings },
          { id: "support", label: "Help & Support", icon: CircleHelp }
        ]
      }
    ]
  },
  provider: {
    label: "Service Professional",
    sublabel: "Hyperlocal services & jobs",
    icon: Wrench,
    badgeColor: "#ef438b",
    groups: [
      {
        title: "Main",
        items: [
          { id: "overview", label: "Overview", icon: House },
          { id: "activity", label: "Incoming Bookings", icon: ClipboardList },
          { id: "requests", label: "Open Service Requests", icon: CalendarClock },
          { id: "jobs", label: "Find Jobs", icon: BriefcaseBusiness },
          { id: "applications", label: "My Applications", icon: FileText }
        ]
      },
      {
        title: "Professional",
        items: [
          { id: "worker", label: "Skills & Availability", icon: Wrench },
          { id: "profile", label: "Professional Profile", icon: UserRound }
        ]
      },
      {
        title: "Account",
        items: [
          { id: "notifications", label: "Notifications", icon: Bell },
          { id: "settings", label: "Settings & Security", icon: Settings },
          { id: "support", label: "Help & Support", icon: CircleHelp }
        ]
      }
    ]
  },
  driver: {
    label: "Driver Workspace",
    sublabel: "Personal driver & transit",
    icon: CarFront,
    badgeColor: "#ef438b",
    groups: [
      {
        title: "Main",
        items: [
          { id: "overview", label: "Overview", icon: House },
          { id: "activity", label: "Ride Bookings & Trips", icon: CarFront },
          { id: "requests", label: "Available Ride Requests", icon: CalendarClock },
          { id: "jobs", label: "Driver Vacancies", icon: BriefcaseBusiness },
          { id: "applications", label: "My Applications", icon: FileText }
        ]
      },
      {
        title: "Professional",
        items: [
          { id: "worker", label: "Driver Licence & Docs", icon: Upload },
          { id: "profile", label: "Driver Profile", icon: UserRound }
        ]
      },
      {
        title: "Account",
        items: [
          { id: "notifications", label: "Notifications", icon: Bell },
          { id: "settings", label: "Settings & Security", icon: Settings },
          { id: "support", label: "Help & Support", icon: CircleHelp }
        ]
      }
    ]
  },
  employer: {
    label: "Employer Workspace",
    sublabel: "Hiring & staff recruitment",
    icon: BriefcaseBusiness,
    badgeColor: "#ef438b",
    groups: [
      {
        title: "Main",
        items: [
          { id: "overview", label: "Hiring Overview", icon: House },
          { id: "post-job", label: "Post a Job", icon: PlusCircle },
          { id: "applicants", label: "Review Applicants", icon: ClipboardList },
          { id: "jobs", label: "Live Seeker View", icon: UsersRound }
        ]
      },
      {
        title: "Business",
        items: [
          { id: "business", label: "Business Profile", icon: Building2 }
        ]
      },
      {
        title: "Account",
        items: [
          { id: "profile", label: "Personal Profile", icon: UserRound },
          { id: "notifications", label: "Notifications", icon: Bell },
          { id: "settings", label: "Settings & Security", icon: Settings },
          { id: "support", label: "Help & Support", icon: CircleHelp }
        ]
      }
    ]
  },
  admin: {
    label: "Platform Administration",
    sublabel: "Restricted administrative console",
    icon: ShieldCheck,
    badgeColor: "#291a25",
    groups: [
      {
        title: "Administration",
        items: [
          { id: "admin-overview", label: "System Overview", icon: ShieldCheck },
          { id: "admin-users", label: "User Management", icon: UsersRound },
          { id: "admin-verifications", label: "Verification Queue", icon: Wrench },
          { id: "admin-jobs", label: "Job Postings", icon: BriefcaseBusiness },
          { id: "admin-bookings", label: "Booking Oversight", icon: CalendarClock },
          { id: "admin-requests", label: "Service Requests", icon: FileText },
          { id: "admin-reports", label: "Safety Reports", icon: CircleHelp }
        ]
      },
      {
        title: "Account",
        items: [
          { id: "profile", label: "Admin Profile", icon: UserRound },
          { id: "notifications", label: "Notifications", icon: Bell },
          { id: "settings", label: "Platform Security", icon: Settings },
          { id: "support", label: "System Help", icon: CircleHelp }
        ]
      }
    ]
  }
};

export default function AuthenticatedLayout({
  user,
  activeRole = "customer",
  onRoleChange,
  activeTab = "overview",
  onTabChange,
  onLogout,
  onBackHome,
  city = "Rajpura",
  onCityChange,
  cities = [],
  notificationCount = 0,
  children
}) {
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem("sevora_sidebar_collapsed") === "true";
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const workspaceRef = useRef(null);
  const userMenuRef = useRef(null);

  // Determine allowed roles for this authenticated user
  const userRoles = user?.roles || (user?.role ? [user.role] : ["customer"]);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.avatar]);

  // Strictly derive available workspaces from server-authorized user roles
  const allWorkspaceMeta = [
    { role: "customer", label: "Customer Workspace", icon: House },
    { role: "provider", label: "Service Provider Portal", icon: Wrench },
    { role: "driver", label: "Driver Hub", icon: CarFront },
    { role: "employer", label: "Employer Hiring", icon: BriefcaseBusiness },
    { role: "admin", label: "Master Admin Console", icon: ShieldCheck }
  ];

  const availableWorkspaces = allWorkspaceMeta.filter((ws) =>
    userRoles.includes(ws.role)
  );
  if (!availableWorkspaces.length) {
    availableWorkspaces.push(allWorkspaceMeta[0]);
  }

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (workspaceRef.current && !workspaceRef.current.contains(event.target)) {
        setWorkspaceMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem("sevora_sidebar_collapsed", String(next));
      return next;
    });
  };

  const handleSelectTab = (tabId) => {
    onTabChange(tabId);
    setMobileOpen(false);
  };

  const currentConfig = ROLE_CONFIGS[activeRole] || ROLE_CONFIGS.customer;
  const ActiveRoleIcon = currentConfig.icon;

  // Find active label for breadcrumbs
  let activeTabLabel = "Dashboard";
  for (const group of currentConfig.groups) {
    const found = group.items.find((item) => item.id === activeTab);
    if (found) {
      activeTabLabel = found.label;
      break;
    }
  }

  const avatarUrl = user?.avatar && !avatarFailed
    ? `${API_BASE.replace(/\/api$/, "")}${user.avatar}`
    : null;

  return (
    <div className={`auth-app-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
      {/* Mobile Drawer Backdrop */}
      <div
        className={`auth-sidebar-backdrop ${mobileOpen ? "mobile-open" : ""}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      {/* Persistent Left Sidebar */}
      <aside className={`auth-sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
        {/* Brand Header */}
        <div className="auth-sidebar-brand">
          <button className="auth-brand-link" onClick={onBackHome} type="button" title="Sevora Hyperlocal Marketplace">
            <span className="auth-brand-symbol">s.</span>
            <span className="auth-brand-text">
              sevora<span className="auth-brand-dot">.</span>
            </span>
          </button>
          <button
            type="button"
            className="auth-collapse-toggle"
            onClick={toggleCollapse}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label="Toggle sidebar width"
          >
            <ChevronLeft size={16} />
          </button>
        </div>

        {/* Workspace Switcher / Badge */}
        <div className="auth-workspace-banner" ref={workspaceRef}>
          <div className="auth-workspace-selector">
            <button
              type="button"
              className="auth-workspace-badge"
              onClick={() => availableWorkspaces.length > 1 && setWorkspaceMenuOpen((prev) => !prev)}
              style={{ cursor: availableWorkspaces.length > 1 ? "pointer" : "default" }}
              title={availableWorkspaces.length > 1 ? "Switch platform workspace" : currentConfig.label}
            >
              <div className="auth-workspace-badge-icon">
                <ActiveRoleIcon size={15} />
              </div>
              <div className="auth-workspace-info">
                <span className="auth-workspace-title">{currentConfig.label}</span>
                <span className="auth-workspace-subtitle">{currentConfig.sublabel}</span>
              </div>
              {availableWorkspaces.length > 1 && (
                <ChevronDown size={14} className="chevron" style={{ opacity: 0.6 }} />
              )}
            </button>

            {/* Workspace switcher menu */}
            {workspaceMenuOpen && (
              <div className="auth-workspace-dropdown" role="menu">
                <div style={{ padding: "4px 8px 6px", fontSize: "10px", fontWeight: 800, color: "#a4919e", textTransform: "uppercase" }}>
                  Switch Workspace
                </div>
                {availableWorkspaces.map((ws) => {
                  const ItemIcon = ws.icon;
                  const isSelected = activeRole === ws.role;
                  return (
                    <button
                      key={ws.role}
                      type="button"
                      className={`auth-workspace-option ${isSelected ? "active" : ""}`}
                      onClick={() => {
                        onRoleChange(ws.role);
                        setWorkspaceMenuOpen(false);
                      }}
                      role="menuitem"
                    >
                      <ItemIcon size={15} color={isSelected ? "#ef438b" : "#7d6575"} />
                      <span>{ws.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="auth-sidebar-nav" aria-label="Authenticated Navigation">
          {currentConfig.groups.map((group) => (
            <div key={group.title} className="auth-nav-group">
              <div className="auth-nav-group-title">{group.title}</div>
              {group.items.map((item) => {
                const ItemIcon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`auth-nav-item ${isActive ? "active" : ""}`}
                    onClick={() => handleSelectTab(item.id)}
                    title={collapsed ? item.label : undefined}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <span className="auth-nav-icon">
                      <ItemIcon size={17} />
                    </span>
                    <span className="auth-nav-label">{item.label}</span>
                    {item.badge && <span className="auth-nav-badge">{item.badge}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar Footer */}
        <div className="auth-sidebar-footer">
          <button
            type="button"
            className="auth-footer-btn"
            onClick={onBackHome}
            title="Browse Sevora Marketplace storefront"
          >
            <ArrowUpRight size={15} />
            <span>Storefront View</span>
          </button>
          <button
            type="button"
            className="auth-footer-btn"
            onClick={toggleCollapse}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
            <span>{collapsed ? "Expand" : "Collapse"}</span>
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="auth-main-area">
        {/* Global Top Navbar */}
        <header className="auth-top-navbar">
          <div className="auth-top-left">
            <button
              type="button"
              className="auth-mobile-menu-trigger"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Open mobile navigation drawer"
            >
              <Menu size={19} />
            </button>
            <div className="auth-breadcrumb">
              <span className="auth-breadcrumb-root">{currentConfig.label}</span>
              <span className="auth-breadcrumb-separator">/</span>
              <span className="auth-breadcrumb-current">{activeTabLabel}</span>
            </div>
          </div>

          <div className="auth-top-right">
            {/* City Locality Selector */}
            <div className="auth-city-badge" title="Active City & Service Region">
              <MapPin size={14} color="#ef438b" />
              <select
                aria-label="Current city"
                value={city}
                onChange={(e) => onCityChange && onCityChange(e.target.value)}
              >
                <option value="">Select city</option>
                {cities.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Notifications Trigger */}
            <button
              type="button"
              className="auth-icon-action"
              onClick={() => onTabChange("notifications")}
              title="View notifications"
              aria-label="Notifications"
            >
              <Bell size={16} />
              {notificationCount > 0 && <span className="auth-icon-badge" />}
            </button>

            {/* User Profile Pill & Dropdown */}
            <div className="auth-user-dropdown-container" ref={userMenuRef}>
              <button
                type="button"
                className="auth-user-trigger"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                aria-label="User account menu"
              >
                <div className="auth-user-avatar">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" onError={() => setAvatarFailed(true)} />
                  ) : (
                    (user?.name || "U").slice(0, 1).toUpperCase()
                  )}
                </div>
                <div className="auth-user-meta">
                  <span className="auth-user-name">{user?.name || "User"}</span>
                  <span className="auth-user-role-label">{currentConfig.label}</span>
                </div>
                <ChevronDown size={13} style={{ color: "#7d6575" }} />
              </button>

              {/* User Popover Menu */}
              {userMenuOpen && (
                <div className="auth-user-menu" role="menu">
                  <div className="auth-user-menu-header">
                    <strong>{user?.name || "User"}</strong>
                    <small>{user?.email || ""}</small>
                  </div>
                  <button
                    type="button"
                    className="auth-user-menu-item"
                    onClick={() => {
                      onTabChange("profile");
                      setUserMenuOpen(false);
                    }}
                    role="menuitem"
                  >
                    <UserRound size={15} />
                    <span>Profile & Avatar</span>
                  </button>
                  <button
                    type="button"
                    className="auth-user-menu-item"
                    onClick={() => {
                      onTabChange("settings");
                      setUserMenuOpen(false);
                    }}
                    role="menuitem"
                  >
                    <LockKeyhole size={15} />
                    <span>Security & Password</span>
                  </button>
                  <button
                    type="button"
                    className="auth-user-menu-item"
                    onClick={() => {
                      onTabChange("support");
                      setUserMenuOpen(false);
                    }}
                    role="menuitem"
                  >
                    <CircleHelp size={15} />
                    <span>Help & Support</span>
                  </button>
                  <div className="auth-menu-divider" />
                  <button
                    type="button"
                    className="auth-user-menu-item logout"
                    onClick={() => {
                      setUserMenuOpen(false);
                      onLogout();
                    }}
                    role="menuitem"
                  >
                    <LogOut size={15} />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Main Page Content */}
        <main className="auth-page-content">{children}</main>
      </div>
    </div>
  );
}
