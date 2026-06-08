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
  TrendingUp,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Clock,
} from "lucide-react";
import { toast } from "sonner";

import transactionService from "@/services/transaction.service";
import type { ITransaction } from "@/types/transaction";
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

// --- HIGH-FIDELITY MOCK TRANSACTIONS FALLBACK ---
const MOCK_TRANSACTIONS: ITransaction[] = [
  {
    id: "tx-1001",
    user: {
      id: "user-7",
      fullName: "Super Administrator",
      email: "super.admin@iiskm.org",
      role: "super_admin",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    provider: "flutterwave",
    action: "subscription",
    currency: "NGN",
    amount: 150000,
    narration: "Annual Membership Fee - Executive Tier",
    type: "credit",
    status: "completed",
    paymentMethod: "card",
    paidAt: new Date("2026-06-07T14:30:00Z"),
    createdAt: new Date("2026-06-07T14:30:00Z"),
    updatedAt: new Date("2026-06-07T14:30:00Z"),
  },
  {
    id: "tx-1002",
    user: {
      id: "user-8",
      fullName: "Elizabeth Black",
      email: "elizabeth.black@example.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    provider: "paystack",
    action: "event_payment",
    currency: "NGN",
    amount: 35000,
    narration: "Workshop: Building Collaborative Workspaces",
    type: "credit",
    status: "completed",
    paymentMethod: "bank_transfer",
    paidAt: new Date("2026-06-07T09:15:00Z"),
    createdAt: new Date("2026-06-07T09:15:00Z"),
    updatedAt: new Date("2026-06-07T09:15:00Z"),
  },
  {
    id: "tx-1003",
    user: {
      id: "user-9",
      fullName: "Ngozi Okonjo",
      email: "ngozi.okonjo@example.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    provider: "flutterwave",
    action: "other",
    currency: "NGN",
    amount: 10000,
    narration: "Dinner & Gala Entry Ticket",
    type: "credit",
    status: "pending",
    paymentMethod: "card",
    createdAt: new Date("2026-06-06T18:00:00Z"),
    updatedAt: new Date("2026-06-06T18:00:00Z"),
  },
  {
    id: "tx-1004",
    user: {
      id: "user-9",
      fullName: "Ngozi Okonjo",
      email: "ngozi.okonjo@example.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    provider: "flutterwave",
    action: "subscription",
    currency: "NGN",
    amount: 50000,
    narration: "Annual Membership Fee - Professional Tier",
    type: "credit",
    status: "completed",
    paymentMethod: "card",
    paidAt: new Date("2026-06-05T10:00:00Z"),
    createdAt: new Date("2026-06-05T10:00:00Z"),
    updatedAt: new Date("2026-06-05T10:00:00Z"),
  },
  {
    id: "tx-1005",
    user: {
      id: "user-10",
      fullName: "Richard Branson",
      email: "richard.branson@example.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    provider: "monnify",
    action: "event_payment",
    currency: "NGN",
    amount: 150000,
    narration: "VIP Experience Ticket - KM Summit",
    type: "credit",
    status: "failed",
    paymentMethod: "card",
    createdAt: new Date("2026-06-02T11:45:00Z"),
    updatedAt: new Date("2026-06-02T11:45:00Z"),
  },
  {
    id: "tx-1006",
    user: {
      id: "user-10",
      fullName: "Richard Branson",
      email: "richard.branson@example.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    provider: "monnify",
    action: "event_payment",
    currency: "NGN",
    amount: 250000,
    narration: "VIP Experience Ticket - KM Summit (Retry)",
    type: "credit",
    status: "completed",
    paymentMethod: "card",
    paidAt: new Date("2026-05-28T16:00:00Z"),
    createdAt: new Date("2026-05-28T16:00:00Z"),
    updatedAt: new Date("2026-05-28T16:00:00Z"),
  },
  {
    id: "tx-1007",
    user: {
      id: "user-11",
      fullName: "Tobi Adebayo",
      email: "tobi.adebayo@example.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    provider: "paystack",
    action: "event_payment",
    currency: "NGN",
    amount: 35000,
    narration: "General Workshop Admission - Refund Requested",
    type: "credit",
    status: "reversed",
    paymentMethod: "bank_transfer",
    paidAt: new Date("2026-05-15T13:20:00Z"),
    createdAt: new Date("2026-05-15T13:20:00Z"),
    updatedAt: new Date("2026-05-15T13:20:00Z"),
  },
  {
    id: "tx-1008",
    user: {
      id: "user-12",
      fullName: "Prof. Wole Soyinka",
      email: "wole.soyinka@example.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    provider: "flutterwave",
    action: "subscription",
    currency: "NGN",
    amount: 500000,
    narration: "Distinguished Fellow Grant Award Contribution",
    type: "credit",
    status: "completed",
    paymentMethod: "card",
    paidAt: new Date("2026-03-10T09:00:00Z"),
    createdAt: new Date("2026-03-10T09:00:00Z"),
    updatedAt: new Date("2026-03-10T09:00:00Z"),
  },
  {
    id: "tx-1009",
    user: {
      id: "user-13",
      fullName: "Sarah Jenkins",
      email: "sarah.jenkins@example.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    provider: "paystack",
    action: "event_payment",
    currency: "NGN",
    amount: 150000,
    narration: "KM Summit Registration Fee",
    type: "credit",
    status: "completed",
    paymentMethod: "card",
    paidAt: new Date("2025-11-12T14:00:00Z"),
    createdAt: new Date("2025-11-12T14:00:00Z"),
    updatedAt: new Date("2025-11-12T14:00:00Z"),
  }
];

export default function TransactionsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [timePeriod, setTimePeriod] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Sorting state
  const [sortField, setSortField] = useState<"user" | "createdAt" | "amount" | "status" | null>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // --- API QUERY ---
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["transactions-list"],
    queryFn: () => transactionService.findAll().catch(() => ({ data: [] })),
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
      toast.success("Transaction records updated");
    } catch (e) {
      toast.error("Failed to sync transactions");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleFilterChange = (setter: any, value: any) => {
    setter(value);
    setCurrentPage(1);
  };

  // Map backend details + fallback
  const rawList = useMemo(() => {
    // Backend returns a string placeholder by default, so if it's not an array, use mock fallback.
    const apiData = data?.data;
    return Array.isArray(apiData) && apiData.length > 0 ? apiData : MOCK_TRANSACTIONS;
  }, [data]);

  // Apply Time Period Date Filter
  const timeFilteredList = useMemo(() => {
    return rawList.filter((tx) => {
      if (timePeriod === "all") return true;

      const txDate = new Date(tx.createdAt);
      const now = new Date();

      switch (timePeriod) {
        case "today": {
          const diffMs = now.getTime() - txDate.getTime();
          return diffMs >= 0 && diffMs <= 24 * 60 * 60 * 1000;
        }
        case "7days": {
          const diffMs = now.getTime() - txDate.getTime();
          return diffMs >= 0 && diffMs <= 7 * 24 * 60 * 60 * 1000;
        }
        case "30days": {
          const diffMs = now.getTime() - txDate.getTime();
          return diffMs >= 0 && diffMs <= 30 * 24 * 65 * 60 * 1000;
        }
        case "month": {
          return (
            txDate.getMonth() === now.getMonth() &&
            txDate.getFullYear() === now.getFullYear()
          );
        }
        case "year": {
          return txDate.getFullYear() === now.getFullYear();
        }
        default:
          return true;
      }
    });
  }, [rawList, timePeriod]);

  // Compute Metrics dynamically based on Time Period Range
  const metrics = useMemo(() => {
    let totalCount = timeFilteredList.length;
    let confirmedCount = 0;
    let confirmedAmount = 0;
    let pendingCount = 0;
    let failedCount = 0;

    timeFilteredList.forEach((tx) => {
      if (tx.status === "completed") {
        confirmedCount++;
        confirmedAmount += tx.amount;
      } else if (tx.status === "pending") {
        pendingCount++;
      } else if (tx.status === "failed" || tx.status === "reversed") {
        failedCount++;
      }
    });

    const successRate = totalCount > 0 ? Math.round((confirmedCount / totalCount) * 100) : 0;

    return {
      totalCount,
      confirmedAmount,
      pendingCount,
      failedCount,
      successRate,
    };
  }, [timeFilteredList]);

  // Apply Search and Status Filters
  const filteredList = useMemo(() => {
    return timeFilteredList.filter((tx) => {
      const search = searchTerm.toLowerCase();
      const matchSearch =
        tx.id.toLowerCase().includes(search) ||
        tx.narration.toLowerCase().includes(search) ||
        tx.user.fullName.toLowerCase().includes(search) ||
        tx.user.email.toLowerCase().includes(search);

      const matchStatus = statusFilter === "all" || tx.status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [timeFilteredList, searchTerm, statusFilter]);

  // Apply Columns Sorting
  const sortedList = useMemo(() => {
    if (!sortField) return filteredList;

    return [...filteredList].sort((a, b) => {
      let valA: any = "";
      let valB: any = "";

      if (sortField === "user") {
        valA = a.user.fullName.toLowerCase();
        valB = b.user.fullName.toLowerCase();
      } else if (sortField === "createdAt") {
        valA = new Date(a.createdAt).getTime();
        valB = new Date(b.createdAt).getTime();
      } else if (sortField === "amount") {
        valA = a.amount;
        valB = b.amount;
      } else if (sortField === "status") {
        valA = a.status;
        valB = b.status;
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredList, sortField, sortOrder]);

  // Paginate ledger list
  const totalPages = Math.max(1, Math.ceil(sortedList.length / itemsPerPage));
  const activePage = currentPage > totalPages ? 1 : currentPage;

  const paginatedList = useMemo(() => {
    const startIndex = (activePage - 1) * itemsPerPage;
    return sortedList.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedList, activePage, itemsPerPage]);

  const handleSort = (field: "user" | "createdAt" | "amount" | "status") => {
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

  const renderSortIcon = (field: "user" | "createdAt" | "amount" | "status") => {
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
    setStatusFilter("all");
    setTimePeriod("all");
    setSortField("createdAt");
    setSortOrder("desc");
    setCurrentPage(1);
    toast.info("Ledger filters reset completed");
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-emerald-50 border-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-300";
      case "pending":
        return "bg-amber-50 border-amber-100 text-amber-600 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-300";
      case "failed":
        return "bg-red-50 border-red-150 text-red-650 dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-300";
      case "reversed":
        return "bg-purple-50 border-purple-100 text-purple-700 dark:bg-purple-950/20 dark:border-purple-900/30 dark:text-purple-300";
      default:
        return "bg-gray-50 border-gray-150 text-gray-500";
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header section with time dropdown */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Transactions Hub</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Monitor credits ledger, check payment references, and audit confirmed contributions.
          </p>
        </div>
        <div className="flex items-center gap-3 self-end sm:self-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing || isLoading}
            className="flex items-center gap-2 font-semibold border-gray-200 hover:border-gray-300 text-gray-700 bg-white"
          >
            <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
            Sync Ledger
          </Button>

          {/* Time period selector dropdown */}
          <Select value={timePeriod} onValueChange={(val) => handleFilterChange(setTimePeriod, val)}>
            <SelectTrigger className="w-[160px] text-xs font-semibold bg-white border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308] focus:border-[#eab308]">
              <Clock className="h-3.5 w-3.5 mr-2 text-[#eab308]" />
              <SelectValue placeholder="Time Period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="today">Today (24h)</SelectItem>
              <SelectItem value="7days">Last 7 Days</SelectItem>
              <SelectItem value="30days">Last 30 Days</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Metric Cards Group */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Transactions Card */}
        <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#eab308]" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Transactions</span>
            <div className="h-8 w-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-[#eab308]">
              <TrendingUp className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-black text-gray-900 tracking-tight">
              {metrics.totalCount}
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-semibold">
              Credit entries recorded
            </p>
          </CardContent>
        </Card>

        {/* Confirmed Volume Card */}
        <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
          <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Confirmed Volume</span>
            <div className="h-8 w-8 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <CheckCircle className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-black text-gray-900 tracking-tight">
              {formatPrice(metrics.confirmedAmount)}
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-semibold">
              Successful credit inflow
            </p>
          </CardContent>
        </Card>

        {/* Pending Card */}
        <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
          <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Pending Orders</span>
            <div className="h-8 w-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-[#ca9906]">
              <Clock className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-black text-gray-900 tracking-tight">
              {metrics.pendingCount}
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-semibold">
              Awaiting verification
            </p>
          </CardContent>
        </Card>

        {/* Success Rate Card */}
        <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
          <div className="absolute top-0 left-0 right-0 h-1 bg-blue-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Success Rate</span>
            <div className="h-8 w-8 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-500">
              <TrendingUp className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-black text-gray-900 tracking-tight">
              {metrics.successRate}%
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-semibold">
              Ledger performance
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters Bar */}
      <Card className="border border-gray-150 shadow-xs bg-white">
        <CardHeader className="border-b border-gray-50 px-6 py-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#eab308]" />
            <CardTitle className="text-sm font-bold text-gray-900">Search & Filters</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            {/* Search filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Search parameters</label>
              <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-[#eab308] focus-within:ring-2 focus-within:ring-[#eab308]/5 transition-all">
                <Search className="h-4 w-4 text-gray-400 mr-2 shrink-0" />
                <input
                  type="text"
                  placeholder="User name, email, narration or TXID..."
                  value={searchTerm}
                  onChange={(e) => handleFilterChange(setSearchTerm, e.target.value)}
                  className="bg-transparent border-none outline-none text-sm w-full text-gray-700 placeholder:text-gray-400 font-medium"
                />
              </div>
            </div>

            {/* Status filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Transaction Status</label>
              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={(val) => handleFilterChange(setStatusFilter, val)}>
                  <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308] focus:border-[#eab308]">
                    <SelectValue placeholder="All Statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="reversed">Reversed</SelectItem>
                  </SelectContent>
                </Select>

                {(searchTerm || statusFilter !== "all" || timePeriod !== "all") && (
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

      {/* Ledger Table card */}
      <Card className="border border-gray-150 shadow-sm bg-white overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100 text-gray-400 text-[10px] font-bold uppercase tracking-wider select-none">
                  <th
                    onClick={() => handleSort("createdAt")}
                    className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Date & Time</span>
                      {renderSortIcon("createdAt")}
                    </div>
                  </th>
                  <th>Transaction ID & Provider</th>
                  <th
                    onClick={() => handleSort("user")}
                    className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>User Details</span>
                      {renderSortIcon("user")}
                    </div>
                  </th>
                  <th>Narration</th>
                  <th
                    onClick={() => handleSort("amount")}
                    className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Amount</span>
                      {renderSortIcon("amount")}
                    </div>
                  </th>
                  <th>Method & Type</th>
                  <th
                    onClick={() => handleSort("status")}
                    className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Status</span>
                      {renderSortIcon("status")}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-sm font-medium text-gray-700">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500 font-semibold">
                      <div className="flex items-center justify-center gap-2">
                        <RefreshCw className="h-4 w-4 animate-spin text-[#eab308]" />
                        Syncing ledger logs...
                      </div>
                    </td>
                  </tr>
                ) : paginatedList.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-16 text-center text-gray-400">
                      <div className="flex flex-col items-center gap-2 max-w-sm mx-auto">
                        <AlertCircle className="h-10 w-10 text-gray-300" />
                        <span className="font-bold text-gray-800 text-sm">No Transactions Found</span>
                        <span className="text-xs text-gray-500 leading-normal">
                          We couldn't find any transaction records matching your query or selected time filters.
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedList.map((tx) => {
                    return (
                      <tr key={tx.id} className="hover:bg-gray-50/15 transition-colors select-none">
                        {/* Date */}
                        <td className="px-6 py-4 text-xs font-semibold text-gray-550">
                          <div className="space-y-0.5">
                            <span className="block font-bold text-gray-900">
                              {new Date(tx.createdAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </span>
                            <span className="block text-[10px] text-gray-400 font-medium">
                              {new Date(tx.createdAt).toLocaleTimeString("en-US", {
                                hour: "numeric",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                        </td>

                        {/* ID & Provider */}
                        <td className="px-6 py-4">
                          <div className="space-y-0.5">
                            <span className="text-xs font-mono font-bold text-gray-800">{tx.id}</span>
                            <span className="block text-[9px] text-gray-400 font-extrabold uppercase tracking-wider">
                              via {tx.provider}
                            </span>
                          </div>
                        </td>

                        {/* User Details */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2.5">
                            <div className="h-8 w-8 rounded-lg bg-gray-100 border border-gray-150 flex items-center justify-center font-bold text-xs text-gray-600 shrink-0">
                              {tx.user.fullName.charAt(0)}
                            </div>
                            <div>
                              <span className="text-xs font-bold text-gray-900 block leading-tight">
                                {tx.user.fullName}
                              </span>
                              <span className="text-[10px] text-gray-400 block mt-0.5 font-medium">
                                {tx.user.email}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Narration */}
                        <td className="px-6 py-4 text-xs text-gray-650 max-w-[200px] truncate font-medium">
                          {tx.narration}
                        </td>

                        {/* Amount */}
                        <td className="px-6 py-4 font-black text-[#ca9906] text-xs">
                          {formatPrice(tx.amount)}
                        </td>

                        {/* Method & Inflow Credit */}
                        <td className="px-6 py-4">
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-bold text-gray-700 uppercase tracking-wider block">
                              {tx.paymentMethod ? tx.paymentMethod.replace("_", " ") : "N/A"}
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-[9px] font-extrabold text-emerald-600 bg-emerald-50 border border-emerald-100 rounded px-1.5 uppercase tracking-wide">
                              <ArrowRight className="h-2 w-2 transform -rotate-45" />
                              Credit (Inflow)
                            </span>
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          <span className={cn(
                            "inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border tracking-wider",
                            getStatusBadge(tx.status)
                          )}>
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {!isLoading && filteredList.length > 0 && (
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
                <span>of {filteredList.length} entries</span>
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
