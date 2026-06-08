import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router";
import {
  Settings,
  Users,
  ShieldCheck,
  Building,
  Mail,
  Phone,
  MapPin,
  Save,
  Trash2,
  Plus,
  RefreshCw,
  Sliders,
  DollarSign,
  Power,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

import AddTeamMemberModal from "./components/AddTeamMemberModal";
import type { IGeneralSettings, ITeamMember, AdminPermission } from "@/types/settings";

// --- PRE-SEEDED ADMINS ---
const INITIAL_TEAM_MEMBERS: ITeamMember[] = [
  {
    id: "team-1",
    fullName: "Super Administrator",
    email: "super.admin@iiskm.org",
    role: "super_admin",
    permissions: ["users", "members", "fellows", "requests", "events", "certificates", "transactions", "settings"],
    status: "active",
    createdAt: new Date("2024-01-01T08:00:00Z"),
    updatedAt: new Date(),
  },
  {
    id: "team-2",
    fullName: "Sarah Connor",
    email: "sarah.connor@example.com",
    role: "admin",
    permissions: ["users", "members", "fellows", "requests"],
    status: "active",
    createdAt: new Date("2025-11-20T10:00:00Z"),
    updatedAt: new Date(),
  },
  {
    id: "team-3",
    fullName: "Elizabeth Black",
    email: "elizabeth.black@example.com",
    role: "admin",
    permissions: ["events", "certificates"],
    status: "active",
    createdAt: new Date("2026-05-10T12:00:00Z"),
    updatedAt: new Date(),
  },
  {
    id: "team-4",
    fullName: "Tobi Adebayo",
    email: "tobi.adebayo@example.com",
    role: "admin",
    permissions: ["transactions"],
    status: "suspended",
    createdAt: new Date("2026-06-05T14:00:00Z"),
    updatedAt: new Date(),
  },
];

const DEFAULT_GENERAL_SETTINGS: IGeneralSettings = {
  instituteName: "International Institute of Systemic Knowledge Management",
  contactEmail: "support@iiskm.org",
  contactNumber: "+234 809 999 9999",
  address: "12 Marina, Lagos Headquarters, Nigeria",
  defaultCurrency: "NGN",
  maintenanceMode: false,
  allowSelfRegistration: true,
  currentTermYear: "2026",
};

export default function SettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("tab") || "general";

  // General Settings State
  const [generalSettings, setGeneralSettings] = useState<IGeneralSettings>(DEFAULT_GENERAL_SETTINGS);
  const [isSavingGeneral, setIsSavingGeneral] = useState(false);

  // Team Members State
  const [teamMembers, setTeamMembers] = useState<ITeamMember[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Load configuration from local cache
  useEffect(() => {
    // 1. General Settings
    try {
      const storedGen = localStorage.getItem("iiskm_general_settings");
      if (storedGen) {
        setGeneralSettings(JSON.parse(storedGen));
      } else {
        localStorage.setItem("iiskm_general_settings", JSON.stringify(DEFAULT_GENERAL_SETTINGS));
      }
    } catch (e) {
      console.error("Failed to load general settings", e);
    }

    // 2. Team Members
    try {
      const storedTeam = localStorage.getItem("iiskm_admin_team_members");
      if (storedTeam) {
        setTeamMembers(
          JSON.parse(storedTeam).map((t: any) => ({
            ...t,
            createdAt: new Date(t.createdAt),
            updatedAt: new Date(t.updatedAt),
          }))
        );
      } else {
        localStorage.setItem("iiskm_admin_team_members", JSON.stringify(INITIAL_TEAM_MEMBERS));
        setTeamMembers(INITIAL_TEAM_MEMBERS);
      }
    } catch (e) {
      console.error("Failed to load team members", e);
    }
  }, []);

  const handleTabChange = (val: string) => {
    setSearchParams({ tab: val });
  };

  // Save General settings to local storage
  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingGeneral(true);
    
    setTimeout(() => {
      try {
        localStorage.setItem("iiskm_general_settings", JSON.stringify(generalSettings));
        toast.success("System configurations updated successfully!");
      } catch (err) {
        toast.error("Failed to save settings");
      } finally {
        setIsSavingGeneral(false);
      }
    }, 800);
  };

  // Add a team member
  const handleAddTeamMemberSubmit = async (payload: any) => {
    const newMember: ITeamMember = {
      id: `team-local-${Date.now()}`,
      fullName: payload.fullName,
      email: payload.email,
      role: payload.role || "admin",
      permissions: payload.permissions,
      status: payload.status || "active",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updated = [newMember, ...teamMembers];
    setTeamMembers(updated);
    localStorage.setItem("iiskm_admin_team_members", JSON.stringify(updated));
    return Promise.resolve();
  };

  // Delete a team member
  const handleDeleteTeamMember = (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove ${name} from the administrator registry?`)) {
      const updated = teamMembers.filter((m) => m.id !== id);
      setTeamMembers(updated);
      localStorage.setItem("iiskm_admin_team_members", JSON.stringify(updated));
      toast.success(`Administrator ${name} removed`);
    }
  };

  // Toggle activation/suspension status of team member
  const handleToggleStatus = (id: string) => {
    const updated = teamMembers.map((m) => {
      if (m.id === id) {
        const nextStatus = m.status === "active" ? "suspended" : "active";
        toast.info(`Admin status set to ${nextStatus}`);
        return {
          ...m,
          status: nextStatus as "active" | "suspended",
          updatedAt: new Date(),
        };
      }
      return m;
    });
    setTeamMembers(updated);
    localStorage.setItem("iiskm_admin_team_members", JSON.stringify(updated));
  };

  // Calculate team stats cards overview metrics
  const teamStats = useMemo(() => {
    let total = teamMembers.length;
    let active = 0;
    let suspended = 0;
    let superAdmins = 0;

    teamMembers.forEach((m) => {
      if (m.status === "active") active++;
      else if (m.status === "suspended") suspended++;
      if (m.role === "super_admin") superAdmins++;
    });

    return { total, active, suspended, superAdmins };
  }, [teamMembers]);

  // Permission badges color coding helper
  const getPermissionBadgeStyle = (perm: AdminPermission) => {
    switch (perm) {
      case "users":
        return "bg-purple-50 border-purple-100 text-purple-700";
      case "members":
        return "bg-emerald-50 border-emerald-100 text-emerald-700";
      case "fellows":
        return "bg-blue-50 border-blue-100 text-blue-700";
      case "requests":
        return "bg-teal-50 border-teal-100 text-teal-700";
      case "events":
        return "bg-amber-50 border-amber-100 text-amber-700";
      case "certificates":
        return "bg-yellow-50 border-yellow-250 text-yellow-800";
      case "transactions":
        return "bg-indigo-50 border-indigo-100 text-indigo-700";
      case "settings":
        return "bg-gray-50 border-gray-150 text-gray-700";
      default:
        return "bg-gray-50 text-gray-500";
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">System Settings</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Maintain institutional profile details, toggle system settings, and manage admin privileges.
          </p>
        </div>
      </div>

      {/* Tabs segment */}
      <Tabs defaultValue="general" value={activeTab} onValueChange={handleTabChange} className="w-full space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2 bg-gray-100 p-1 rounded-xl">
          <TabsTrigger
            value="general"
            className="font-bold rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#ca9906] text-gray-500"
          >
            <Settings className="h-4 w-4 mr-2" />
            General Settings
          </TabsTrigger>
          <TabsTrigger
            value="team"
            className="font-bold rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#ca9906] text-gray-500"
          >
            <Users className="h-4 w-4 mr-2" />
            Team Members
          </TabsTrigger>
        </TabsList>

        {/* --- GENERAL SETTINGS CONTENT --- */}
        <TabsContent value="general" className="mt-0 outline-none">
          <form onSubmit={handleSaveGeneral} className="space-y-6">
            
            {/* Identity Card */}
            <Card className="border border-gray-150 shadow-xs bg-white">
              <CardHeader className="border-b border-gray-50 px-6 py-4">
                <div className="flex items-center gap-2">
                  <Building className="h-5 w-5 text-[#eab308]" />
                  <div>
                    <CardTitle className="text-sm font-bold text-gray-900">Institute Identity</CardTitle>
                    <CardDescription className="text-[11px] text-gray-400 font-semibold mt-0.5">
                      Configure corporate name branding and registry term.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                
                {/* Institute Name */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                    Institute Branding Name
                  </label>
                  <input
                    type="text"
                    value={generalSettings.instituteName}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, instituteName: e.target.value })}
                    className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-gray-700 focus:bg-white focus:border-[#eab308] focus:ring-4 focus:ring-[#eab308]/5 outline-none transition-all"
                    required
                  />
                </div>

                {/* Term Year */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                    Active Registry Term Year
                  </label>
                  <input
                    type="text"
                    value={generalSettings.currentTermYear}
                    onChange={(e) => setGeneralSettings({ ...generalSettings, currentTermYear: e.target.value })}
                    className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-gray-700 focus:bg-white focus:border-[#eab308] focus:ring-4 focus:ring-[#eab308]/5 outline-none transition-all"
                    required
                  />
                </div>

                {/* Corporate Address */}
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                    Headquarters Physical Address
                  </label>
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-[#eab308] focus-within:ring-2 focus-within:ring-[#eab308]/5 transition-all">
                    <MapPin className="h-4 w-4 text-gray-400 mr-2.5 shrink-0" />
                    <input
                      type="text"
                      value={generalSettings.address}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, address: e.target.value })}
                      className="bg-transparent border-none outline-none text-xs w-full text-gray-700 placeholder:text-gray-400 font-semibold"
                      required
                    />
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* Contact Details Card */}
            <Card className="border border-gray-150 shadow-xs bg-white">
              <CardHeader className="border-b border-gray-50 px-6 py-4">
                <div className="flex items-center gap-2">
                  <Mail className="h-5 w-5 text-[#eab308]" />
                  <div>
                    <CardTitle className="text-sm font-bold text-gray-900">Contact Information</CardTitle>
                    <CardDescription className="text-[11px] text-gray-400 font-semibold mt-0.5">
                      System auto-replies and support contacts.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                
                {/* Support Email */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                    Default Sender Support Email
                  </label>
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-[#eab308] focus-within:ring-2 focus-within:ring-[#eab308]/5 transition-all">
                    <Mail className="h-4 w-4 text-gray-400 mr-2.5 shrink-0" />
                    <input
                      type="email"
                      value={generalSettings.contactEmail}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, contactEmail: e.target.value })}
                      className="bg-transparent border-none outline-none text-xs w-full text-gray-700 placeholder:text-gray-400 font-semibold"
                      required
                    />
                  </div>
                </div>

                {/* Support Number */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                    Registry Contact Phone Number
                  </label>
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-[#eab308] focus-within:ring-2 focus-within:ring-[#eab308]/5 transition-all">
                    <Phone className="h-4 w-4 text-gray-400 mr-2.5 shrink-0" />
                    <input
                      type="text"
                      value={generalSettings.contactNumber}
                      onChange={(e) => setGeneralSettings({ ...generalSettings, contactNumber: e.target.value })}
                      className="bg-transparent border-none outline-none text-xs w-full text-gray-700 placeholder:text-gray-400 font-semibold"
                      required
                    />
                  </div>
                </div>

              </CardContent>
            </Card>

            {/* System Parameters Card */}
            <Card className="border border-gray-150 shadow-xs bg-white">
              <CardHeader className="border-b border-gray-50 px-6 py-4">
                <div className="flex items-center gap-2">
                  <Sliders className="h-5 w-5 text-[#eab308]" />
                  <div>
                    <CardTitle className="text-sm font-bold text-gray-900">System Parameters</CardTitle>
                    <CardDescription className="text-[11px] text-gray-400 font-semibold mt-0.5">
                      Toggle active states and transaction settings.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Currency Default Selection */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">
                      Ledger Base Currency Code
                    </label>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4.5 w-4.5 text-gray-400 shrink-0" />
                      <Select
                        value={generalSettings.defaultCurrency}
                        onValueChange={(val: "NGN" | "GBP") =>
                          setGeneralSettings({ ...generalSettings, defaultCurrency: val })
                        }
                      >
                        <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308]">
                          <SelectValue placeholder="Currency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="NGN">NGN (Nigerian Naira - ₦)</SelectItem>
                          <SelectItem value="GBP">GBP (British Pound Sterling - £)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Toggles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3">
                  
                  {/* Maintenance Mode */}
                  <div className="flex justify-between items-center p-4 border border-gray-150 rounded-2xl bg-gray-50/20">
                    <div className="space-y-1 pr-4">
                      <span className="text-xs font-bold text-gray-900 block leading-tight">
                        Maintenance Lock Mode
                      </span>
                      <span className="text-[10px] text-gray-400 font-semibold block leading-normal">
                        Temporarily restrict public access to portal databases.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setGeneralSettings({ ...generalSettings, maintenanceMode: !generalSettings.maintenanceMode })}
                      className={cn(
                        "h-8 w-14 rounded-full p-1 transition-colors relative shrink-0",
                        generalSettings.maintenanceMode ? "bg-red-500" : "bg-gray-200"
                      )}
                    >
                      <div className={cn(
                        "h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200",
                        generalSettings.maintenanceMode ? "translate-x-6" : "translate-x-0"
                      )} />
                    </button>
                  </div>

                  {/* Allow Self Registration */}
                  <div className="flex justify-between items-center p-4 border border-gray-150 rounded-2xl bg-gray-50/20">
                    <div className="space-y-1 pr-4">
                      <span className="text-xs font-bold text-gray-900 block leading-tight">
                        Public Self-Registration
                      </span>
                      <span className="text-[10px] text-gray-400 font-semibold block leading-normal">
                        Allow users to register and request membership levels directly.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setGeneralSettings({ ...generalSettings, allowSelfRegistration: !generalSettings.allowSelfRegistration })}
                      className={cn(
                        "h-8 w-14 rounded-full p-1 transition-colors relative shrink-0",
                        generalSettings.allowSelfRegistration ? "bg-emerald-500" : "bg-gray-200"
                      )}
                    >
                      <div className={cn(
                        "h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200",
                        generalSettings.allowSelfRegistration ? "translate-x-6" : "translate-x-0"
                      )} />
                    </button>
                  </div>

                </div>

              </CardContent>
            </Card>

            {/* Save Buttons */}
            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                disabled={isSavingGeneral}
                className="h-11 bg-[#eab308] hover:bg-[#ca9906] text-white font-bold px-6 rounded-xl shadow-md shadow-[#eab308]/10 flex items-center gap-2"
              >
                {isSavingGeneral ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4.5 w-4.5" />
                )}
                {isSavingGeneral ? "Saving Settings..." : "Save Settings"}
              </Button>
            </div>

          </form>
        </TabsContent>

        {/* --- TEAM MEMBERS CONTENT --- */}
        <TabsContent value="team" className="mt-0 outline-none space-y-6 animate-in fade-in duration-300">
          
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Total */}
            <Card className="border border-gray-150 shadow-xs bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Administrators</span>
                <div className="h-8 w-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-[#eab308]">
                  <Users className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="text-2xl font-black text-gray-900 tracking-tight">
                  {teamStats.total}
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-semibold">
                  Admin team accounts
                </p>
              </CardContent>
            </Card>

            {/* Active */}
            <Card className="border border-gray-150 shadow-xs bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Active Status</span>
                <div className="h-8 w-8 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                  <ShieldCheck className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="text-2xl font-black text-gray-900 tracking-tight">
                  {teamStats.active}
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-semibold">
                  Active administrators
                </p>
              </CardContent>
            </Card>

            {/* Suspended */}
            <Card className="border border-gray-150 shadow-xs bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Suspended</span>
                <div className="h-8 w-8 rounded-xl bg-red-55/10 border border-red-100 flex items-center justify-center text-red-550">
                  <ShieldAlert className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="text-2xl font-black text-gray-900 tracking-tight">
                  {teamStats.suspended}
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-semibold">
                  Restricted accounts
                </p>
              </CardContent>
            </Card>

            {/* Super Admins */}
            <Card className="border border-gray-150 shadow-xs bg-white">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Super Admins</span>
                <div className="h-8 w-8 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-700">
                  <ShieldCheck className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="text-2xl font-black text-gray-900 tracking-tight">
                  {teamStats.superAdmins}
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-semibold">
                  Full system control
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Table Header Section */}
          <div className="flex justify-between items-center px-1">
            <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest">
              Administrators Registry
            </h3>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="h-9.5 text-xs bg-[#eab308] hover:bg-[#ca9906] text-white font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="h-4 w-4" />
              Add Team Member
            </Button>
          </div>

          {/* Team Table */}
          <Card className="border border-gray-150 shadow-sm bg-white overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 border-b border-gray-100 text-gray-400 text-[10px] font-bold uppercase tracking-wider select-none">
                      <th className="px-6 py-4">Administrator Name</th>
                      <th className="px-6 py-4">Email Address</th>
                      <th className="px-6 py-4">System Role</th>
                      <th className="px-6 py-4">Module Permissions Access</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-sm font-medium text-gray-700">
                    {teamMembers.map((m) => {
                      const isSuper = m.role === "super_admin";
                      return (
                        <tr key={m.id} className="hover:bg-gray-50/35 transition-colors">
                          
                          {/* Name Block */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className={cn(
                                "h-8.5 w-8.5 rounded-xl border flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs",
                                isSuper 
                                  ? "bg-purple-50 border-purple-100 text-purple-700" 
                                  : "bg-amber-50 border-amber-100 text-[#ca9906]"
                              )}>
                                {m.fullName.charAt(0)}
                              </div>
                              <span className="font-bold text-gray-900 block">
                                {m.fullName}
                              </span>
                            </div>
                          </td>

                          {/* Email */}
                          <td className="px-6 py-4 text-xs font-semibold text-gray-500">
                            {m.email}
                          </td>

                          {/* Role */}
                          <td className="px-6 py-4">
                            <span className={cn(
                              "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase border tracking-wider",
                              isSuper 
                                ? "bg-purple-100/50 text-purple-700 border-purple-200" 
                                : "bg-amber-100/30 text-amber-600 border-amber-100"
                            )}>
                              {isSuper ? "Super Admin" : "Admin"}
                            </span>
                          </td>

                          {/* Permissions badgify */}
                          <td className="px-6 py-4 max-w-xs">
                            <div className="flex flex-wrap gap-1">
                              {isSuper ? (
                                <span className="inline-flex px-2 py-0.5 rounded-md text-[9px] font-bold uppercase border bg-purple-50 border-purple-100 text-purple-700">
                                  Full System Root Access
                                </span>
                              ) : m.permissions.length === 0 ? (
                                <span className="text-[10px] text-gray-400 font-semibold italic">
                                  No Access Roles Assigned
                                </span>
                              ) : (
                                m.permissions.map((perm) => (
                                  <span
                                    key={perm}
                                    className={cn(
                                      "inline-flex px-1.5 py-0.5 rounded-md text-[8px] font-extrabold uppercase border tracking-wider",
                                      getPermissionBadgeStyle(perm)
                                    )}
                                  >
                                    {perm}
                                  </span>
                                ))
                              )}
                            </div>
                          </td>

                          {/* Status */}
                          <td className="px-6 py-4">
                            <span className={cn(
                              "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase border tracking-wider",
                              m.status === "active"
                                ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                                : "bg-red-50 border-red-150 text-red-655"
                            )}>
                              {m.status}
                            </span>
                          </td>

                          {/* Row Actions */}
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-1.5">
                              {!isSuper && (
                                <>
                                  <Button
                                    variant="ghost"
                                    size="xs"
                                    onClick={() => handleToggleStatus(m.id)}
                                    className={cn(
                                      "rounded-lg border border-transparent font-bold text-[10px] flex items-center gap-1",
                                      m.status === "active"
                                        ? "text-red-550 hover:bg-red-50 hover:border-red-100"
                                        : "text-emerald-600 hover:bg-emerald-50 hover:border-emerald-100"
                                    )}
                                  >
                                    <Power className="h-3 w-3" />
                                    {m.status === "active" ? "Suspend" : "Activate"}
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="xs"
                                    onClick={() => handleDeleteTeamMember(m.id, m.fullName)}
                                    className="rounded-lg border border-transparent hover:border-red-150 text-red-655 hover:bg-red-50 font-bold text-[10px] flex items-center gap-1"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                    Delete
                                  </Button>
                                </>
                              )}
                            </div>
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Provisioning Admin Wizard modal */}
      <AddTeamMemberModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddTeamMemberSubmit}
      />
    </div>
  );
}
