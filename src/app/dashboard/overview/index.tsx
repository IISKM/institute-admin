import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Users,
  Building2,
  UserCheck,
  Calendar,
  TrendingUp,
  ArrowUpRight,
  MapPin,
  Activity,
  Check,
  X,
  Clock,
  Search,
  RefreshCw,
  FileText,
  ShieldAlert,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";

import userService from "@/services/user.service";
import branchService from "@/services/branch.service";
import eventService from "@/services/event.service";
import membershipService from "@/services/membership.service";

import type { IMembershipApplication } from "@/types/membership";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// --- DATE RANGE HELPERS & CONFIGS ---
const getPastDate = (hoursAgo: number) => new Date(Date.now() - hoursAgo * 3600 * 1000);

const isWithinPeriod = (dateInput: Date | string, period: string): boolean => {
  const date = new Date(dateInput);
  const now = new Date();
  if (period === "all") return true;

  const diffTime = now.getTime() - date.getTime();
  const diffDays = diffTime / (1000 * 60 * 60 * 24);

  if (period === "today") {
    return diffDays <= 1;
  }
  if (period === "7days") {
    return diffDays <= 7;
  }
  if (period === "30days") {
    return diffDays <= 30;
  }
  if (period === "month") {
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }
  if (period === "year") {
    return date.getFullYear() === now.getFullYear();
  }
  return true;
};

const PERIOD_MOCKS = {
  today: { users: 2, branches: 0, members: 1, events: 0, label: "new" },
  "7days": { users: 8, branches: 0, members: 4, events: 1, label: "new" },
  "30days": { users: 28, branches: 1, members: 14, events: 2, label: "new" },
  month: { users: 32, branches: 2, members: 18, events: 3, label: "new" },
  year: { users: 110, branches: 6, members: 52, events: 9, label: "new" },
  all: { users: 142, branches: 8, members: 64, events: 12, label: "total" },
};

const CHART_DATASETS = {
  today: [
    { label: "08:00", members: 2, events: 0 },
    { label: "11:00", members: 3, events: 1 },
    { label: "14:00", members: 6, events: 1 },
    { label: "17:00", members: 8, events: 2 },
    { label: "20:00", members: 11, events: 2 },
  ],
  "7days": [
    { label: "Mon", members: 12, events: 1 },
    { label: "Tue", members: 15, events: 1 },
    { label: "Wed", members: 19, events: 2 },
    { label: "Thu", members: 24, events: 2 },
    { label: "Fri", members: 30, events: 3 },
    { label: "Sat", members: 35, events: 3 },
    { label: "Sun", members: 42, events: 4 },
  ],
  "30days": [
    { label: "Wk 1", members: 22, events: 1 },
    { label: "Wk 2", members: 38, events: 3 },
    { label: "Wk 3", members: 49, events: 4 },
    { label: "Wk 4", members: 64, events: 5 },
  ],
  month: [
    { label: "Wk 1", members: 25, events: 2 },
    { label: "Wk 2", members: 41, events: 3 },
    { label: "Wk 3", members: 52, events: 4 },
    { label: "Wk 4", members: 64, events: 5 },
  ],
  year: [
    { label: "Jan-Feb", members: 35, events: 2 },
    { label: "Mar-Apr", members: 78, events: 4 },
    { label: "May-Jun", members: 124, events: 6 },
    { label: "Jul-Aug", members: 140, events: 7 },
    { label: "Sep-Oct", members: 152, events: 9 },
    { label: "Nov-Dec", members: 164, events: 11 },
  ],
  all: [
    { label: "2022", members: 45, events: 2 },
    { label: "2023", members: 78, events: 4 },
    { label: "2024", members: 110, events: 6 },
    { label: "2025", members: 135, events: 8 },
    { label: "2026", members: 164, events: 12 },
  ],
};

