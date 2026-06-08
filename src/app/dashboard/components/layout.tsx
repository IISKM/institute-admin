import React from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Calendar,
  CreditCard,
  Settings,
  LogOut,
  Search,
  Menu,
  X,
  Bell,
  ShieldCheck,
  Award,
  ClipboardList,
  FileCheck,
} from "lucide-react";
import { useBaseStore } from "@/hooks/store.hook";
import { getInitials } from "@/utils/misc";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const navigation = [
  { name: "Overview", href: "/dashboard/overview", icon: LayoutDashboard },
  { name: "Users", href: "/dashboard/users", icon: Users },
  { name: "Members", href: "/dashboard/members", icon: UserCheck },
  { name: "Fellows", href: "/dashboard/fellows", icon: Award },
  { name: "Requests", href: "/dashboard/requests", icon: ClipboardList },
  { name: "Events", href: "/dashboard/events", icon: Calendar },
  { name: "Certificates", href: "/dashboard/certificates", icon: FileCheck },
  { name: "Transactions", href: "/dashboard/transactions", icon: CreditCard },
  { name: "Settings", href: "/dashboard/settings", icon: Settings },
];

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const { user } = useBaseStore();

  return (
    <div className="flex h-screen w-full bg-white overflow-hidden font-sans">
      {/* Sidebar (Desktop only) */}
      <aside className="hidden lg:flex w-[280px] flex-col bg-gray-50 border-r border-gray-200 p-8 justify-between relative overflow-hidden shrink-0">
        <div className="absolute bottom-[-5%] right-[-5%] opacity-[0.03] rotate-[-15deg]">
          <img src="/Logo - Black.png" alt="" className="w-64 grayscale" />
        </div>

        <div className="space-y-10 relative z-10">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <img src="/Logo - Black.png" alt="IISKM Logo" className="h-9 w-auto" />
            <div>
              <span className="font-bold text-lg text-gray-900 tracking-tight block leading-none">IISKM</span>
              <span className="text-[10px] font-bold text-[#eab308] uppercase tracking-widest">Admin</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-5">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">Menu</p>
            <div className="space-y-1.5">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={cn(
                      "flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 group relative",
                      isActive
                        ? "bg-[#eab308] text-white shadow-lg shadow-[#eab308]/20"
                        : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                    )}
                  >
                    <Icon className={cn(
                      "h-5 w-5 transition-colors duration-300",
                      isActive ? "text-white" : "text-gray-400 group-hover:text-gray-900"
                    )} />
                    <span className="font-semibold text-sm">{item.name}</span>
                    {isActive && (
                      <div className="absolute right-2 h-1.5 w-1.5 rounded-full bg-white" />
                    )}
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="flex flex-col gap-4 relative z-10 pt-8 border-t border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="h-4 w-4 text-[#eab308]" />
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Admin Access</span>
          </div>
          <button
            onClick={() => navigate("/auth/logout")}
            className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-red-600 transition-colors group"
          >
            <LogOut className="h-4 w-4 text-gray-400 group-hover:text-red-600 transition-colors" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-white overflow-hidden">
        {/* Topbar / Header */}
        <header className="h-20 border-b border-gray-100 flex items-center justify-between px-6 lg:px-12 shrink-0 bg-white sticky top-0 z-30">
          <div className="flex items-center lg:hidden gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 text-gray-500 hover:bg-gray-50 rounded-xl"
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="flex items-center gap-2">
              <img src="/Logo - Black.png" alt="IISKM Logo" className="h-8 w-auto" />
              <div>
                <span className="font-bold text-base text-gray-900 tracking-tight block leading-none">IISKM</span>
                <span className="text-[9px] font-bold text-[#eab308] uppercase tracking-widest">Admin</span>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center bg-gray-50 rounded-2xl px-4 py-2.5 w-full max-w-md border border-gray-100 focus-within:bg-white focus-within:border-[#eab308] focus-within:ring-4 focus-within:ring-[#eab308]/5 transition-all">
            <Search className="h-4 w-4 text-gray-400 mr-2" />
            <input
              type="text"
              placeholder="Search..."
              className="bg-transparent border-none outline-none text-sm w-full text-gray-700 placeholder:text-gray-400"
            />
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2.5 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-xl transition-all">
              <Bell className="h-5 w-5" />
              <span className="absolute top-2.5 right-2.5 h-2 w-2 bg-[#eab308] border-2 border-white rounded-full"></span>
            </button>
            <div className="h-8 w-[1px] bg-gray-100 mx-2 hidden sm:block"></div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-gray-900 leading-none">{user?.fullName}</p>
                <p className="text-[10px] text-[#eab308] mt-1 uppercase font-bold tracking-widest">{user?.role ?? "Admin"}</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-gray-100 border border-gray-200 overflow-hidden shadow-sm">
                {user?.profilePicture?.url ? (
                  <img src={user.profilePicture.url} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full w-full text-white font-bold text-sm bg-[#eab308]">
                    {getInitials(user?.fullName ?? "A")}
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-[1600px] mx-auto p-6 lg:p-12 space-y-10">
            {children}

            {/* Footer */}
            <footer className="pt-12 pb-8 border-t border-gray-50 text-center sm:text-left flex flex-col sm:flex-row justify-between items-center gap-4 text-gray-400 text-xs">
              <p>&copy; 2026 IISKM Admin. All rights reserved.</p>
              <div className="flex items-center gap-6">
                <a href="#" className="hover:text-gray-900 transition-colors font-medium">Privacy</a>
                <a href="#" className="hover:text-gray-900 transition-colors font-medium">Terms</a>
                <a href="#" className="hover:text-gray-900 transition-colors font-medium">Help Center</a>
              </div>
            </footer>
          </div>
        </main>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 w-[280px] bg-white shadow-2xl flex flex-col animate-in slide-in-from-left duration-300">
            <div className="p-8 flex items-center justify-between border-b border-gray-50">
              <div className="flex items-center gap-2">
                <img src="/Logo - Black.png" alt="IISKM Logo" className="h-8 w-auto" />
                <div>
                  <span className="font-bold text-lg text-gray-900 tracking-tight block leading-none">IISKM</span>
                  <span className="text-[9px] font-bold text-[#eab308] uppercase tracking-widest">Admin</span>
                </div>
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-2 text-gray-400 hover:bg-gray-50 rounded-lg"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <nav className="flex-1 p-6 space-y-1.5 overflow-y-auto">
              {navigation.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200",
                      isActive
                        ? "bg-[#eab308] text-white shadow-md shadow-[#eab308]/20"
                        : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                    )}
                  >
                    <Icon className={cn(
                      "h-5 w-5",
                      isActive ? "text-white" : "text-gray-400"
                    )} />
                    <span className="font-semibold text-sm">{item.name}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-8 border-t border-gray-50">
              <button
                onClick={() => navigate("/auth/logout")}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-semibold text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all duration-200"
              >
                <LogOut className="h-5 w-5 text-gray-400" />
                Sign out
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
