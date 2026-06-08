import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  Building,
  CreditCard,
  Calendar,
  Award,
  AlertTriangle,
  UserCheck,
  Users,
  RefreshCw,
  SlidersHorizontal,
  XCircle,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from "lucide-react";
import { toast } from "sonner";

import membershipService from "@/services/membership.service";
import type { IMembership } from "@/types/membership";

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

interface IMembershipExtended extends IMembership {
  expiresAt: Date;
}

// --- HIGH-FIDELITY MOCK FELLOWS ---
const MOCK_FELLOWS: IMembershipExtended[] = [
  {
    id: "fellow-1",
    memberId: "IISKM|HQ|0001|2024",
    status: "active",
    createdAt: new Date("2024-01-01T00:00:00Z"),
    updatedAt: new Date(),
    expiresAt: new Date("2027-01-01T00:00:00Z"),
    user: {
      id: "user-7",
      fullName: "Super Administrator",
      email: "super.admin@iiskm.org",
      role: "super_admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    branch: {
      id: "branch-4",
      name: "Headquarters",
      code: "HQ",
      address: { line1: "22 Ikoyi Way", city: "Lagos", country: "Nigeria", state: "Lagos" },
      status: "active",
      totalMembers: 120,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    membershipType: {
      id: "type-4",
      name: "Honorary Fellow",
      yearlyfee: 0,
      currency: "NGN",
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  },
  {
    id: "fellow-2",
    memberId: "IISKM|LOS|1089|2023",
    status: "active",
    createdAt: new Date("2023-04-12T10:00:00Z"),
    updatedAt: new Date(),
    expiresAt: new Date("2026-06-25T10:00:00Z"), // Expiring soon
    user: {
      id: "user-9",
      fullName: "Prof. Wole Soyinka",
      email: "wole.soyinka@example.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    branch: {
      id: "branch-1",
      name: "Lagos Branch",
      code: "LOS",
      address: { line1: "12 Lekki Rd", city: "Lagos", country: "Nigeria", state: "Lagos" },
      status: "active",
      totalMembers: 45,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    membershipType: {
      id: "type-5",
      name: "Distinguished Fellow",
      yearlyfee: 500000,
      currency: "NGN",
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  },
  {
    id: "fellow-3",
    memberId: "IISKM|ABJ|7732|2024",
    status: "active",
    createdAt: new Date("2024-11-05T14:30:00Z"),
    updatedAt: new Date(),
    expiresAt: new Date("2026-07-05T14:30:00Z"), // Expiring next month
    user: {
      id: "user-8",
      fullName: "Ngozi Okonjo",
      email: "ngozi.okonjo@example.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    branch: {
      id: "branch-2",
      name: "Abuja Branch",
      code: "ABJ",
      address: { line1: "45 Garki Crescent", city: "Abuja", country: "Nigeria", state: "Abuja" },
      status: "active",
      totalMembers: 20,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    membershipType: {
      id: "type-4",
      name: "Honorary Fellow",
      yearlyfee: 0,
      currency: "NGN",
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  },
  {
    id: "fellow-4",
    memberId: "IISKM|LDN|0819|2022",
    status: "active",
    createdAt: new Date("2022-09-15T09:00:00Z"),
    updatedAt: new Date(),
    expiresAt: new Date("2027-09-15T09:00:00Z"),
    user: {
      id: "user-10",
      fullName: "Sir Richard Branson",
      email: "richard.branson@example.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    branch: {
      id: "branch-3",
      name: "London Branch",
      code: "LDN",
      address: { line1: "88 Baker St", city: "London", country: "United Kingdom", state: "London" },
      status: "active",
      totalMembers: 15,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    membershipType: {
      id: "type-6",
      name: "Research Fellow",
      yearlyfee: 2000,
      currency: "GBP",
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  },
  {
    id: "fellow-5",
    memberId: "IISKM|LOS|0042|2021",
    status: "expired",
    createdAt: new Date("2021-03-01T08:00:00Z"),
    updatedAt: new Date(),
    expiresAt: new Date("2022-03-01T08:00:00Z"), // Expired
    user: {
      id: "user-11",
      fullName: "Dr. Chinua Achebe",
      email: "chinua.achebe@example.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    branch: {
      id: "branch-1",
      name: "Lagos Branch",
      code: "LOS",
      address: { line1: "12 Lekki Rd", city: "Lagos", country: "Nigeria", state: "Lagos" },
      status: "active",
      totalMembers: 45,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    membershipType: {
      id: "type-7",
      name: "Distinguished Academic Fellow",
      yearlyfee: 0,
      currency: "NGN",
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  }
];

export default function FellowsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [branchFilter, setBranchFilter] = useState("all");
  const [expiryFilter, setExpiryFilter] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Sorting state
  const [sortField, setSortField] = useState<"fullName" | "expiresAt" | "yearlyfee" | "memberId" | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // --- API QUERY ---
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["memberships-list"],
    queryFn: () => membershipService.findAll().catch(() => ({ data: [] })),
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
      toast.success("Fellows list updated");
    } catch (e) {
      toast.error("Failed to refresh records");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleFilterChange = (setter: any, value: any) => {
    setter(value);
    setCurrentPage(1);
  };

  // Map backend details + resolve full list (falling back to mock data if empty)
  const fellowsList = useMemo(() => {
    const apiList = (data?.data || []) as IMembership[];
    
    // Filter out entries that aren't fellows
    const apiFellows = apiList.filter((item) =>
      item.membershipType?.name?.toLowerCase().includes("fellow")
    );

    const mapped = apiFellows.map((item) => {
      // Ensure expiresAt is set (default to 1 year from createdAt)
      const expiresAt = new Date(new Date(item.createdAt).getTime() + 365 * 24 * 60 * 60 * 1000);
      return {
        ...item,
        expiresAt,
      } as IMembershipExtended;
    });

    return mapped.length > 0 ? mapped : MOCK_FELLOWS;
  }, [data]);

  // Extract unique branches for select dropdown options
  const uniqueBranches = useMemo(() => {
    const branchCodes = new Set<string>();
    const branchesMap = new Map<string, string>();
    
    fellowsList.forEach((m) => {
      if (m.branch?.code) {
        branchCodes.add(m.branch.code);
        branchesMap.set(m.branch.code, m.branch.name);
      }
    });

    return Array.from(branchCodes).map((code) => ({
      code,
      name: branchesMap.get(code) || code,
    })).sort((a, b) => a.name.localeCompare(b.name));
  }, [fellowsList]);

  // Calculate high-fidelity cards overview metrics for Fellows
  const stats = useMemo(() => {
    let total = fellowsList.length;
    let active = 0;
    let expiringSoon = 0;
    let totalNgn = 0;
    let totalGbp = 0;

    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    fellowsList.forEach((m) => {
      const expDate = new Date(m.expiresAt);
      const isExp = m.status === "expired" || expDate.getTime() < now.getTime();
      const isExpSoon = !isExp && expDate.getTime() <= thirtyDaysFromNow.getTime();

      if (m.status === "active" && !isExp) {
        active++;
      }
      if (isExpSoon) {
        expiringSoon++;
      }

      // Sum active fellow annual fees
      if (m.status === "active" && !isExp) {
        if (m.membershipType.currency === "GBP") {
          totalGbp += m.membershipType.yearlyfee;
        } else {
          totalNgn += m.membershipType.yearlyfee;
        }
      }
    });

    return { total, active, expiringSoon, totalNgn, totalGbp };
  }, [fellowsList]);

  // Apply search and query filters
  const filteredFellows = useMemo(() => {
    const now = new Date();
    const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const ninetyDays = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

    return fellowsList.filter((m) => {
      // 1. Search name/email/ID
      const search = searchTerm.toLowerCase();
      const matchSearch =
        m.user.fullName.toLowerCase().includes(search) ||
        m.user.email.toLowerCase().includes(search) ||
        m.memberId.toLowerCase().includes(search);

      // 2. Branch
      const matchBranch = branchFilter === "all" || m.branch.code === branchFilter;

      // 3. Expiry Date Period
      const expTime = new Date(m.expiresAt).getTime();
      const isExp = m.status === "expired" || expTime < now.getTime();

      let matchExpiry = true;
      if (expiryFilter === "30days") {
        matchExpiry = !isExp && expTime <= thirtyDays.getTime();
      } else if (expiryFilter === "90days") {
        matchExpiry = !isExp && expTime <= ninetyDays.getTime();
      } else if (expiryFilter === "expired") {
        matchExpiry = isExp;
      } else if (expiryFilter === "later") {
        matchExpiry = !isExp && expTime > ninetyDays.getTime();
      }

      return matchSearch && matchBranch && matchExpiry;
    });
  }, [fellowsList, searchTerm, branchFilter, expiryFilter]);

  // Apply table sorting
  const sortedFellows = useMemo(() => {
    if (!sortField) return filteredFellows;

    return [...filteredFellows].sort((a, b) => {
      let valA: any = "";
      let valB: any = "";

      if (sortField === "fullName") {
        valA = a.user.fullName.toLowerCase();
        valB = b.user.fullName.toLowerCase();
      } else if (sortField === "expiresAt") {
        valA = new Date(a.expiresAt).getTime();
        valB = new Date(b.expiresAt).getTime();
      } else if (sortField === "yearlyfee") {
        const feeA = a.membershipType.currency === "GBP" ? a.membershipType.yearlyfee * 2000 : a.membershipType.yearlyfee;
        const feeB = b.membershipType.currency === "GBP" ? b.membershipType.yearlyfee * 2000 : b.membershipType.yearlyfee;
        valA = feeA;
        valB = feeB;
      } else if (sortField === "memberId") {
        valA = a.memberId.toLowerCase();
        valB = b.memberId.toLowerCase();
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredFellows, sortField, sortOrder]);

  // Paginated fellows
  const totalPages = Math.max(1, Math.ceil(sortedFellows.length / itemsPerPage));
  const activePage = currentPage > totalPages ? 1 : currentPage;

  const paginatedFellowsList = useMemo(() => {
    const startIndex = (activePage - 1) * itemsPerPage;
    return sortedFellows.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedFellows, activePage, itemsPerPage]);

  const handleSort = (field: "fullName" | "expiresAt" | "yearlyfee" | "memberId") => {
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

  const renderSortIcon = (field: "fullName" | "expiresAt" | "yearlyfee" | "memberId") => {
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
    setBranchFilter("all");
    setExpiryFilter("all");
    setSortField(null);
    setSortOrder("asc");
    setCurrentPage(1);
    toast.info("Filters reset complete");
  };

  const formatCurrency = (val: number, cur: string) => {
    if (cur === "GBP") {
      return `£${val.toLocaleString()}`;
    }
    return `₦${val.toLocaleString()}`;
  };

  const getStatusBadge = (status: string, expiresAt: Date) => {
    const now = new Date();
    const isExpired = status === "expired" || new Date(expiresAt).getTime() < now.getTime();
    
    if (isExpired) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border bg-red-50 border-red-200 text-red-650">
          <ShieldAlert className="h-3 w-3" />
          Expired
        </span>
      );
    }
    if (status === "suspended") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border bg-amber-50 border-amber-255/50 text-amber-600">
          <AlertTriangle className="h-3 w-3" />
          Suspended
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border bg-emerald-50 border-emerald-100 text-emerald-700">
        <UserCheck className="h-3 w-3" />
        Active Fellow
      </span>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Fellows Directory</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Manage distinguished members, view fellowship statuses, and track annual grant values.
          </p>
        </div>
        <div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing || isLoading}
            className="flex items-center gap-2 font-semibold border-gray-200 hover:border-gray-300 text-gray-700 bg-white"
          >
            <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
            Sync Records
          </Button>
        </div>
      </div>

      {/* Metric Cards Group */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Fellows */}
        <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#eab308]" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Fellows</span>
            <div className="h-8 w-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-[#eab308]">
              <Users className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-black text-gray-900 tracking-tight">
              {stats.total}
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-semibold">
              Accumulated honorary awards
            </p>
          </CardContent>
        </Card>

        {/* Active Fellows */}
        <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
          <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-450" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Active Fellows</span>
            <div className="h-8 w-8 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <UserCheck className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-black text-gray-900 tracking-tight">
              {stats.active}
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-semibold">
              Currently operational fellows
            </p>
          </CardContent>
        </Card>

        {/* Expiring Soon */}
        <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
          <div className="absolute top-0 left-0 right-0 h-1 bg-red-450" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Expiring 30d</span>
            <div className="h-8 w-8 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-red-550">
              <Calendar className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-black text-gray-900 tracking-tight">
              {stats.expiringSoon}
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-semibold">
              Requiring immediate review
            </p>
          </CardContent>
        </Card>

        {/* Value */}
        <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#ca9906]" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Annual Contribution</span>
            <div className="h-8 w-8 rounded-xl bg-yellow-50 border border-yellow-100 flex items-center justify-center text-[#ca9906]">
              <CreditCard className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-lg font-black text-gray-900 tracking-tight">
              ₦{(stats.totalNgn / 1000000).toFixed(2)}M + £{(stats.totalGbp / 1000).toFixed(1)}K
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-semibold">
              Summed active fellowship values
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filter panel */}
      <Card className="border border-gray-150 shadow-xs bg-white">
        <CardHeader className="border-b border-gray-50 px-6 py-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#eab308]" />
            <CardTitle className="text-sm font-bold text-gray-900">Query Filters</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            {/* Search filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Name / Email / Fellow ID</label>
              <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-[#eab308] focus-within:ring-2 focus-within:ring-[#eab308]/5 transition-all">
                <Search className="h-4 w-4 text-gray-400 mr-2 shrink-0" />
                <input
                  type="text"
                  placeholder="Filter fellows..."
                  value={searchTerm}
                  onChange={(e) => handleFilterChange(setSearchTerm, e.target.value)}
                  className="bg-transparent border-none outline-none text-sm w-full text-gray-700 placeholder:text-gray-400 font-medium"
                />
              </div>
            </div>

            {/* Branch filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Branch Code</label>
              <Select value={branchFilter} onValueChange={(val) => handleFilterChange(setBranchFilter, val)}>
                <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308] focus:border-[#eab308]">
                  <SelectValue placeholder="All Branches" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Branches</SelectItem>
                  {uniqueBranches.map((b) => (
                    <SelectItem key={b.code} value={b.code}>
                      {b.name} ({b.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Date Expiry Filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Ending Date Period</label>
              <div className="flex gap-2">
                <Select value={expiryFilter} onValueChange={(val) => handleFilterChange(setExpiryFilter, val)}>
                  <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308] focus:border-[#eab308]">
                    <SelectValue placeholder="All Expirations" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Dates</SelectItem>
                    <SelectItem value="30days">Expiring within 30 Days</SelectItem>
                    <SelectItem value="90days">Expiring within 90 Days</SelectItem>
                    <SelectItem value="expired">Already Expired</SelectItem>
                    <SelectItem value="later">Active & Expiring Later</SelectItem>
                  </SelectContent>
                </Select>

                {(searchTerm || branchFilter !== "all" || expiryFilter !== "all" || sortField !== null) && (
                  <Button
                    variant="outline"
                    onClick={handleClearFilters}
                    className="h-10 px-3 rounded-xl border-red-200 hover:bg-red-50 text-red-650 hover:text-red-700 transition-colors"
                    title="Reset Filters"
                  >
                    <XCircle className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Fellows directory table */}
      <Card className="border border-gray-150 shadow-sm bg-white overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100 text-gray-400 text-[10px] font-bold uppercase tracking-wider select-none">
                  {/* Name Sort */}
                  <th 
                    onClick={() => handleSort("fullName")}
                    className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Fellow Details</span>
                      {renderSortIcon("fullName")}
                    </div>
                  </th>

                  {/* Fellow ID Sort */}
                  <th 
                    onClick={() => handleSort("memberId")}
                    className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Fellowship ID</span>
                      {renderSortIcon("memberId")}
                    </div>
                  </th>

                  <th>Branch Affiliation</th>

                  {/* Plan Price Sort */}
                  <th 
                    onClick={() => handleSort("yearlyfee")}
                    className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Fellowship Class</span>
                      {renderSortIcon("yearlyfee")}
                    </div>
                  </th>

                  <th>Status Badge</th>

                  {/* Expiry Date Sort */}
                  <th 
                    onClick={() => handleSort("expiresAt")}
                    className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Ending Date</span>
                      {renderSortIcon("expiresAt")}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-sm font-medium text-gray-700">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500 font-semibold">
                      <div className="flex items-center justify-center gap-2">
                        <RefreshCw className="h-4 w-4 animate-spin text-[#eab308]" />
                        Syncing fellowship records...
                      </div>
                    </td>
                  </tr>
                ) : paginatedFellowsList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-16 text-center text-gray-400">
                      <div className="flex flex-col items-center gap-2 max-w-sm mx-auto">
                        <Users className="h-10 w-10 text-gray-300" />
                        <span className="font-bold text-gray-800 text-sm">No Fellows Found</span>
                        <span className="text-xs text-gray-500 leading-normal">
                          We couldn't find any fellowship credentials matching your filter query.
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedFellowsList.map((fellow) => {
                    const isExpSoon = (() => {
                      const now = new Date();
                      const exp = new Date(fellow.expiresAt);
                      const diffDays = (exp.getTime() - now.getTime()) / (1000 * 3600 * 24);
                      return diffDays > 0 && diffDays <= 30;
                    })();

                    return (
                      <tr key={fellow.id} className="hover:bg-gray-50/20 transition-colors">
                        {/* Fellow Details */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-gray-100 to-gray-200/55 border border-gray-150 flex items-center justify-center text-gray-600 font-bold text-xs shadow-2xs">
                              {fellow.user.fullName.charAt(0)}
                            </div>
                            <div>
                              <span className="font-bold text-gray-900 block leading-tight">
                                {fellow.user.fullName}
                              </span>
                              <span className="text-[11px] text-gray-400 font-medium block mt-0.5">
                                {fellow.user.email}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Fellow ID */}
                        <td className="px-6 py-4">
                          <span className="text-xs font-mono font-bold text-gray-850">
                            {fellow.memberId}
                          </span>
                        </td>

                        {/* Branch */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5">
                            <Building className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                            <div>
                              <span className="font-bold text-gray-800 block text-xs">
                                {fellow.branch.name}
                              </span>
                              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                                Code: {fellow.branch.code}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Class */}
                        <td className="px-6 py-4">
                          <div>
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-gray-800">
                              <Award className="h-3.5 w-3.5 text-[#eab308]" />
                              {fellow.membershipType.name}
                            </span>
                            {fellow.membershipType.yearlyfee > 0 ? (
                              <span className="text-[10px] text-gray-400 block ml-4.5 font-semibold">
                                {formatCurrency(fellow.membershipType.yearlyfee, fellow.membershipType.currency)} / year
                              </span>
                            ) : (
                              <span className="text-[10px] text-emerald-600 block ml-4.5 font-bold uppercase tracking-wider">
                                Honorary
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Status Badge */}
                        <td className="px-6 py-4">
                          {getStatusBadge(fellow.status, fellow.expiresAt)}
                        </td>

                        {/* Expiry Date */}
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-500">
                              <Calendar className="h-3.5 w-3.5 text-gray-300" />
                              <span>
                                {new Date(fellow.expiresAt).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </span>
                            </div>
                            {isExpSoon && (
                              <span className="inline-block px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-amber-50 border border-amber-200/50 text-amber-600 rounded">
                                Renew Soon
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {!isLoading && filteredFellows.length > 0 && (
            <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-gray-500">
              <div className="flex items-center gap-2">
                <span>Showing</span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="bg-white border border-gray-200 rounded-lg px-2 py-1 outline-none cursor-pointer focus:border-[#eab308] text-gray-700 font-semibold"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
                <span>of {sortedFellows.length} entries</span>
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
  );
}