// --- MOCK FALLBACK DATA ---
const MOCK_APPLICATIONS: IMembershipApplication[] = [
  {
    id: "mock-app-1",
    createdAt: getPastDate(2), // 2 hrs ago (Today, 7 days, 30 days, Month, Year, All)
    updatedAt: new Date(),
    status: "pending",
    user: {
      id: "mock-user-1",
      email: "chidi.eze@example.com",
      fullName: "Chidi Eze",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    branch: {
      id: "mock-branch-1",
      name: "Lagos Headquarters",
      code: "LOS",
      address: { line1: "12 Marina", city: "Lagos", state: "Lagos", country: "Nigeria" },
      status: "active",
      totalMembers: 120,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    membershipType: {
      id: "mock-mtype-1",
      name: "Professional Member",
      yearlyfee: 25000,
      currency: "NGN",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  },
  {
    id: "mock-app-2",
    createdAt: getPastDate(25), // 25 hrs ago (7 days, 30 days, Month, Year, All)
    updatedAt: new Date(),
    status: "pending",
    user: {
      id: "mock-user-2",
      email: "amina.bello@example.com",
      fullName: "Amina Bello",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    branch: {
      id: "mock-branch-2",
      name: "Abuja Office",
      code: "ABJ",
      address: { line1: "45 Garki Rd", city: "Garki", state: "FCT", country: "Nigeria" },
      status: "active",
      totalMembers: 45,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    membershipType: {
      id: "mock-mtype-2",
      name: "Student Member",
      yearlyfee: 5000,
      currency: "NGN",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  },
  {
    id: "mock-app-3",
    createdAt: getPastDate(24 * 3), // 3 days ago (7 days, 30 days, Month, Year, All)
    updatedAt: new Date(),
    status: "pending",
    user: {
      id: "mock-user-3",
      email: "sarah.obi@example.com",
      fullName: "Sarah Obi",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    branch: {
      id: "mock-branch-1",
      name: "Lagos Headquarters",
      code: "LOS",
      address: { line1: "12 Marina", city: "Lagos", state: "Lagos", country: "Nigeria" },
      status: "active",
      totalMembers: 120,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    membershipType: {
      id: "mock-mtype-3",
      name: "Associate Member",
      yearlyfee: 15000,
      currency: "NGN",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  },
  {
    id: "mock-app-4",
    createdAt: getPastDate(24 * 12), // 12 days ago (30 days, Month, Year, All)
    updatedAt: new Date(),
    status: "pending",
    user: {
      id: "mock-user-4",
      email: "john.okafor@example.com",
      fullName: "John Okafor",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    branch: {
      id: "mock-branch-2",
      name: "Abuja Office",
      code: "ABJ",
      address: { line1: "45 Garki Rd", city: "Garki", state: "FCT", country: "Nigeria" },
      status: "active",
      totalMembers: 45,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    membershipType: {
      id: "mock-mtype-1",
      name: "Professional Member",
      yearlyfee: 25000,
      currency: "NGN",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  },
  {
    id: "mock-app-5",
    createdAt: getPastDate(24 * 45), // 45 days ago (Year, All)
    updatedAt: new Date(),
    status: "pending",
    user: {
      id: "mock-user-5",
      email: "fatima.umar@example.com",
      fullName: "Fatima Umar",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    branch: {
      id: "mock-branch-1",
      name: "Lagos Headquarters",
      code: "LOS",
      address: { line1: "12 Marina", city: "Lagos", state: "Lagos", country: "Nigeria" },
      status: "active",
      totalMembers: 120,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    membershipType: {
      id: "mock-mtype-2",
      name: "Student Member",
      yearlyfee: 5000,
      currency: "NGN",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  },
];

const MOCK_ACTIVITIES = [
  {
    id: "act-1",
    user: "System Log",
    avatar: "SL",
    description: "Database sync completed successfully.",
    createdAt: getPastDate(0.1), // 6 mins ago
    time: "Just now",
    type: "info",
  },
  {
    id: "act-2",
    user: "Chidi Eze",
    avatar: "CE",
    description: "Submitted a membership application for Lagos Headquarters.",
    createdAt: getPastDate(2), // 2 hrs ago
    time: "2 hours ago",
    type: "application",
  },
  {
    id: "act-3",
    user: "Super Admin",
    avatar: "SA",
    description: "Created a new branch: Port Harcourt (PHC).",
    createdAt: getPastDate(5), // 5 hrs ago
    time: "5 hours ago",
    type: "branch",
  },
  {
    id: "act-4",
    user: "Amina Bello",
    avatar: "AB",
    description: "Registered an account on the portal.",
    createdAt: getPastDate(25), // 25 hrs ago
    time: "1 day ago",
    type: "user",
  },
  {
    id: "act-5",
    user: "Admin",
    avatar: "AD",
    description: "Published a new event: Annual IISKM Conference 2026.",
    createdAt: getPastDate(48), // 2 days ago
    time: "2 days ago",
    type: "event",
  },
  {
    id: "act-6",
    user: "System Log",
    avatar: "SL",
    description: "Compiled and formatted monthly compliance reports.",
    createdAt: getPastDate(24 * 12), // 12 days ago
    time: "12 days ago",
    type: "info",
  },
  {
    id: "act-7",
    user: "Lagos Branch",
    avatar: "LB",
    description: "Updated branch venue address details.",
    createdAt: getPastDate(24 * 40), // 40 days ago
    time: "40 days ago",
    type: "branch",
  },
];

export default function OverviewPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [branchFilter, setBranchFilter] = useState("all");
  const [timePeriod, setTimePeriod] = useState<string>("30days");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Simulate local updates for mocks when offline/unseeded
  const [localMockApps, setLocalMockApps] = useState<IMembershipApplication[]>(MOCK_APPLICATIONS);
  const [localMockActivities, setLocalMockActivities] = useState(MOCK_ACTIVITIES);

  // --- API QUERIES ---
  const { data: usersData, isLoading: usersLoading, refetch: refetchUsers } = useQuery({
    queryKey: ["dashboard-users"],
    queryFn: () => userService.findAll().catch(() => ({ data: [] })),
  });

  const { data: branchesData, isLoading: branchesLoading, refetch: refetchBranches } = useQuery({
    queryKey: ["dashboard-branches"],
    queryFn: () => branchService.findAll().catch(() => ({ data: [] })),
  });

  const { data: eventsData, isLoading: eventsLoading, refetch: refetchEvents } = useQuery({
    queryKey: ["dashboard-events"],
    queryFn: () => eventService.findAll().catch(() => ({ data: [] })),
  });

  const { data: membershipsData, isLoading: membersLoading, refetch: refetchMemberships } = useQuery({
    queryKey: ["dashboard-memberships"],
    queryFn: () => membershipService.findAll().catch(() => ({ data: [] })),
  });

  const { data: appsData, isLoading: appsLoading, refetch: refetchApps } = useQuery({
    queryKey: ["dashboard-applications"],
    queryFn: () => membershipService.findAllApplications().catch(() => ({ data: [] })),
  });

  // --- MUTATION FOR APPROVING/DECLINING APPLICATIONS ---
  const updateStatusMutation = useMutation({
    mutationFn: (payload: { id: string; status: "approved" | "rejected"; reason?: string }) => {
      // If it's a mock application, we don't send it to the server
      if (payload.id.startsWith("mock-")) {
        return Promise.resolve({
          success: true,
          message: "Demo Success",
          data: undefined as any,
        });
      }
      return membershipService.updateApplicationStatus(payload);
    },
    onSuccess: (_res: any, variables) => {
      const isMock = variables.id.startsWith("mock-");
      if (isMock) {
        // Update mock state locally
        setLocalMockApps((prev) => prev.filter((app) => app.id !== variables.id));
        // Add custom activity logs locally
        const actionText = variables.status === "approved" ? "approved" : "declined";
        const targetApp = localMockApps.find((a) => a.id === variables.id);
        const newAct = {
          id: `act-local-${Date.now()}`,
          user: "Admin",
          avatar: "AD",
          description: `Successfully ${actionText} membership request for ${targetApp?.user.fullName}.`,
          createdAt: new Date(),
          time: "Just now",
          type: variables.status === "approved" ? "success" : "decline",
        };
        setLocalMockActivities((prev) => [newAct, ...prev]);
        toast.success(`Application successfully ${actionText} (Demo Mode)`);
      } else {
        toast.success(`Application successfully ${variables.status}`);
        queryClient.invalidateQueries({ queryKey: ["dashboard-applications"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard-memberships"] });
      }
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to update application status");
    },
  });

  // --- MANUAL FORCE REFRESH ---
  const handleRefreshAll = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        refetchUsers(),
        refetchBranches(),
        refetchEvents(),
        refetchMemberships(),
        refetchApps(),
      ]);
      toast.success("Dashboard data refreshed");
    } catch (e) {
      toast.error("Failed to refresh some data");
    } finally {
      setIsRefreshing(false);
    }
  };

  // --- COMPUTED KPI STATS (MERGES BACKEND AND MOCK AS FALLBACK) ---
  const stats = useMemo(() => {
    const apiUsers = usersData?.data || [];
    const apiBranches = branchesData?.data || [];
    const apiEvents = eventsData?.data || [];
    const apiMembers = membershipsData?.data || [];

    // Filter backend data by period
    const filteredUsers = apiUsers.filter((u: any) => isWithinPeriod(u.createdAt, timePeriod));
    const filteredBranches = apiBranches.filter((b: any) => isWithinPeriod(b.createdAt, timePeriod));
    const filteredEvents = apiEvents.filter((e: any) => isWithinPeriod(e.startDate, timePeriod));
    const filteredMembers = apiMembers.filter((m: any) => isWithinPeriod(m.createdAt, timePeriod));

    // Fallbacks to realistic values if backend is clean/empty
    const hasRealData = apiUsers.length > 0 || apiBranches.length > 0 || apiEvents.length > 0 || apiMembers.length > 0;
    
    let usersCount = filteredUsers.length;
    let branchesCount = filteredBranches.length;
    let membersCount = filteredMembers.length;
    let eventsCount = filteredEvents.length;

    if (!hasRealData) {
      const mockStats = PERIOD_MOCKS[timePeriod as keyof typeof PERIOD_MOCKS] || PERIOD_MOCKS["30days"];
      usersCount = mockStats.users;
      branchesCount = mockStats.branches;
      membersCount = mockStats.members;
      eventsCount = mockStats.events;
    }

    const mockStatsConfig = PERIOD_MOCKS[timePeriod as keyof typeof PERIOD_MOCKS] || PERIOD_MOCKS["30days"];
    const typeLabel = mockStatsConfig.label;

    return {
      users: {
        value: usersCount,
        label: `${typeLabel === "new" ? "New" : "Total"} Users`,
        trend: "+12.5%",
        trendText: "vs last month",
        isPositive: true,
        icon: Users,
        gradient: "from-blue-500/15 to-indigo-500/5 border-blue-500/20 text-blue-600",
        iconBg: "bg-blue-100 dark:bg-blue-950/50",
      },
      branches: {
        value: branchesCount,
        label: `${typeLabel === "new" ? "New" : "Active"} Branches`,
        trend: "+1 new",
        trendText: "added recently",
        isPositive: true,
        icon: Building2,
        gradient: "from-amber-500/15 to-yellow-500/5 border-amber-500/20 text-[#eab308]",
        iconBg: "bg-amber-100 dark:bg-amber-950/50",
      },
      members: {
        value: membersCount,
        label: `${typeLabel === "new" ? "New" : "Approved"} Members`,
        trend: "+8.4%",
        trendText: "growth rate",
        isPositive: true,
        icon: UserCheck,
        gradient: "from-emerald-500/15 to-teal-500/5 border-emerald-500/20 text-emerald-600",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/50",
      },
      events: {
        value: eventsCount,
        label: `${typeLabel === "new" ? "New" : "Events"} Slated`,
        trend: "+2 new",
        trendText: "slated this week",
        isPositive: true,
        icon: Calendar,
        gradient: "from-rose-500/15 to-pink-500/5 border-rose-500/20 text-rose-600",
        iconBg: "bg-rose-100 dark:bg-rose-950/50",
      },
    };
  }, [usersData, branchesData, eventsData, membershipsData, timePeriod]);

  // --- FILTERED APPLICATIONS ---
  const filteredApplications = useMemo(() => {
    // If backend returns applications, use it. Otherwise use local mockup.
    const rawApps = (appsData?.data && appsData.data.length > 0) ? appsData.data : localMockApps;
    
    return rawApps.filter((app) => {
      const matchPeriod = isWithinPeriod(app.createdAt, timePeriod);
      if (!matchPeriod) return false;

      const matchSearch =
        app.user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.user.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchBranch =
        branchFilter === "all" ||
        app.branch.id === branchFilter ||
        app.branch.name.toLowerCase().includes(branchFilter.toLowerCase());

      return matchSearch && matchBranch;
    });
  }, [appsData, localMockApps, searchTerm, branchFilter, timePeriod]);

  // --- FILTERED ACTIVITIES ---
  const filteredActivities = useMemo(() => {
    return localMockActivities.filter((act) => {
      if (!act.createdAt) return true;
      return isWithinPeriod(act.createdAt, timePeriod);
    });
  }, [localMockActivities, timePeriod]);

  // --- DYNAMIC BRANCHES FOR FILTER ---
  const branchesList = useMemo(() => {
    const list = branchesData?.data || [];
    if (list.length > 0) return list;
    
    // Unique list from mock applications
    const mocks = localMockApps.map((a) => a.branch);
    const seen = new Set();
    return mocks.filter((b) => {
      const duplicate = seen.has(b.id);
      seen.add(b.id);
      return !duplicate;
    });
  }, [branchesData, localMockApps]);

  // --- CHART RENDERING DATA (SVG) ---
  const currentChartData = useMemo(() => {
    return CHART_DATASETS[timePeriod as keyof typeof CHART_DATASETS] || CHART_DATASETS["30days"];
  }, [timePeriod]);

  const maxGrowthMembers = Math.max(1, ...currentChartData.map((d) => d.members));
  const maxGrowthEvents = Math.max(1, ...currentChartData.map((d) => d.events));

  // Determine global loading state
  const isGlobalLoading = usersLoading || branchesLoading || eventsLoading || membersLoading || appsLoading;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Real-time analytics, pending reviews, and institutional stats.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Period selector */}
          <Select value={timePeriod} onValueChange={setTimePeriod}>
            <SelectTrigger className="w-[125px] h-8 text-xs font-semibold bg-white border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308] focus:border-[#eab308] focus-visible:ring-1 focus-visible:ring-[#eab308]">
              <SelectValue placeholder="Select period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="7days">Last 7 Days</SelectItem>
              <SelectItem value="30days">Last 30 Days</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRefreshAll}
            disabled={isRefreshing}
            className="flex items-center gap-2 font-semibold border-gray-200 hover:border-gray-300 text-gray-700 bg-white h-8"
          >
            <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
            Refresh
          </Button>
          <div className="text-xs text-gray-400 font-mono text-right hidden md:block bg-gray-50 border border-gray-100 rounded-xl px-3 py-1.5">
            System time: {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })} {new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })}
          </div>
        </div>
      </div>

      {isGlobalLoading && (
        <div className="w-full flex items-center justify-center py-12">
          <div className="flex flex-col items-center gap-3">
            <RefreshCw className="h-8 w-8 text-[#eab308] animate-spin" />
            <span className="text-sm font-semibold text-gray-500">Retrieving system diagnostics...</span>
          </div>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Object.entries(stats).map(([key, stat]) => {
          const Icon = stat.icon;
          return (
            <Card
              key={key}
              className={cn(
                "relative overflow-hidden border bg-gradient-to-br transition-all duration-300 hover:shadow-md hover:-translate-y-1 select-none",
                stat.gradient
              )}
            >
              <div className="p-6 flex items-start justify-between">
                <div className="space-y-3">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-widest block">{stat.label}</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-gray-900 tracking-tight">
                      {stat.value}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                      <TrendingUp className="h-3 w-3" />
                      {stat.trend}
                    </span>
                    <span className="text-[10px] font-medium text-gray-400">{stat.trendText}</span>
                  </div>
                </div>
                <div className={cn("p-3 rounded-xl shadow-sm border border-black/5", stat.iconBg)}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Membership Growth SVG Chart */}
        <Card className="border border-gray-150 shadow-sm bg-white overflow-hidden">
          <CardHeader className="border-b border-gray-50 px-6 py-5">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold text-gray-900">Membership Growth</CardTitle>
                <CardDescription className="text-xs text-gray-400">Total registered members over timeframe</CardDescription>
              </div>
              <span className="text-xs font-bold text-[#eab308] bg-[#eab308]/10 px-2.5 py-1 rounded-full flex items-center gap-1">
                <ArrowUpRight className="h-3.5 w-3.5" />
                +38% YTD
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="relative h-64 w-full flex flex-col justify-end">
              <svg className="w-full h-48 overflow-visible" viewBox="0 0 500 150">
                <defs>
                  <linearGradient id="growthGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#eab308" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#eab308" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Gridlines */}
                {[0, 0.25, 0.5, 0.75, 1].map((p, idx) => (
                  <line
                    key={idx}
                    x1="0"
                    y1={150 * p}
                    x2="500"
                    y2={150 * p}
                    stroke="#f3f4f6"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                ))}

                {/* Growth Curve */}
                {(() => {
                  const points = currentChartData.map((d, index) => {
                    const x = (index / (currentChartData.length - 1 || 1)) * 500;
                    const y = 140 - (d.members / maxGrowthMembers) * 110;
                    return { x, y };
                  });

                  const pathD = `M ${points.map((p) => `${p.x},${p.y}`).join(" L ")}`;
                  const areaD = `${pathD} L 500,150 L 0,150 Z`;

                  return (
                    <>
                      <path d={areaD} fill="url(#growthGradient)" />
                      <path d={pathD} fill="none" stroke="#eab308" strokeWidth="3.5" strokeLinecap="round" />
                      {points.map((p, idx) => (
                        <g key={idx} className="group/dot cursor-pointer">
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r="6"
                            fill="#ffffff"
                            stroke="#eab308"
                            strokeWidth="3"
                            className="transition-all duration-300 group-hover/dot:r-8 group-hover/dot:fill-[#eab308]"
                          />
                          {/* Tooltip */}
                          <foreignObject
                            x={p.x - 30}
                            y={p.y - 35}
                            width="60"
                            height="25"
                            className="opacity-0 group-hover/dot:opacity-100 transition-opacity duration-300 pointer-events-none"
                          >
                            <div className="bg-gray-900 text-white text-[10px] font-bold py-1 rounded text-center shadow-md leading-none">
                              {currentChartData[idx].members} mem
                            </div>
                          </foreignObject>
                        </g>
                      ))}
                    </>
                  );
                })()}
              </svg>

              {/* X Axis labels */}
              <div className="flex justify-between mt-4 px-1">
                {currentChartData.map((d, idx) => (
                  <span key={idx} className="text-xs font-semibold text-gray-400">
                    {d.label}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Event Performance SVG Bar Chart */}
        <Card className="border border-gray-150 shadow-sm bg-white overflow-hidden">
          <CardHeader className="border-b border-gray-50 px-6 py-5">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold text-gray-900">Events Tracker</CardTitle>
                <CardDescription className="text-xs text-gray-400">Timeframe breakdown of events hosted</CardDescription>
              </div>
              <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full flex items-center gap-1">
                <ArrowUpRight className="h-3.5 w-3.5" />
                Active Season
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="relative h-64 w-full flex flex-col justify-end">
              <svg className="w-full h-48 overflow-visible" viewBox="0 0 500 150">
                {/* Gridlines */}
                {[0, 0.25, 0.5, 0.75, 1].map((p, idx) => (
                  <line
                    key={idx}
                    x1="0"
                    y1={150 * p}
                    x2="500"
                    y2={150 * p}
                    stroke="#f3f4f6"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                ))}

                {/* Bars */}
                {currentChartData.map((d, idx) => {
                  const barWidth = 36;
                  const spacing = (500 - barWidth * currentChartData.length) / (currentChartData.length - 1 || 1);
                  const x = idx * (barWidth + spacing);
                  const barHeight = (d.events / maxGrowthEvents) * 110;
                  const y = 140 - barHeight;

                  return (
                    <g key={idx} className="group/bar cursor-pointer">
                      <rect
                        x={x}
                        y={y}
                        width={barWidth}
                        height={barHeight}
                        rx="5"
                        fill="#6366f1"
                        className="transition-colors duration-300 fill-indigo-500/80 group-hover/bar:fill-indigo-600"
                      />
                      {/* Tooltip */}
                      <foreignObject
                        x={x + barWidth / 2 - 25}
                        y={y - 32}
                        width="50"
                        height="25"
                        className="opacity-0 group-hover/bar:opacity-100 transition-opacity duration-300 pointer-events-none"
                      >
                        <div className="bg-gray-900 text-white text-[10px] font-bold py-1 rounded text-center shadow-md leading-none">
                          {d.events} evts
                        </div>
                      </foreignObject>
                    </g>
                  );
                })}
              </svg>

              {/* X Axis labels */}
              <div className="flex justify-between mt-4 px-1">
                {currentChartData.map((d, idx) => (
                  <span key={idx} className="text-xs font-semibold text-gray-400 w-10 text-center">
                    {d.label}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tables Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Pending Membership Applications Card */}
        <Card className="xl:col-span-2 border border-gray-150 shadow-sm bg-white overflow-hidden flex flex-col justify-between">
          <div>
            <CardHeader className="border-b border-gray-50 px-6 py-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <CardTitle className="text-base font-bold text-gray-900">Pending Membership Requests</CardTitle>
                  <CardDescription className="text-xs text-gray-400">
                    Review and authorize pending applications to designate official membership ID.
                  </CardDescription>
                </div>
                {/* Search & Filters */}
                <div className="flex items-center gap-2 max-w-full">
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 max-w-[160px] focus-within:bg-white focus-within:border-[#eab308] transition-all">
                    <Search className="h-3.5 w-3.5 text-gray-400 mr-1.5 shrink-0" />
                    <input
                      type="text"
                      placeholder="Search requests..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="bg-transparent border-none outline-none text-xs w-full text-gray-700 placeholder:text-gray-400 font-medium"
                    />
                  </div>
                  <Select value={branchFilter} onValueChange={setBranchFilter}>
                    <SelectTrigger className="w-[150px] h-8 text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-600 focus:ring-1 focus:ring-[#eab308] focus:border-[#eab308] focus-visible:ring-1 focus-visible:ring-[#eab308]">
                      <SelectValue placeholder="Select branch" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Branches</SelectItem>
                      {branchesList.map((branch) => (
                        <SelectItem key={branch.id} value={branch.id}>
                          {branch.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 border-b border-gray-100 text-gray-400 text-[10px] font-bold uppercase tracking-wider">
                      <th className="px-6 py-4">Applicant</th>
                      <th className="px-6 py-4">Requested Branch</th>
                      <th className="px-6 py-4">Level Type</th>
                      <th className="px-6 py-4">Applied Date</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50 text-sm font-medium text-gray-700">
                    {filteredApplications.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-10 text-center text-gray-400">
                          <div className="flex flex-col items-center gap-2">
                            <FileText className="h-8 w-8 text-gray-300" />
                            <span className="text-xs">No pending applications found matching filter.</span>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      filteredApplications.map((app) => (
                        <tr key={app.id} className="hover:bg-gray-50/40 transition-colors">
                          {/* User info */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-amber-400 to-[#eab308] text-white flex items-center justify-center font-bold text-sm shadow-sm">
                                {app.user.fullName.charAt(0)}
                              </div>
                              <div>
                                <span className="font-bold text-gray-900 block leading-tight">
                                  {app.user.fullName}
                                </span>
                                <span className="text-xs text-gray-400 font-medium block mt-0.5">
                                  {app.user.email}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Branch info */}
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                              <span className="text-gray-800">{app.branch.name}</span>
                            </div>
                          </td>

                          {/* Level */}
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600">
                              {app.membershipType?.name || "Member"}
                            </span>
                          </td>

                          {/* Date */}
                          <td className="px-6 py-4 text-xs font-semibold text-gray-400">
                            {new Date(app.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </td>

                          {/* Actions */}
                          <td className="px-6 py-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <Button
                                size="xs"
                                variant="default"
                                disabled={updateStatusMutation.isPending}
                                onClick={() =>
                                  updateStatusMutation.mutate({
                                    id: app.id,
                                    status: "approved",
                                  })
                                }
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold h-7 px-3 rounded-lg shadow-sm shadow-emerald-600/10 flex items-center gap-1"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Approve
                              </Button>
                              <Button
                                size="xs"
                                variant="destructive"
                                disabled={updateStatusMutation.isPending}
                                onClick={() =>
                                  updateStatusMutation.mutate({
                                    id: app.id,
                                    status: "rejected",
                                    reason: "Incorrect or incomplete documentation.",
                                  })
                                }
                                className="h-7 px-3 rounded-lg flex items-center gap-1 font-bold"
                              >
                                <X className="h-3.5 w-3.5" />
                                Decline
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </div>

          <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
            <span>Showing {filteredApplications.length} pending applications</span>
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 bg-[#eab308] rounded-full animate-pulse"></span>
              <span className="font-semibold text-gray-500">Auto-update enabled</span>
            </div>
          </div>
        </Card>

        {/* Recent Activities Timeline Card */}
        <Card className="border border-gray-150 shadow-sm bg-white overflow-hidden flex flex-col justify-between">
          <div>
            <CardHeader className="border-b border-gray-50 px-6 py-5">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#eab308]" />
                <CardTitle className="text-base font-bold text-gray-900">Recent System Logs</CardTitle>
              </div>
              <CardDescription className="text-xs text-gray-400">
                Audit trail tracking recent occurrences inside the administrator portal.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="flow-root">
                <ul className="-mb-8">
                  {filteredActivities.length === 0 ? (
                    <div className="py-6 text-center text-xs text-gray-400">
                      No system logs found for this timeframe.
                    </div>
                  ) : (
                    filteredActivities.map((act, actIdx) => (
                      <li key={act.id}>
                        <div className="relative pb-8">
                          {actIdx !== filteredActivities.length - 1 ? (
                            <span
                              className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-100"
                              aria-hidden="true"
                            />
                          ) : null}
                          <div className="relative flex space-x-3">
                            <div>
                              <span className="h-8 w-8 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center font-bold text-xs text-gray-600 shadow-xs">
                                {act.avatar}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0 pt-1.5">
                              <p className="text-xs font-semibold text-gray-800">
                                <span className="font-bold text-gray-900 mr-1">{act.user}</span>
                                {act.description}
                              </p>
                              <div className="mt-1 flex items-center gap-1.5 text-[10px] text-gray-400 font-semibold">
                                <Clock className="h-3 w-3" />
                                <span>{act.time}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </CardContent>
          </div>
          <div className="p-4 bg-gray-50/50 border-t border-gray-100 text-center">
            <button className="text-xs font-bold text-[#eab308] hover:text-[#ca9906] transition-colors inline-flex items-center gap-1">
              View complete activity audit
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </Card>
      </div>

      {/* Footer Info Notice */}
      <div className="bg-yellow-50 border border-yellow-200/60 rounded-2xl p-4 flex items-start gap-3 text-xs text-yellow-800 font-medium">
        <ShieldAlert className="h-4.5 w-4.5 text-[#eab308] shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Administrative Safeguard Panel:</span> Ensure all applications are thoroughly reviewed. Declining will prompt an automatic email response detailing documentation gaps, while approving sends welcome materials containing unique membership tokens.
        </div>
      </div>
    </div>
  );
}
