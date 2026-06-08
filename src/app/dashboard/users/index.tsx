import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  MapPin,
  UserCheck,
  User as UserIcon,
  RefreshCw,
  SlidersHorizontal,
  XCircle,
  Shield,
  Phone,
  Mail,
  Calendar,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";

import userService from "@/services/user.service";
import type { IUser } from "@/types/user";
import UserDetailPanel from "./components/UserDetailPanel";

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

// Extends IUser with properties matching our list layout (profile address details)
interface IUserExtended extends IUser {
  memberId?: string;
  profile?: {
    phoneNumber?: string;
    address?: {
      line1?: string;
      city?: string;
      state?: string;
      country?: string;
    };
  };
}

// --- MOCK FALLBACK DATA ---
const MOCK_USERS: IUserExtended[] = [
  {
    id: "user-1",
    fullName: "Chidi Eze",
    email: "chidi.eze@example.com",
    role: "user",
    memberId: "IISKM|LOS|3819|2026",
    createdAt: new Date("2026-02-15T10:00:00Z"),
    updatedAt: new Date(),
    profile: {
      phoneNumber: "+234 803 111 2222",
      address: { city: "Lekki", state: "Lagos", country: "Nigeria" },
    },
  },
  {
    id: "user-2",
    fullName: "Amina Bello",
    email: "amina.bello@example.com",
    role: "user",
    memberId: "IISKM|ABJ|9201|2026",
    createdAt: new Date("2026-03-01T14:30:00Z"),
    updatedAt: new Date(),
    profile: {
      phoneNumber: "+234 812 333 4444",
      address: { city: "Garki", state: "Abuja", country: "Nigeria" },
    },
  },
  {
    id: "user-3",
    fullName: "John Doe",
    email: "john.doe@example.com",
    role: "user",
    createdAt: new Date("2026-04-10T09:15:00Z"),
    updatedAt: new Date(),
    profile: {
      phoneNumber: "+1 (555) 019-2834",
      address: { city: "Manhattan", state: "New York", country: "United States" },
    },
  },
  {
    id: "user-4",
    fullName: "Sarah Connor",
    email: "sarah.connor@example.com",
    role: "admin",
    memberId: "IISKM|LDN|4421|2025",
    createdAt: new Date("2025-11-20T11:00:00Z"),
    updatedAt: new Date(),
    profile: {
      phoneNumber: "+44 20 7946 0958",
      address: { city: "Westminster", state: "London", country: "United Kingdom" },
    },
  },
  {
    id: "user-5",
    fullName: "David Adeleke",
    email: "david.adeleke@example.com",
    role: "user",
    createdAt: new Date("2026-05-18T16:45:00Z"),
    updatedAt: new Date(),
    profile: {
      phoneNumber: "+234 705 555 6666",
      address: { city: "Port Harcourt", state: "Rivers", country: "Nigeria" },
    },
  },
  {
    id: "user-6",
    fullName: "Jane Smith",
    email: "jane.smith@example.com",
    role: "user",
    createdAt: new Date("2026-05-24T08:20:00Z"),
    updatedAt: new Date(),
    profile: {
      phoneNumber: "+1 (613) 555-0177",
      address: { city: "Ottawa", state: "Ontario", country: "Canada" },
    },
  },
  {
    id: "user-7",
    fullName: "Super Administrator",
    email: "super.admin@iiskm.org",
    role: "super_admin",
    memberId: "IISKM|HQ|0001|2024",
    createdAt: new Date("2024-01-01T00:00:00Z"),
    updatedAt: new Date(),
    profile: {
      phoneNumber: "+234 809 999 9999",
      address: { city: "Ikoyi", state: "Lagos", country: "Nigeria" },
    },
  },
];

