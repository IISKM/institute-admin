import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";
import {
  Search,
  Building,
  Calendar,
  Award,
  UserCheck,
  Users,
  RefreshCw,
  SlidersHorizontal,
  XCircle,
  CheckCircle,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Eye,
} from "lucide-react";
import { toast } from "sonner";

import membershipService from "@/services/membership.service";
import type { IMembershipApplication } from "@/types/membership";
import RequestDetailPanel from "./components/RequestDetailPanel";
import type { IMembershipApplicationExtended } from "./components/RequestDetailPanel";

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
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

// --- HIGH-FIDELITY MOCK APPLICATIONS ---
const MOCK_APPLICATIONS: IMembershipApplicationExtended[] = [
  {
    id: "app-1",
    status: "pending",
    createdAt: new Date("2026-06-01T08:30:00Z"),
    updatedAt: new Date(),
    paymentReference: "PAY-9011-LXS",
    user: {
      id: "user-101",
      fullName: "Tobi Adebayo",
      email: "tobi.adebayo@example.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      profile: {
        phoneNumber: "+234 812 555 7777",
        address: { city: "Yaba", state: "Lagos", country: "Nigeria" },
        education: [
          {
            institution: "University of Lagos",
            degree: "B.Sc",
            fieldOfStudy: "Systems Engineering",
            graduationYear: 2023,
          }
        ],
        employment: [
          {
            company: "Interswitch Group",
            position: "Graduate Trainee Developer",
            startDate: "2023-11-01",
            isCurrent: true,
          }
        ]
      }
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
      id: "type-1",
      name: "Gold Member",
      yearlyfee: 250000,
      currency: "NGN",
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  },
  {
    id: "app-2",
    status: "pending",
    createdAt: new Date("2026-06-03T11:15:00Z"),
    updatedAt: new Date(),
    paymentReference: "PAY-LDN-0091",
    user: {
      id: "user-102",
      fullName: "Dr. Elizabeth Black",
      email: "elizabeth.black@example.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      profile: {
        phoneNumber: "+44 7700 900077",
        address: { city: "Kensington", state: "London", country: "United Kingdom" },
        education: [
          {
            institution: "Imperial College London",
            degree: "PhD",
            fieldOfStudy: "Information Security",
            graduationYear: 2020,
          },
          {
            institution: "University of Oxford",
            degree: "M.Sc",
            fieldOfStudy: "Computer Science",
            graduationYear: 2016,
          }
        ],
        employment: [
          {
            company: "Dyson Technology",
            position: "Lead Cryptographer",
            startDate: "2021-02-15",
            isCurrent: true,
          },
          {
            company: "University of Oxford",
            position: "Research Assistant",
            startDate: "2016-09-01",
            endDate: "2020-12-18",
            isCurrent: false,
          }
        ]
      }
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
    id: "app-3",
    status: "approved",
    createdAt: new Date("2026-05-18T14:00:00Z"),
    updatedAt: new Date(),
    paymentReference: "PAY-ABJ-1102",
    user: {
      id: "user-8",
      fullName: "Ngozi Okonjo",
      email: "ngozi.okonjo@example.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      profile: {
        phoneNumber: "+234 809 333 4444",
        address: { city: "Maitama", state: "Abuja", country: "Nigeria" },
        education: [
          {
            institution: "Harvard Business School",
            degree: "MBA",
            fieldOfStudy: "Strategic Management",
            graduationYear: 2010,
          }
        ],
        employment: [
          {
            company: "NNPC Group",
            position: "Executive Director",
            startDate: "2018-04-12",
            isCurrent: true,
          }
        ]
      }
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
    id: "app-4",
    status: "rejected",
    createdAt: new Date("2026-05-24T09:40:00Z"),
    updatedAt: new Date(),
    reason: "Insufficient professional reference letters uploaded.",
    paymentReference: "PAY-STAN-5921",
    user: {
      id: "user-103",
      fullName: "Sophia Chen",
      email: "sophia.chen@example.com",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      profile: {
        phoneNumber: "+1 650 555 0192",
        address: { city: "Palo Alto", state: "California", country: "United States" },
        education: [
          {
            institution: "Stanford University",
            degree: "M.Sc",
            fieldOfStudy: "Data Science",
            graduationYear: 2021,
          }
        ],
        employment: [
          {
            company: "Google LLC",
            position: "Data Scientist",
            startDate: "2021-08-01",
            isCurrent: true,
          }
        ]
      }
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
      id: "type-2",
      name: "Premium Member",
      yearlyfee: 400000,
      currency: "NGN",
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  }
];

export default function RequestsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeView = (searchParams.get("tab") === "fellowship" ? "fellowship" : "membership") as "membership" | "fellowship";

  const handleTabChange = (val: string) => {
    setSearchParams({ tab: val });
  };

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<IMembershipApplicationExtended | null>(null);

  // Membership Tab States
  const [memberSearch, setMemberSearch] = useState("");
  const [memberStatus, setMemberStatus] = useState("all");
  const [memberSortField, setMemberSortField] = useState<"fullName" | "createdAt" | "status" | "typeName" | null>(null);
  const [memberSortOrder, setMemberSortOrder] = useState<"asc" | "desc">("asc");
  const [memberPage, setMemberPage] = useState(1);
  const [memberItemsPerPage, setMemberItemsPerPage] = useState(5);

  // Fellowship Tab States
  const [fellowSearch, setFellowSearch] = useState("");
  const [fellowStatus, setFellowStatus] = useState("all");
  const [fellowSortField, setFellowSortField] = useState<"fullName" | "createdAt" | "status" | "typeName" | null>(null);
  const [fellowSortOrder, setFellowSortOrder] = useState<"asc" | "desc">("asc");
  const [fellowPage, setFellowPage] = useState(1);
  const [fellowItemsPerPage, setFellowItemsPerPage] = useState(5);

  // --- API QUERY ---
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["requests-list"],
    queryFn: () => membershipService.findAllApplications().catch(() => ({ data: [] })),
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
      toast.success("Requests directory updated");
    } catch (e) {
      toast.error("Failed to refresh requests list");
    } finally {
      setIsRefreshing(false);
    }
  };

  // Map backend details + resolve list (falling back to mock data if empty)
  const requestsList = useMemo(() => {
    const apiList = (data?.data || []) as IMembershipApplication[];
    
    const mapped = apiList.map((item) => {
      // Add empty profiles so education/employment properties don't crash
      const userExtended = {
        ...item.user,
        profile: {
          phoneNumber: "",
          address: {},
          education: [],
          employment: [],
        }
      };
      return {
        ...item,
        user: userExtended,
      } as IMembershipApplicationExtended;
    });

    return mapped.length > 0 ? mapped : MOCK_APPLICATIONS;
  }, [data]);

  // Split list by category
  const membershipRequestsList = useMemo(() => {
    return requestsList.filter((r) => {
      const isFellow = r.membershipType?.name?.toLowerCase().includes("fellow");
      return !isFellow;
    });
  }, [requestsList]);

  const fellowshipRequestsList = useMemo(() => {
    return requestsList.filter((r) => {
      const isFellow = r.membershipType?.name?.toLowerCase().includes("fellow");
      return isFellow;
    });
  }, [requestsList]);

  // Synchronized selected request details (refetching if caching updates)
  const activeSelectedRequest = useMemo(() => {
    if (!selectedRequest) return null;
    return requestsList.find((r) => r.id === selectedRequest.id) || null;
  }, [requestsList, selectedRequest]);

  // Compute metrics overview values
  const stats = useMemo(() => {
    let total = requestsList.length;
    let pending = 0;
    let membershipCount = 0;
    let fellowshipCount = 0;

    requestsList.forEach((r) => {
      const isFellow = r.membershipType?.name?.toLowerCase().includes("fellow");
      if (r.status === "pending") {
        pending++;
      }
      if (isFellow) {
        fellowshipCount++;
      } else {
        membershipCount++;
      }
    });

    return { total, pending, membershipCount, fellowshipCount };
  }, [requestsList]);

  // Compute membership stats
  const memberStats = useMemo(() => {
    let total = membershipRequestsList.length;
    let pending = 0;
    let approved = 0;
    let rejected = 0;

    membershipRequestsList.forEach((r) => {
      if (r.status === "pending") pending++;
      else if (r.status === "approved") approved++;
      else if (r.status === "rejected") rejected++;
    });

    return { total, pending, approved, rejected };
  }, [membershipRequestsList]);

  // Compute fellowship stats
  const fellowStats = useMemo(() => {
    let total = fellowshipRequestsList.length;
    let pending = 0;
    let approved = 0;
    let rejected = 0;

    fellowshipRequestsList.forEach((r) => {
      if (r.status === "pending") pending++;
      else if (r.status === "approved") approved++;
      else if (r.status === "rejected") rejected++;
    });

    return { total, pending, approved, rejected };
  }, [fellowshipRequestsList]);

  // --- MEMBERSHIP FILTERING, SORTING, PAGINATION ---
  const filteredMemberRequests = useMemo(() => {
    return membershipRequestsList.filter((r) => {
      const search = memberSearch.toLowerCase();
      const matchSearch =
        r.user.fullName.toLowerCase().includes(search) ||
        r.user.email.toLowerCase().includes(search) ||
        (r.paymentReference && r.paymentReference.toLowerCase().includes(search));
      const matchStatus = memberStatus === "all" || r.status === memberStatus;
      return matchSearch && matchStatus;
    });
  }, [membershipRequestsList, memberSearch, memberStatus]);

  const sortedMemberRequests = useMemo(() => {
    if (!memberSortField) return filteredMemberRequests;

    return [...filteredMemberRequests].sort((a, b) => {
      let valA: any = "";
      let valB: any = "";

      if (memberSortField === "fullName") {
        valA = a.user.fullName.toLowerCase();
        valB = b.user.fullName.toLowerCase();
      } else if (memberSortField === "createdAt") {
        valA = new Date(a.createdAt).getTime();
        valB = new Date(b.createdAt).getTime();
      } else if (memberSortField === "status") {
        valA = a.status.toLowerCase();
        valB = b.status.toLowerCase();
      } else if (memberSortField === "typeName") {
        valA = a.membershipType?.name?.toLowerCase() || "";
        valB = b.membershipType?.name?.toLowerCase() || "";
      }

      if (valA < valB) return memberSortOrder === "asc" ? -1 : 1;
      if (valA > valB) return memberSortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredMemberRequests, memberSortField, memberSortOrder]);

  const totalMemberPages = Math.max(1, Math.ceil(sortedMemberRequests.length / memberItemsPerPage));
  const activeMemberPage = memberPage > totalMemberPages ? 1 : memberPage;

  const paginatedMemberRequests = useMemo(() => {
    const startIndex = (activeMemberPage - 1) * memberItemsPerPage;
    return sortedMemberRequests.slice(startIndex, startIndex + memberItemsPerPage);
  }, [sortedMemberRequests, activeMemberPage, memberItemsPerPage]);

  const handleMemberSort = (field: "fullName" | "createdAt" | "status" | "typeName") => {
    if (memberSortField === field) {
      if (memberSortOrder === "asc") {
        setMemberSortOrder("desc");
      } else {
        setMemberSortField(null);
        setMemberSortOrder("asc");
      }
    } else {
      setMemberSortField(field);
      setMemberSortOrder("asc");
    }
    setMemberPage(1);
  };

  const handleClearMemberFilters = () => {
    setMemberSearch("");
    setMemberStatus("all");
    setMemberSortField(null);
    setMemberSortOrder("asc");
    setMemberPage(1);
    toast.info("Membership filters cleared");
  };

  // --- FELLOWSHIP FILTERING, SORTING, PAGINATION ---
  const filteredFellowRequests = useMemo(() => {
    return fellowshipRequestsList.filter((r) => {
      const search = fellowSearch.toLowerCase();
      const matchSearch =
        r.user.fullName.toLowerCase().includes(search) ||
        r.user.email.toLowerCase().includes(search) ||
        (r.paymentReference && r.paymentReference.toLowerCase().includes(search));
      const matchStatus = fellowStatus === "all" || r.status === fellowStatus;
      return matchSearch && matchStatus;
    });
  }, [fellowshipRequestsList, fellowSearch, fellowStatus]);

  const sortedFellowRequests = useMemo(() => {
    if (!fellowSortField) return filteredFellowRequests;

    return [...filteredFellowRequests].sort((a, b) => {
      let valA: any = "";
      let valB: any = "";

      if (fellowSortField === "fullName") {
        valA = a.user.fullName.toLowerCase();
        valB = b.user.fullName.toLowerCase();
      } else if (fellowSortField === "createdAt") {
        valA = new Date(a.createdAt).getTime();
        valB = new Date(b.createdAt).getTime();
      } else if (fellowSortField === "status") {
        valA = a.status.toLowerCase();
        valB = b.status.toLowerCase();
      } else if (fellowSortField === "typeName") {
        valA = a.membershipType?.name?.toLowerCase() || "";
        valB = b.membershipType?.name?.toLowerCase() || "";
      }

      if (valA < valB) return fellowSortOrder === "asc" ? -1 : 1;
      if (valA > valB) return fellowSortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredFellowRequests, fellowSortField, fellowSortOrder]);

  const totalFellowPages = Math.max(1, Math.ceil(sortedFellowRequests.length / fellowItemsPerPage));
  const activeFellowPage = fellowPage > totalFellowPages ? 1 : fellowPage;

  const paginatedFellowRequests = useMemo(() => {
    const startIndex = (activeFellowPage - 1) * fellowItemsPerPage;
    return sortedFellowRequests.slice(startIndex, startIndex + fellowItemsPerPage);
  }, [sortedFellowRequests, activeFellowPage, fellowItemsPerPage]);

  const handleFellowSort = (field: "fullName" | "createdAt" | "status" | "typeName") => {
    if (fellowSortField === field) {
      if (fellowSortOrder === "asc") {
        setFellowSortOrder("desc");
      } else {
        setFellowSortField(null);
        setFellowSortOrder("asc");
      }
    } else {
      setFellowSortField(field);
      setFellowSortOrder("asc");
    }
    setFellowPage(1);
  };

  const handleClearFellowFilters = () => {
    setFellowSearch("");
    setFellowStatus("all");
    setFellowSortField(null);
    setFellowSortOrder("asc");
    setFellowPage(1);
    toast.info("Fellowship filters cleared");
  };

  const renderSortIcon = (
    field: "fullName" | "createdAt" | "status" | "typeName",
    currentField: typeof memberSortField,
    currentOrder: typeof memberSortOrder
  ) => {
    if (currentField !== field) {
      return <ArrowUpDown className="h-3 w-3 opacity-40 hover:opacity-100 transition-opacity" />;
    }
    if (currentOrder === "asc") {
      return <ArrowUp className="h-3 w-3 text-[#eab308]" />;
    }
    return <ArrowDown className="h-3 w-3 text-[#eab308]" />;
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "rejected":
        return "bg-red-50 text-red-650 border-red-150";
      default:
        return "bg-amber-50 text-amber-600 border-amber-150";
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Requests Board</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Review incoming membership applications and fellowship nominations. Click a row to see full profile details.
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
            Sync Requests
          </Button>
        </div>
      </div>

      {/* Tabs Layout */}
      <Tabs defaultValue="membership" value={activeView} onValueChange={handleTabChange} className="w-full space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2 bg-gray-100 p-1 rounded-xl">
          <TabsTrigger
            value="membership"
            className="font-bold rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#ca9906] text-gray-500"
          >
            Membership ({stats.membershipCount})
          </TabsTrigger>
          <TabsTrigger
            value="fellowship"
            className="font-bold rounded-lg data-[state=active]:bg-white data-[state=active]:text-[#ca9906] text-gray-500"
          >
            Fellowships ({stats.fellowshipCount})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="membership" className="space-y-6 mt-0 focus-visible:ring-0 focus-visible:ring-offset-0 outline-none">
          {/* KPI metrics cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
              <div className="absolute top-0 left-0 right-0 h-1 bg-blue-500" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Applications</span>
                <div className="h-8 w-8 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                  <Users className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="text-2xl font-black text-gray-900 tracking-tight">
                  {memberStats.total}
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-semibold">
                  Total membership submissions
                </p>
              </CardContent>
            </Card>

            <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
              <div className="absolute top-0 left-0 right-0 h-1 bg-[#eab308]" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Pending Action</span>
                <div className="h-8 w-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-[#eab308]">
                  <Clock className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="text-2xl font-black text-gray-900 tracking-tight">
                  {memberStats.pending}
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-semibold">
                  Awaiting administrator review
                </p>
              </CardContent>
            </Card>

            <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
              <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-450" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Approved Members</span>
                <div className="h-8 w-8 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                  <CheckCircle className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="text-2xl font-black text-gray-900 tracking-tight">
                  {memberStats.approved}
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-semibold">
                  Approved applications count
                </p>
              </CardContent>
            </Card>

            <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
              <div className="absolute top-0 left-0 right-0 h-1 bg-red-500" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Rejected</span>
                <div className="h-8 w-8 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-red-650">
                  <XCircle className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="text-2xl font-black text-gray-900 tracking-tight">
                  {memberStats.rejected}
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-semibold">
                  Declined membership requests
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Search & Filter panel */}
          <Card className="border border-gray-150 shadow-xs bg-white">
            <CardHeader className="border-b border-gray-50 px-6 py-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#eab308]" />
                <CardTitle className="text-sm font-bold text-gray-900">Membership Search & Filters</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                {/* Search filter */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Applicant / Ref Code</label>
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-[#eab308] focus-within:ring-2 focus-within:ring-[#eab308]/5 transition-all">
                    <Search className="h-4 w-4 text-gray-400 mr-2 shrink-0" />
                    <input
                      type="text"
                      placeholder="Search memberships..."
                      value={memberSearch}
                      onChange={(e) => {
                        setMemberSearch(e.target.value);
                        setMemberPage(1);
                      }}
                      className="bg-transparent border-none outline-none text-sm w-full text-gray-700 placeholder:text-gray-400 font-medium"
                    />
                  </div>
                </div>

                {/* Status filter */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Review Status</label>
                  <div className="flex gap-2">
                    <Select value={memberStatus} onValueChange={(val) => {
                      setMemberStatus(val);
                      setMemberPage(1);
                    }}>
                      <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308] focus:border-[#eab308]">
                        <SelectValue placeholder="All Statuses" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="pending">Pending Review</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>

                    {(memberSearch || memberStatus !== "all" || memberSortField !== null) && (
                      <Button
                        variant="outline"
                        onClick={handleClearMemberFilters}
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

          {/* Table */}
          <Card className="border border-gray-150 shadow-sm bg-white overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 border-b border-gray-100 text-gray-400 text-[10px] font-bold uppercase tracking-wider select-none">
                      <th 
                        onClick={() => handleMemberSort("fullName")}
                        className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Applicant details</span>
                          {renderSortIcon("fullName", memberSortField, memberSortOrder)}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleMemberSort("typeName")}
                        className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Requested Class</span>
                          {renderSortIcon("typeName", memberSortField, memberSortOrder)}
                        </div>
                      </th>
                      <th>Branch Affiliation</th>
                      <th 
                        onClick={() => handleMemberSort("status")}
                        className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Review Status</span>
                          {renderSortIcon("status", memberSortField, memberSortOrder)}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleMemberSort("createdAt")}
                        className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Submitted Date</span>
                          {renderSortIcon("createdAt", memberSortField, memberSortOrder)}
                        </div>
                      </th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-sm font-medium text-gray-700">
                    {isLoading ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-gray-500 font-semibold">
                          <div className="flex items-center justify-center gap-2">
                            <RefreshCw className="h-4 w-4 animate-spin text-[#eab308]" />
                            Syncing requests records...
                          </div>
                        </td>
                      </tr>
                    ) : paginatedMemberRequests.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-16 text-center text-gray-400">
                          <div className="flex flex-col items-center gap-2 max-w-sm mx-auto">
                            <ClipboardCheck className="h-10 w-10 text-gray-300" />
                            <span className="font-bold text-gray-800 text-sm">No Requests Found</span>
                            <span className="text-xs text-gray-500 leading-normal">
                              No membership applications matching your search query.
                            </span>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      paginatedMemberRequests.map((req) => (
                        <tr
                          key={req.id}
                          onClick={() => setSelectedRequest(req)}
                          className="hover:bg-amber-50/15 active:bg-amber-50/25 cursor-pointer transition-colors select-none"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-gray-100 to-gray-200/55 border border-gray-150 flex items-center justify-center text-gray-600 font-bold text-xs shadow-2xs">
                                {req.user.fullName.charAt(0)}
                              </div>
                              <div>
                                <span className="font-bold text-gray-900 block leading-tight">
                                  {req.user.fullName}
                                </span>
                                <span className="text-[11px] text-gray-400 font-medium block mt-0.5">
                                  {req.user.email}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-gray-850">
                              <UserCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                              <span>{req.membershipType?.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5">
                              <Building className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                              <div>
                                <span className="font-bold text-gray-800 block text-xs">
                                  {req.branch?.name}
                                </span>
                                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                                  Code: {req.branch?.code}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border tracking-wider",
                              getStatusStyle(req.status)
                            )}>
                              {req.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400">
                              <Calendar className="h-3.5 w-3.5 text-gray-300" />
                              <span>
                                {new Date(req.createdAt).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <Button
                              variant="ghost"
                              size="xs"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedRequest(req);
                              }}
                              className="rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-900 border border-transparent hover:border-gray-200 transition-all text-xs font-bold gap-1"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Review Profile
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              {!isLoading && filteredMemberRequests.length > 0 && (
                <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-gray-500">
                  <div className="flex items-center gap-2">
                    <span>Showing</span>
                    <select
                      value={memberItemsPerPage}
                      onChange={(e) => {
                        setMemberItemsPerPage(Number(e.target.value));
                        setMemberPage(1);
                      }}
                      className="bg-white border border-gray-200 rounded-lg px-2 py-1 outline-none cursor-pointer focus:border-[#eab308] text-gray-700 font-semibold"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                    </select>
                    <span>of {filteredMemberRequests.length} entries</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="xs"
                      disabled={activeMemberPage === 1}
                      onClick={() => setMemberPage((p) => Math.max(1, p - 1))}
                      className="h-7 w-7 p-0 rounded-lg bg-white shadow-xs border-gray-200 text-gray-500"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    
                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalMemberPages }).map((_, idx) => {
                        const pageNum = idx + 1;
                        const isCurrent = pageNum === activeMemberPage;
                        return (
                          <Button
                            key={pageNum}
                            variant={isCurrent ? "default" : "outline"}
                            size="xs"
                            onClick={() => setMemberPage(pageNum)}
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
                      disabled={activeMemberPage === totalMemberPages}
                      onClick={() => setMemberPage((p) => Math.min(totalMemberPages, p + 1))}
                      className="h-7 w-7 p-0 rounded-lg bg-white shadow-xs border-gray-200 text-gray-500"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="fellowship" className="space-y-6 mt-0 focus-visible:ring-0 focus-visible:ring-offset-0 outline-none">
          {/* KPI metrics cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
              <div className="absolute top-0 left-0 right-0 h-1 bg-purple-500" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Nominations</span>
                <div className="h-8 w-8 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-650">
                  <Award className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="text-2xl font-black text-gray-900 tracking-tight">
                  {fellowStats.total}
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-semibold">
                  Total fellowship nominations
                </p>
              </CardContent>
            </Card>

            <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
              <div className="absolute top-0 left-0 right-0 h-1 bg-[#eab308]" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Pending Action</span>
                <div className="h-8 w-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-[#eab308]">
                  <Clock className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="text-2xl font-black text-gray-900 tracking-tight">
                  {fellowStats.pending}
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-semibold">
                  Awaiting administrator review
                </p>
              </CardContent>
            </Card>

            <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
              <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-450" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Approved Fellows</span>
                <div className="h-8 w-8 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                  <CheckCircle className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="text-2xl font-black text-gray-900 tracking-tight">
                  {fellowStats.approved}
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-semibold">
                  Approved fellowships count
                </p>
              </CardContent>
            </Card>

            <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
              <div className="absolute top-0 left-0 right-0 h-1 bg-red-500" />
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Rejected</span>
                <div className="h-8 w-8 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-red-650">
                  <XCircle className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <div className="text-2xl font-black text-gray-900 tracking-tight">
                  {fellowStats.rejected}
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-semibold">
                  Declined fellowship requests
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Search & Filter panel */}
          <Card className="border border-gray-150 shadow-xs bg-white">
            <CardHeader className="border-b border-gray-50 px-6 py-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#eab308]" />
                <CardTitle className="text-sm font-bold text-gray-900">Fellowship Search & Filters</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                {/* Search filter */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Applicant / Ref Code</label>
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-[#eab308] focus-within:ring-2 focus-within:ring-[#eab308]/5 transition-all">
                    <Search className="h-4 w-4 text-gray-400 mr-2 shrink-0" />
                    <input
                      type="text"
                      placeholder="Search fellowships..."
                      value={fellowSearch}
                      onChange={(e) => {
                        setFellowSearch(e.target.value);
                        setFellowPage(1);
                      }}
                      className="bg-transparent border-none outline-none text-sm w-full text-gray-700 placeholder:text-gray-400 font-medium"
                    />
                  </div>
                </div>

                {/* Status filter */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Review Status</label>
                  <div className="flex gap-2">
                    <Select value={fellowStatus} onValueChange={(val) => {
                      setFellowStatus(val);
                      setFellowPage(1);
                    }}>
                      <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308] focus:border-[#eab308]">
                        <SelectValue placeholder="All Statuses" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="pending">Pending Review</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                      </SelectContent>
                    </Select>

                    {(fellowSearch || fellowStatus !== "all" || fellowSortField !== null) && (
                      <Button
                        variant="outline"
                        onClick={handleClearFellowFilters}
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

          {/* Table */}
          <Card className="border border-gray-150 shadow-sm bg-white overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 border-b border-gray-100 text-gray-400 text-[10px] font-bold uppercase tracking-wider select-none">
                      <th 
                        onClick={() => handleFellowSort("fullName")}
                        className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Applicant details</span>
                          {renderSortIcon("fullName", fellowSortField, fellowSortOrder)}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleFellowSort("typeName")}
                        className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Requested Class</span>
                          {renderSortIcon("typeName", fellowSortField, fellowSortOrder)}
                        </div>
                      </th>
                      <th>Branch Affiliation</th>
                      <th 
                        onClick={() => handleFellowSort("status")}
                        className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Review Status</span>
                          {renderSortIcon("status", fellowSortField, fellowSortOrder)}
                        </div>
                      </th>
                      <th 
                        onClick={() => handleFellowSort("createdAt")}
                        className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Submitted Date</span>
                          {renderSortIcon("createdAt", fellowSortField, fellowSortOrder)}
                        </div>
                      </th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-sm font-medium text-gray-700">
                    {isLoading ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-gray-500 font-semibold">
                          <div className="flex items-center justify-center gap-2">
                            <RefreshCw className="h-4 w-4 animate-spin text-[#eab308]" />
                            Syncing requests records...
                          </div>
                        </td>
                      </tr>
                    ) : paginatedFellowRequests.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-16 text-center text-gray-400">
                          <div className="flex flex-col items-center gap-2 max-w-sm mx-auto">
                            <ClipboardCheck className="h-10 w-10 text-gray-300" />
                            <span className="font-bold text-gray-800 text-sm">No Requests Found</span>
                            <span className="text-xs text-gray-500 leading-normal">
                              No fellowship applications matching your search query.
                            </span>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      paginatedFellowRequests.map((req) => (
                        <tr
                          key={req.id}
                          onClick={() => setSelectedRequest(req)}
                          className="hover:bg-amber-50/15 active:bg-amber-50/25 cursor-pointer transition-colors select-none"
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-gray-100 to-gray-200/55 border border-gray-150 flex items-center justify-center text-gray-600 font-bold text-xs shadow-2xs">
                                {req.user.fullName.charAt(0)}
                              </div>
                              <div>
                                <span className="font-bold text-gray-950 block leading-tight">
                                  {req.user.fullName}
                                </span>
                                <span className="text-[11px] text-gray-400 font-medium block mt-0.5">
                                  {req.user.email}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-gray-850">
                              <Award className="h-4 w-4 text-purple-500 shrink-0" />
                              <span>{req.membershipType?.name}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5">
                              <Building className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                              <div>
                                <span className="font-bold text-gray-800 block text-xs">
                                  {req.branch?.name}
                                </span>
                                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                                  Code: {req.branch?.code}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border tracking-wider",
                              getStatusStyle(req.status)
                            )}>
                              {req.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400">
                              <Calendar className="h-3.5 w-3.5 text-gray-300" />
                              <span>
                                {new Date(req.createdAt).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <Button
                              variant="ghost"
                              size="xs"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedRequest(req);
                              }}
                              className="rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-900 border border-transparent hover:border-gray-200 transition-all text-xs font-bold gap-1"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              Review Profile
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              {!isLoading && filteredFellowRequests.length > 0 && (
                <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-gray-500">
                  <div className="flex items-center gap-2">
                    <span>Showing</span>
                    <select
                      value={fellowItemsPerPage}
                      onChange={(e) => {
                        setFellowItemsPerPage(Number(e.target.value));
                        setFellowPage(1);
                      }}
                      className="bg-white border border-gray-200 rounded-lg px-2 py-1 outline-none cursor-pointer focus:border-[#eab308] text-gray-700 font-semibold"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                    </select>
                    <span>of {filteredFellowRequests.length} entries</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="xs"
                      disabled={activeFellowPage === 1}
                      onClick={() => setFellowPage((p) => Math.max(1, p - 1))}
                      className="h-7 w-7 p-0 rounded-lg bg-white shadow-xs border-gray-200 text-gray-500"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    
                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalFellowPages }).map((_, idx) => {
                        const pageNum = idx + 1;
                        const isCurrent = pageNum === activeFellowPage;
                        return (
                          <Button
                            key={pageNum}
                            variant={isCurrent ? "default" : "outline"}
                            size="xs"
                            onClick={() => setFellowPage(pageNum)}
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
                      disabled={activeFellowPage === totalFellowPages}
                      onClick={() => setFellowPage((p) => Math.min(totalFellowPages, p + 1))}
                      className="h-7 w-7 p-0 rounded-lg bg-white shadow-xs border-gray-200 text-gray-500"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Profile detail side panel */}
      <RequestDetailPanel
        request={activeSelectedRequest}
        onClose={() => setSelectedRequest(null)}
      />
    </div>
  );
}

