import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  RefreshCw,
  SlidersHorizontal,
  XCircle,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileCheck,
  Building2,
  Calendar,
  Plus,
} from "lucide-react";
import { toast } from "sonner";

import certificateService from "@/services/certificate.service";
import userService from "@/services/user.service";
import eventService from "@/services/event.service";
import branchService from "@/services/branch.service";

import type { ICertificate } from "@/types/certificate";
import type { IUser } from "@/types/user";
import type { IEvent } from "@/types/event";
import type { IBranch } from "@/types/branch";

import CertificateDetailPanel from "./components/CertificateDetailPanel";
import IssueCertificateModal from "./components/IssueCertificateModal";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

// --- FALLBACK MOCKS FOR EVENTS & BRANCHES & USERS ---
const MOCK_EVENTS_FALLBACK: any[] = [
  { id: "event-1", title: "International Knowledge Management Summit 2026", eventType: "conference" },
  { id: "event-2", title: "Webinar: Generative AI & Knowledge Graphs", eventType: "webinar" },
  { id: "event-3", title: "Workshop: Building Collaborative Workspaces", eventType: "workshop" },
  { id: "event-4", title: "Annual General Assembly & Awards 2026", eventType: "seminar" },
];

const MOCK_BRANCHES_FALLBACK: any[] = [
  { id: "mock-branch-1", name: "Lagos Headquarters", code: "LOS" },
  { id: "mock-branch-2", name: "Abuja Office", code: "ABJ" },
  { id: "mock-branch-3", name: "Port Harcourt Chapter", code: "PHC" },
  { id: "mock-branch-4", name: "Ibadan Branch", code: "IBA" },
];

const MOCK_USERS_FALLBACK: any[] = [
  { id: "user-1", fullName: "Chidi Eze", email: "chidi.eze@example.com" },
  { id: "user-2", fullName: "Amina Bello", email: "amina.bello@example.com" },
  { id: "user-3", fullName: "John Doe", email: "john.doe@example.com" },
  { id: "user-4", fullName: "Sarah Connor", email: "sarah.connor@example.com" },
  { id: "user-5", fullName: "David Adeleke", email: "david.adeleke@example.com" },
  { id: "user-6", fullName: "Jane Smith", email: "jane.smith@example.com" },
];

