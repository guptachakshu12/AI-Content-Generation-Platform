
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  Sparkles,
  Files,
  Mic2,
  WandSparkles,
  Repeat2,
  Languages,
  ChartNoAxesCombined,
  Settings,
  ChevronLeft,
  ChevronRight,
  PenSquare,
  X,
  LogOut,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

const mainNavigation = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Projects", path: "/projects", icon: FolderKanban },
  { name: "AI Generator", path: "/generate", icon: Sparkles },
  { name: "Content Library", path: "/content", icon: Files },
  { name: "Brand Voices", path: "/brand-voices", icon: Mic2 },
];

const aiTools = [
  { name: "Rewrite Content", path: "/rewrite", icon: WandSparkles },
  { name: "Repurpose", path: "/repurpose", icon: Repeat2 },
  { name: "Translate", path: "/translate", icon: Languages },
  { name: "SEO Analyzer", path: "/seo", icon: ChartNoAxesCombined },
];

function Sidebar({ mobileOpen = false, onCloseMobile }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  // Authentication
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const displayName = user?.username || "My Workspace";
  const initial = displayName.charAt(0).toUpperCase();

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully!");
    onCloseMobile?.();
    navigate("/login", { replace: true });
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `group flex items-center rounded-control py-2.5 text-[13px] font-medium transition-colors ${
      collapsed ? "justify-center px-2.5" : "gap-3 px-3"
    } ${
      isActive
        ? "bg-primary-light text-primary font-semibold"
        : "text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
    }`;

  const content = (
    <aside
      className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-border bg-surface transition-[width] duration-200 ${
        collapsed ? "w-[76px]" : "w-[250px]"
      }`}
    >
      {/* Brand */}
      <div
        className={`flex h-header items-center border-b border-border ${
          collapsed ? "justify-center px-2" : "justify-between px-4"
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-primary text-white">
            <PenSquare size={18} />
          </div>

          {!collapsed && (
            <div className="min-w-0">
              <h1 className="truncate text-[15px] font-bold tracking-tight text-text-primary">
                Content Studio
              </h1>
              <p className="truncate text-[10px] text-text-muted">
                AI-powered workspace
              </p>
            </div>
          )}
        </div>

        {!collapsed && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Collapse sidebar"
            className="hidden rounded-lg p-1.5 text-text-muted transition hover:bg-surface-secondary hover:text-primary lg:inline-flex"
          >
            <ChevronLeft size={17} />
          </button>
        )}

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-text-muted transition hover:bg-surface-secondary hover:text-text-primary lg:hidden"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {collapsed && (
        <div className="hidden justify-center border-b border-border-subtle py-1.5 lg:flex">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label="Expand sidebar"
            className="rounded-lg p-1.5 text-text-muted transition hover:bg-surface-secondary hover:text-primary"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="studio-scrollbar flex-1 space-y-6 overflow-y-auto px-3 py-6">
        <section>
          {!collapsed && (
            <p className="mb-2.5 px-3 text-[10px] font-bold uppercase tracking-[1.4px] text-text-muted">
              Workspace
            </p>
          )}

          <div className="space-y-1">
            {mainNavigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  title={collapsed ? item.name : undefined}
                  onClick={onCloseMobile}
                  className={linkClass}
                >
                  <Icon size={18} strokeWidth={1.8} className="shrink-0" />
                  {!collapsed && <span className="truncate">{item.name}</span>}
                </NavLink>
              );
            })}
          </div>
        </section>

        <section>
          {!collapsed && (
            <p className="mb-2.5 px-3 text-[10px] font-bold uppercase tracking-[1.4px] text-text-muted">
              AI Tools
            </p>
          )}

          <div className="space-y-1">
            {aiTools.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  title={collapsed ? item.name : undefined}
                  onClick={onCloseMobile}
                  className={linkClass}
                >
                  <Icon size={18} strokeWidth={1.8} className="shrink-0" />
                  {!collapsed && <span className="truncate">{item.name}</span>}
                </NavLink>
              );
            })}
          </div>
        </section>
      </nav>

      {/* Bottom section */}
      <div className="border-t border-border p-3">
        <NavLink
          to="/settings"
          title={collapsed ? "Settings" : undefined}
          onClick={onCloseMobile}
          className={linkClass}
        >
          <Settings size={18} strokeWidth={1.8} className="shrink-0" />
          {!collapsed && <span className="truncate">Settings</span>}
        </NavLink>

        {/* Logged-in user */}
        <div
          className={`mt-3 flex items-center rounded-control bg-surface-secondary p-2.5 ${
            collapsed ? "justify-center" : "gap-3"
          }`}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-bold text-primary">
            {initial}
          </div>

          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-text-primary">
                {displayName}
              </p>
              <p className="truncate text-[10px] text-text-muted">
                {user?.email || "Personal account"}
              </p>
            </div>
          )}
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? "Logout" : undefined}
          className={`mt-2 flex w-full items-center rounded-control py-2.5 text-[13px] font-medium text-danger transition-colors hover:bg-red-50 ${
            collapsed ? "justify-center px-2.5" : "gap-3 px-3"
          }`}
        >
          <LogOut size={18} className="shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop */}
      <div className="hidden lg:block">{content}</div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <button
            type="button"
            aria-label="Close sidebar backdrop"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-text-primary/30 backdrop-blur-[1px]"
          />
          <div className="relative z-10">{content}</div>
        </div>
      )}
    </>
  );
}

export default Sidebar;