export default function UsersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [stateFilter, setStateFilter] = useState("all");
  const [countryFilter, setCountryFilter] = useState("all");
  const [membershipFilter, setMembershipFilter] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // Sorting state
  const [sortField, setSortField] = useState<"fullName" | "createdAt" | "role" | "isMember" | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // --- API QUERY ---
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["users-directory"],
    queryFn: () => userService.findAll().catch(() => ({ data: [] })),
  });

  // Handle manual refetch
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
      toast.success("Users directory updated");
    } catch (e) {
      toast.error("Failed to refresh users list");
    } finally {
      setIsRefreshing(false);
    }
  };

  // Reset pagination when filters change
  const handleFilterChange = (setter: any, value: any) => {
    setter(value);
    setCurrentPage(1);
  };

  // Resolve users list (merging mock data if backend has zero records)
  const usersList = useMemo(() => {
    const apiUsers = (data?.data || []) as IUserExtended[];
    return apiUsers.length > 0 ? apiUsers : MOCK_USERS;
  }, [data]);

  // Extract unique states for filter select dropdown
  const uniqueStates = useMemo(() => {
    const states = new Set<string>();
    usersList.forEach((user) => {
      const state = user.profile?.address?.state;
      if (state) states.add(state);
    });
    return Array.from(states).sort();
  }, [usersList]);

  // Extract unique countries for filter select dropdown
  const uniqueCountries = useMemo(() => {
    const countries = new Set<string>();
    usersList.forEach((user) => {
      const country = user.profile?.address?.country;
      if (country) countries.add(country);
    });
    return Array.from(countries).sort();
  }, [usersList]);

  // Apply filters
  const filteredUsers = useMemo(() => {
    return usersList.filter((user) => {
      // 1. Search Query
      const matchSearch =
        user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.memberId && user.memberId.toLowerCase().includes(searchTerm.toLowerCase()));

      // 2. State Filter
      const userState = user.profile?.address?.state || "";
      const matchState = stateFilter === "all" || userState === stateFilter;

      // 3. Country Filter
      const userCountry = user.profile?.address?.country || "";
      const matchCountry = countryFilter === "all" || userCountry === countryFilter;

      // 4. Membership Filter
      const isMember = !!user.memberId;
      const matchMembership =
        membershipFilter === "all" ||
        (membershipFilter === "member" && isMember) ||
        (membershipFilter === "non-member" && !isMember);

      return matchSearch && matchState && matchCountry && matchMembership;
    });
  }, [usersList, searchTerm, stateFilter, countryFilter, membershipFilter]);

  // Apply sorting
  const sortedUsers = useMemo(() => {
    if (!sortField) return filteredUsers;

    return [...filteredUsers].sort((a, b) => {
      let valA: any = "";
      let valB: any = "";

      if (sortField === "fullName") {
        valA = a.fullName.toLowerCase();
        valB = b.fullName.toLowerCase();
      } else if (sortField === "createdAt") {
        valA = new Date(a.createdAt).getTime();
        valB = new Date(b.createdAt).getTime();
      } else if (sortField === "role") {
        valA = a.role.toLowerCase();
        valB = b.role.toLowerCase();
      } else if (sortField === "isMember") {
        valA = a.memberId ? 1 : 0;
        valB = b.memberId ? 1 : 0;
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredUsers, sortField, sortOrder]);

  // Paginated users
  const totalPages = Math.max(1, Math.ceil(sortedUsers.length / itemsPerPage));
  const activePage = currentPage > totalPages ? 1 : currentPage;

  const paginatedUsers = useMemo(() => {
    const startIndex = (activePage - 1) * itemsPerPage;
    return sortedUsers.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedUsers, activePage, itemsPerPage]);

  // Sort toggle handler
  const handleSort = (field: "fullName" | "createdAt" | "role" | "isMember") => {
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

  const renderSortIcon = (field: "fullName" | "createdAt" | "role" | "isMember") => {
    if (sortField !== field) {
      return <ArrowUpDown className="h-3 w-3 opacity-40 hover:opacity-100 transition-opacity" />;
    }
    if (sortOrder === "asc") {
      return <ArrowUp className="h-3 w-3 text-[#eab308]" />;
    }
    return <ArrowDown className="h-3 w-3 text-[#eab308]" />;
  };

  // Reset all selections
  const handleClearFilters = () => {
    setSearchTerm("");
    setStateFilter("all");
    setCountryFilter("all");
    setMembershipFilter("all");
    setSortField(null);
    setSortOrder("asc");
    setCurrentPage(1);
    toast.info("Filters cleared");
  };

  // Determine user role badge color
  const getRoleStyle = (role: string) => {
    switch (role) {
      case "super_admin":
        return "bg-purple-100 text-purple-700 border-purple-200/50";
      case "admin":
        return "bg-[#eab308]/10 text-[#eab308] border-[#eab308]/20";
      default:
        return "bg-blue-50 text-blue-600 border-blue-100";
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Users Directory</h1>
          <p className="text-gray-500 mt-1 text-sm">
            View portal accounts, manage roles, and review membership status.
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
            Sync Users
          </Button>
        </div>
      </div>

      {/* Filter panel */}
      <Card className="border border-gray-150 shadow-xs bg-white">
        <CardHeader className="border-b border-gray-50 px-6 py-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#eab308]" />
            <CardTitle className="text-sm font-bold text-gray-900">Search & Query Filters</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            {/* Search filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Name / Email / ID</label>
              <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-[#eab308] focus-within:ring-2 focus-within:ring-[#eab308]/5 transition-all">
                <Search className="h-4 w-4 text-gray-400 mr-2 shrink-0" />
                <input
                  type="text"
                  placeholder="Filter by name..."
                  value={searchTerm}
                  onChange={(e) => handleFilterChange(setSearchTerm, e.target.value)}
                  className="bg-transparent border-none outline-none text-sm w-full text-gray-700 placeholder:text-gray-400 font-medium"
                />
              </div>
            </div>

            {/* Country filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Country</label>
              <Select value={countryFilter} onValueChange={(val) => handleFilterChange(setCountryFilter, val)}>
                <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308] focus:border-[#eab308] focus-visible:ring-1 focus-visible:ring-[#eab308]">
                  <SelectValue placeholder="All Countries" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Countries</SelectItem>
                  {uniqueCountries.map((country) => (
                    <SelectItem key={country} value={country}>
                      {country}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* State filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">State</label>
              <Select value={stateFilter} onValueChange={(val) => handleFilterChange(setStateFilter, val)}>
                <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308] focus:border-[#eab308] focus-visible:ring-1 focus-visible:ring-[#eab308]">
                  <SelectValue placeholder="All States" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All States</SelectItem>
                  {uniqueStates.map((state) => (
                    <SelectItem key={state} value={state}>
                      {state}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Membership Filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Membership Type</label>
              <div className="flex gap-2">
                <Select value={membershipFilter} onValueChange={(val) => handleFilterChange(setMembershipFilter, val)}>
                  <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308] focus:border-[#eab308] focus-visible:ring-1 focus-visible:ring-[#eab308]">
                    <SelectValue placeholder="All Accounts" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Accounts</SelectItem>
                    <SelectItem value="member">Registered Members</SelectItem>
                    <SelectItem value="non-member">Standard Accounts</SelectItem>
                  </SelectContent>
                </Select>

                {(searchTerm || stateFilter !== "all" || countryFilter !== "all" || membershipFilter !== "all" || sortField !== null) && (
                  <Button
                    variant="outline"
                    onClick={handleClearFilters}
                    className="h-10 px-3 rounded-xl border-red-200 hover:bg-red-50 text-red-600 hover:text-red-700 transition-colors"
                    title="Clear Filters"
                  >
                    <XCircle className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Users list table */}
      <Card className="border border-gray-150 shadow-sm bg-white overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100 text-gray-400 text-[10px] font-bold uppercase tracking-wider select-none">
                  {/* Name Sort Header */}
                  <th 
                    onClick={() => handleSort("fullName")}
                    className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors group/header"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>User Details</span>
                      {renderSortIcon("fullName")}
                    </div>
                  </th>
                  
                  {/* Role Sort Header */}
                  <th 
                    onClick={() => handleSort("role")}
                    className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors group/header"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>System Role</span>
                      {renderSortIcon("role")}
                    </div>
                  </th>

                  {/* Membership Class Sort Header */}
                  <th 
                    onClick={() => handleSort("isMember")}
                    className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors group/header"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Membership Class</span>
                      {renderSortIcon("isMember")}
                    </div>
                  </th>

                  <th className="px-6 py-4">Location</th>
                  
                  {/* Date Sort Header */}
                  <th 
                    onClick={() => handleSort("createdAt")}
                    className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors group/header"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Registered Date</span>
                      {renderSortIcon("createdAt")}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 text-sm font-medium text-gray-700">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500 font-semibold">
                      <div className="flex items-center justify-center gap-2">
                        <RefreshCw className="h-4 w-4 animate-spin text-[#eab308]" />
                        Syncing directory records...
                      </div>
                    </td>
                  </tr>
                ) : paginatedUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center text-gray-400">
                      <div className="flex flex-col items-center gap-2 max-w-sm mx-auto">
                        <UserIcon className="h-10 w-10 text-gray-300" />
                        <span className="font-bold text-gray-800 text-sm">No Accounts Found</span>
                        <span className="text-xs text-gray-500 leading-normal">
                          We couldn't find any users matching your query parameters. Try loosening search terms.
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((user) => (
                    <tr
                      key={user.id}
                      onClick={() => setSelectedUserId(user.id)}
                      className="hover:bg-amber-50/15 active:bg-amber-50/25 cursor-pointer transition-colors select-none"
                    >
                      {/* Details card */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3.5">
                          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-gray-100 to-gray-200/60 border border-gray-150 flex items-center justify-center text-gray-600 font-bold text-sm shadow-xs">
                            {user.fullName.charAt(0)}
                          </div>
                          <div>
                            <span className="font-bold text-gray-900 block leading-tight">
                              {user.fullName}
                            </span>
                            <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-400 font-medium">
                              <Mail className="h-3 w-3 shrink-0" />
                              <span>{user.email}</span>
                              {user.profile?.phoneNumber && (
                                <>
                                  <span className="h-1 w-1 rounded-full bg-gray-300"></span>
                                  <Phone className="h-3 w-3 shrink-0" />
                                  <span>{user.profile.phoneNumber}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border tracking-wider",
                            getRoleStyle(user.role)
                          )}
                        >
                          <Shield className="h-3 w-3" />
                          {user.role.replace("_", " ")}
                        </span>
                      </td>

                      {/* Member Badge */}
                      <td className="px-6 py-4">
                        {user.memberId ? (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 border border-emerald-100 text-emerald-700">
                              <UserCheck className="h-3 w-3" />
                              Approved Member
                            </span>
                            <span className="text-[10px] text-gray-400 font-mono font-bold block ml-0.5">
                              ID: {user.memberId}
                            </span>
                          </div>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gray-100 border border-transparent text-gray-500">
                            Standard Portal User
                          </span>
                        )}
                      </td>

                      {/* Address info */}
                      <td className="px-6 py-4">
                        {user.profile?.address?.city || user.profile?.address?.state || user.profile?.address?.country ? (
                          <div className="flex items-center gap-1.5 text-gray-800">
                            <MapPin className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                            <span>
                              {user.profile.address.city && `${user.profile.address.city}, `}
                              {user.profile.address.state && `${user.profile.address.state}, `}
                              {user.profile.address.country}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400 font-semibold italic">Not specified</span>
                        )}
                      </td>

                      {/* Join Date */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400">
                          <Calendar className="h-3.5 w-3.5 text-gray-300" />
                          <span>
                            {new Date(user.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          {!isLoading && filteredUsers.length > 0 && (
            <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-gray-500">
              <div className="flex items-center gap-2">
                <span>Showing</span>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="bg-white border border-gray-200 rounded-lg px-2 py-1 outline-none cursor-pointer focus:border-[#eab308] text-gray-700"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
                <span>of {sortedUsers.length} entries</span>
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

      <UserDetailPanel
        user={useMemo(() => usersList.find((u) => u.id === selectedUserId) || null, [usersList, selectedUserId])}
        onClose={() => setSelectedUserId(null)}
      />
    </div>
  );
}