export default function CertificatesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [eventFilter, setEventFilter] = useState("all");
  const [branchFilter, setBranchFilter] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedCertificateId, setSelectedCertificateId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // Sorting state
  const [sortField, setSortField] = useState<"certificateNumber" | "user" | "event" | "branch" | "status" | "createdAt" | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // --- API QUERIES ---
  const { data: certsData, isLoading: certsLoading, refetch: refetchCerts } = useQuery({
    queryKey: ["certificates-registry"],
    queryFn: () => certificateService.findAll().catch(() => ({ data: [] })),
  });

  const { data: usersData } = useQuery({
    queryKey: ["certificates-users"],
    queryFn: () => userService.findAll().catch(() => ({ data: [] })),
  });

  const { data: eventsData } = useQuery({
    queryKey: ["certificates-events"],
    queryFn: () => eventService.findAll().catch(() => ({ data: [] })),
  });

  const { data: branchesData } = useQuery({
    queryKey: ["certificates-branches"],
    queryFn: () => branchService.findAll().catch(() => ({ data: [] })),
  });

  // --- COMBINE API & FALLBACK MOCK OPTIONS ---
  const usersList = useMemo(() => {
    const list = (usersData?.data || []) as IUser[];
    return list.length > 0 ? list : MOCK_USERS_FALLBACK;
  }, [usersData]);

  const branchesList = useMemo(() => {
    const list = (branchesData?.data || []) as IBranch[];
    return list.length > 0 ? list : MOCK_BRANCHES_FALLBACK;
  }, [branchesData]);

  const eventsList = useMemo(() => {
    const apiList = (eventsData?.data || []) as IEvent[];
    const baseList = apiList.length > 0 ? apiList : MOCK_EVENTS_FALLBACK;

    // Load custom events from localStorage
    let customEvents: any[] = [];
    try {
      const stored = localStorage.getItem("iiskm_custom_events");
      if (stored) {
        customEvents = JSON.parse(stored);
      }
    } catch (err) {
      console.error("Failed to parse custom events", err);
    }
    return [...customEvents, ...baseList];
  }, [eventsData]);

  // Combine fetched registry with local changes
  const certificatesList = useMemo(() => {
    return (certsData?.data || []) as ICertificate[];
  }, [certsData]);

  // Dynamic statistics calculations
  const stats = useMemo(() => {
    let total = certificatesList.length;
    let issued = 0;
    let pending = 0;
    let revoked = 0;

    certificatesList.forEach((c) => {
      if (c.status === "issued") issued++;
      else if (c.status === "pending") pending++;
      else if (c.status === "revoked") revoked++;
    });

    return { total, issued, pending, revoked };
  }, [certificatesList]);

  // Handle Sync / Sync
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetchCerts();
      toast.success("Certificates registry synced");
    } catch (e) {
      toast.error("Failed to sync certificates registry");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleFilterChange = (setter: any, value: any) => {
    setter(value);
    setCurrentPage(1);
  };

  // Status mutation handlers
  const handleStatusChange = async (id: string, status: "issued" | "revoked" | "pending") => {
    try {
      const res = await certificateService.updateStatus(id, status);
      if (res.success) {
        toast.success(`Certificate ${status === "issued" ? "approved & issued" : "revoked"}`);
        refetchCerts();
      } else {
        toast.error(res.message || "Failed to update status");
      }
    } catch (err) {
      toast.error("Failed to update certificate status");
    }
  };

  const handleCreateSubmit = async (payload: any) => {
    const res = await certificateService.create(payload);
    if (res.success) {
      refetchCerts();
    } else {
      throw new Error(res.message);
    }
  };

  // Filtering logic
  const filteredCertificates = useMemo(() => {
    return certificatesList.filter((c) => {
      const search = searchTerm.toLowerCase();
      const matchSearch =
        c.certificateNumber.toLowerCase().includes(search) ||
        c.user.fullName.toLowerCase().includes(search) ||
        c.user.email.toLowerCase().includes(search);

      const matchEvent = eventFilter === "all" || c.event.title === eventFilter;
      const matchBranch = branchFilter === "all" || c.branch.name === branchFilter || c.branch.code === branchFilter;

      return matchSearch && matchEvent && matchBranch;
    });
  }, [certificatesList, searchTerm, eventFilter, branchFilter]);

  // Sorting logic
  const sortedCertificates = useMemo(() => {
    if (!sortField) return filteredCertificates;

    return [...filteredCertificates].sort((a, b) => {
      let valA: any = "";
      let valB: any = "";

      if (sortField === "certificateNumber") {
        valA = a.certificateNumber.toLowerCase();
        valB = b.certificateNumber.toLowerCase();
      } else if (sortField === "user") {
        valA = a.user.fullName.toLowerCase();
        valB = b.user.fullName.toLowerCase();
      } else if (sortField === "event") {
        valA = a.event.title.toLowerCase();
        valB = b.event.title.toLowerCase();
      } else if (sortField === "branch") {
        valA = a.branch.code.toLowerCase();
        valB = b.branch.code.toLowerCase();
      } else if (sortField === "status") {
        valA = a.status.toLowerCase();
        valB = b.status.toLowerCase();
      } else if (sortField === "createdAt") {
        valA = new Date(a.createdAt).getTime();
        valB = new Date(b.createdAt).getTime();
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredCertificates, sortField, sortOrder]);

  // Pagination logic
  const totalPages = Math.max(1, Math.ceil(sortedCertificates.length / itemsPerPage));
  const activePage = currentPage > totalPages ? 1 : currentPage;

  const paginatedCertificates = useMemo(() => {
    const startIndex = (activePage - 1) * itemsPerPage;
    return sortedCertificates.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedCertificates, activePage, itemsPerPage]);

  const handleSort = (field: "certificateNumber" | "user" | "event" | "branch" | "status" | "createdAt") => {
    if (sortField === field) {
      if (sortOrder === "asc") {
        setSortOrder("desc");
      } else {
        setSortField(null);
        setSortOrder("asc");
      }
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
    setCurrentPage(1);
  };

  const renderSortIcon = (field: "certificateNumber" | "user" | "event" | "branch" | "status" | "createdAt") => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3 w-3 opacity-40 hover:opacity-100 transition-opacity" />;
    }
    if (sortOrder === "asc") {
      return <ArrowUp className="h-3 w-3 text-[#eab308]" />;
    }
    return <ArrowDown className="h-3 w-3 text-[#eab308]" />;
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setEventFilter("all");
    setBranchFilter("all");
    setSortField(null);
    setSortOrder("asc");
    setCurrentPage(1);
    toast.info("Filters cleared");
  };

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case "issued":
        return "bg-emerald-50 border-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-300";
      case "pending":
        return "bg-amber-50 border-amber-100 text-amber-600 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-300";
      case "revoked":
        return "bg-red-50 border-red-150 text-red-650 dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-300";
      default:
        return "bg-gray-50 border-gray-150 text-gray-500";
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Referral Certificates</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Monitor referral records, approve pending certificates, issue credentials, and track referred registrations.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing || certsLoading}
            className="flex items-center gap-2 font-semibold border-gray-200 hover:border-gray-300 text-gray-700 bg-white"
          >
            <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
            Sync Registry
          </Button>
          <Button
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 font-bold bg-[#eab308] hover:bg-[#ca9906] text-white shadow-xs rounded-xl"
          >
            <Plus className="h-4 w-4" />
            Issue Certificate
          </Button>
        </div>
      </div>

      {/* Metric Cards Group */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-in fade-in duration-500">
        {/* Total Certificates */}
        <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#eab308]" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Generated</span>
            <div className="h-8 w-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-[#eab308]">
              <FileCheck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-black text-gray-900 tracking-tight">
              {stats.total}
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-semibold">
              Registry entries recorded
            </p>
          </CardContent>
        </Card>

        {/* Issued Certificates */}
        <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
          <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Active (Issued)</span>
            <div className="h-8 w-8 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <FileCheck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-black text-gray-900 tracking-tight">
              {stats.issued}
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-semibold">
              Active verified certificates
            </p>
          </CardContent>
        </Card>

        {/* Pending Certificates */}
        <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
          <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Pending Approval</span>
            <div className="h-8 w-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-[#ca9906]">
              <FileCheck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-black text-gray-900 tracking-tight">
              {stats.pending}
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-semibold">
              Awaiting review cycles
            </p>
          </CardContent>
        </Card>

        {/* Revoked Certificates */}
        <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
          <div className="absolute top-0 left-0 right-0 h-1 bg-red-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Revoked</span>
            <div className="h-8 w-8 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-red-550">
              <FileCheck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-black text-gray-900 tracking-tight">
              {stats.revoked}
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-semibold">
              Invalidated credential entries
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Registry Filters & Table Grid */}
      <div className="space-y-6">
        <h2 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest px-1">Certificates Directory</h2>

        {/* Filters Card */}
        <Card className="border border-gray-150 shadow-xs bg-white">
          <CardHeader className="border-b border-gray-50 px-6 py-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[#eab308]" />
              <CardTitle className="text-sm font-bold text-gray-900">Registry Search & Filters</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              {/* Search text input */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Recipient Name / Email / Cert ID</label>
                <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-[#eab308] focus-within:ring-2 focus-within:ring-[#eab308]/5 transition-all">
                  <Search className="h-4 w-4 text-gray-400 mr-2 shrink-0" />
                  <input
                    type="text"
                    placeholder="Search name, email, cert ID..."
                    value={searchTerm}
                    onChange={(e) => handleFilterChange(setSearchTerm, e.target.value)}
                    className="bg-transparent border-none outline-none text-sm w-full text-gray-700 placeholder:text-gray-400 font-medium"
                  />
                </div>
              </div>

              {/* Event Select Dropdown */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Filter by Event</label>
                <Select value={eventFilter} onValueChange={(val) => handleFilterChange(setEventFilter, val)}>
                  <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308]">
                    <SelectValue placeholder="All Events" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Associated Events</SelectItem>
                    {eventsList.map((ev) => (
                      <SelectItem key={ev.id} value={ev.title}>
                        {ev.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Branch Select Dropdown */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Filter by Branch</label>
                <div className="flex gap-2">
                  <Select value={branchFilter} onValueChange={(val) => handleFilterChange(setBranchFilter, val)}>
                    <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308]">
                      <SelectValue placeholder="All Branches" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Regional Branches</SelectItem>
                      {branchesList.map((br) => (
                        <SelectItem key={br.id} value={br.name}>
                          {br.name} ({br.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {(searchTerm || eventFilter !== "all" || branchFilter !== "all" || sortField !== null) && (
                    <Button
                      variant="outline"
                      onClick={handleClearFilters}
                      className="h-10 px-3 rounded-xl border-red-200 hover:bg-red-50 text-red-655 transition-colors"
                      title="Reset filters"
                    >
                      <XCircle className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Ledger Table */}
        <Card className="border border-gray-150 shadow-sm bg-white overflow-hidden">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50/50 border-b border-gray-100 text-gray-400 text-[10px] font-bold uppercase tracking-wider select-none">
                    <th
                      onClick={() => handleSort("certificateNumber")}
                      className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                    >
                      <div className="flex items-center gap-1.5">
                        <span>Cert ID</span>
                        {renderSortIcon("certificateNumber")}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort("user")}
                      className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                    >
                      <div className="flex items-center gap-1.5">
                        <span>Recipient User</span>
                        {renderSortIcon("user")}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort("event")}
                      className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                    >
                      <div className="flex items-center gap-1.5">
                        <span>Event Context</span>
                        {renderSortIcon("event")}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort("branch")}
                      className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                    >
                      <div className="flex items-center gap-1.5">
                        <span>Branch</span>
                        {renderSortIcon("branch")}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort("status")}
                      className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                    >
                      <div className="flex items-center gap-1.5">
                        <span>Status</span>
                        {renderSortIcon("status")}
                      </div>
                    </th>
                    <th
                      onClick={() => handleSort("createdAt")}
                      className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                    >
                      <div className="flex items-center gap-1.5">
                        <span>Issued Date</span>
                        {renderSortIcon("createdAt")}
                      </div>
                    </th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-sm font-medium text-gray-700">
                  {certsLoading ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-gray-500 font-semibold">
                        <div className="flex items-center justify-center gap-2">
                          <RefreshCw className="h-4 w-4 animate-spin text-[#eab308]" />
                          Syncing certificates ledger...
                        </div>
                      </td>
                    </tr>
                  ) : paginatedCertificates.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-16 text-center text-gray-400">
                        <div className="flex flex-col items-center gap-2 max-w-sm mx-auto">
                          <FileCheck className="h-10 w-10 text-gray-300" />
                          <span className="font-bold text-gray-800 text-sm">No Certificates Found</span>
                          <span className="text-xs text-gray-500 leading-normal">
                            We couldn't find any referral certificates matching your search filters.
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedCertificates.map((cert) => (
                      <tr
                        key={cert.id}
                        onClick={() => setSelectedCertificateId(cert.id)}
                        className="hover:bg-amber-50/15 cursor-pointer transition-colors select-none"
                      >
                        {/* Certificate Number */}
                        <td className="px-6 py-4 max-w-xs font-mono font-bold text-xs text-gray-900">
                          {cert.certificateNumber}
                        </td>

                        {/* User Profile */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-8.5 w-8.5 rounded-xl bg-gray-100 border border-gray-150 flex items-center justify-center font-bold text-xs text-gray-650 shrink-0">
                              {cert.user.fullName.charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <span className="font-bold text-gray-900 block truncate leading-tight">
                                {cert.user.fullName}
                              </span>
                              <span className="text-[10px] text-gray-400 font-medium block truncate">
                                {cert.user.email}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Event Title */}
                        <td className="px-6 py-4 max-w-xs">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                            <div className="min-w-0">
                              <span className="text-xs font-bold text-gray-800 block truncate leading-tight">
                                {cert.event.title}
                              </span>
                              <span className="text-[10px] text-gray-450 font-bold uppercase tracking-wider block mt-0.5">
                                {cert.event.eventType}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Branch Code */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5">
                            <Building2 className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                            <div>
                              <span className="text-xs font-extrabold text-gray-900 block uppercase leading-none">
                                {cert.branch.code}
                              </span>
                              <span className="text-[10px] text-gray-450 font-semibold block mt-0.5 truncate max-w-[100px]">
                                {cert.branch.name}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Status Badge */}
                        <td className="px-6 py-4">
                          <span className={cn(
                            "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border tracking-wider",
                            getStatusBadgeStyle(cert.status)
                          )}>
                            {cert.status}
                          </span>
                        </td>

                        {/* Date Created */}
                        <td className="px-6 py-4 text-xs font-semibold text-gray-450">
                          {new Date(cert.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </td>

                        {/* View Actions */}
                        <td className="px-6 py-4 text-right">
                          <Button
                            variant="ghost"
                            size="xs"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCertificateId(cert.id);
                            }}
                            className="rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-900 border border-transparent hover:border-gray-200 transition-all text-xs font-bold gap-1"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {!certsLoading && filteredCertificates.length > 0 && (
              <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-gray-550">
                <div className="flex items-center gap-2">
                  <span>Showing</span>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => {
                      setItemsPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="bg-white border border-gray-200 rounded-lg px-2 py-1 outline-none cursor-pointer focus:border-[#eab308] text-gray-700 font-bold"
                  >
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                  </select>
                  <span>of {filteredCertificates.length} entries</span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="xs"
                    disabled={activePage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="h-7 w-7 p-0 rounded-lg bg-white shadow-xs border-gray-200 text-gray-500"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }).map((_, idx) => {
                      const pageNum = idx + 1;
                      const isCurrent = pageNum === activePage;
                      return (
                        <Button
                          key={pageNum}
                          variant={isCurrent ? "default" : "outline"}
                          size="xs"
                          onClick={() => setCurrentPage(pageNum)}
                          className={cn(
                            "h-7 w-7 rounded-lg font-bold text-xs shadow-xs border-gray-200",
                            isCurrent
                              ? "bg-[#eab308] hover:bg-[#ca9906] border-transparent text-white"
                              : "bg-white text-gray-700 hover:bg-gray-50"
                          )}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </div>

                  <Button
                    variant="outline"
                    size="xs"
                    disabled={activePage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="h-7 w-7 p-0 rounded-lg bg-white shadow-xs border-gray-200 text-gray-500"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Details Side panel Overlay */}
      <CertificateDetailPanel
        certificate={useMemo(
          () => certificatesList.find((c) => c.id === selectedCertificateId) || null,
          [certificatesList, selectedCertificateId]
        )}
        onClose={() => setSelectedCertificateId(null)}
        onStatusChange={handleStatusChange}
      />

      {/* Manual Issuance Creator Modal */}
      <IssueCertificateModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreateSubmit}
        users={usersList}
        events={eventsList}
        branches={branchesList}
      />
    </div>
  );
}
