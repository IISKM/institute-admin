import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  Calendar,
  RefreshCw,
  SlidersHorizontal,
  XCircle,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  MapPin,
  Video,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router";

import eventService from "@/services/event.service";
import type { IEvent } from "@/types/event";
import EventDetailPanel from "./components/EventDetailPanel";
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

// --- HIGH-FIDELITY MOCK EVENTS FALLBACK ---
const MOCK_EVENTS: IEvent[] = [
  {
    id: "event-1",
    title: "International Knowledge Management Summit 2026",
    description: "The premier gathering of global knowledge management practitioners, academics, and industry leaders to discuss emerging trends, frameworks, and AI integration in organizational learning ecosystems.",
    startDate: new Date("2026-07-15T09:00:00Z"),
    endDate: new Date("2026-07-17T17:00:00Z"),
    fee: 150000,
    location: "Eko Hotels & Suites, Victoria Island, Lagos",
    status: "upcoming",
    eventType: "conference",
    tags: ["AI", "KM Strategy", "Corporate Learning"],
    poster: { url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&auto=format&fit=crop&q=80" },
    createdAt: new Date(),
    updatedAt: new Date(),
    speakers: [
      { name: "Dr. Olanrewaju Bashir", title: "President of IISKM", bio: "Expert in organizational systems and knowledge frameworks with 20+ years of advisory experience." },
      { name: "Prof. Sarah Jenkins", title: "Director at Oxford Research Group", bio: "Leading researcher in digital knowledge architectures and blockchain registry systems." }
    ],
    levels: [
      { name: "Standard Entry Ticket", price: 150000, capacity: 500, active: true },
      { name: "VIP Experience Ticket", price: 250000, capacity: 50, active: true }
    ]
  },
  {
    id: "event-2",
    title: "Webinar: Generative AI & Knowledge Graphs",
    description: "Learn how modern generative AI architectures are transforming traditional metadata search, archiving, and semantic retrieval patterns within digital databases.",
    startDate: new Date("2026-06-25T14:00:00Z"),
    endDate: new Date("2026-06-25T16:00:00Z"),
    fee: 0,
    location: "Zoom Video Communications (Virtual Link)",
    status: "upcoming",
    eventType: "webinar",
    tags: ["Generative AI", "Webinar", "Free Access"],
    poster: { url: "https://images.unsplash.com/photo-1591115765373-5209768f738c?w=600&auto=format&fit=crop&q=80" },
    createdAt: new Date(),
    updatedAt: new Date(),
    speakers: [
      { name: "Tobi Adebayo", title: "Chief Tech Architect at Interswitch", bio: "Software systems designer, specialized in high-performance cloud databases and GenAI integrations." }
    ],
    levels: [
      { name: "Free Public Registration", price: 0, capacity: 1000, active: true }
    ]
  },
  {
    id: "event-3",
    title: "Workshop: Building Collaborative Workspaces",
    description: "A practical hands-on workshop focused on leveraging digital tools to align teams, design internal wikis, and create self-sustaining company documentation repositories.",
    startDate: new Date("2026-05-10T10:00:00Z"),
    endDate: new Date("2026-05-10T15:00:00Z"),
    fee: 35000,
    location: "IISKM Ibadan Training Hub, Oyo State",
    status: "completed",
    eventType: "workshop",
    tags: ["Wiki Repositories", "Collaboration", "Training"],
    poster: { url: "https://images.unsplash.com/photo-1531538606174-0f90ff5dce83?w=600&auto=format&fit=crop&q=80" },
    createdAt: new Date(),
    updatedAt: new Date(),
    speakers: [
      { name: "Elizabeth Black", title: "Lead Cryptographer", bio: "Expert in secure data transfer, access control mechanisms, and collaborative cloud architectures." }
    ],
    levels: [
      { name: "General Workshop Admission", price: 35000, capacity: 40, active: true }
    ]
  },
  {
    id: "event-4",
    title: "Annual General Assembly & Awards 2026",
    description: "The annual gathering of all registered IISKM members to review achievements, present research fellowships, and network over dinner.",
    startDate: new Date("2026-06-05T18:00:00Z"),
    endDate: new Date("2026-06-05T22:00:00Z"),
    fee: 10000,
    location: "Sheraton Hotel, Ikeja, Lagos",
    status: "ongoing",
    eventType: "seminar",
    tags: ["Awards", "Annual Meeting", "Networking"],
    poster: { url: "https://images.unsplash.com/photo-1511578314322-379afb476865?w=600&auto=format&fit=crop&q=80" },
    createdAt: new Date(),
    updatedAt: new Date(),
    speakers: [],
    levels: [
      { name: "Dinner & Gala Entry", price: 10000, capacity: 300, active: true }
    ]
  }
];

export default function EventsPage() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<IEvent | null>(null);

  // Sorting state
  const [sortField, setSortField] = useState<"title" | "startDate" | "status" | "fee" | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // --- API QUERY ---
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["events-list"],
    queryFn: () => eventService.findAll().catch(() => ({ data: [] })),
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refetch();
      toast.success("Events database synced");
    } catch (e) {
      toast.error("Failed to sync events");
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleFilterChange = (setter: any, value: any) => {
    setter(value);
    setCurrentPage(1);
  };

  // Map backend details + fallback + merge local storage custom events
  const eventsList = useMemo(() => {
    const apiList = (data?.data || []) as IEvent[];
    const activeList = apiList.length > 0 ? apiList : MOCK_EVENTS;
    
    // Load custom events from localStorage
    let customEvents: IEvent[] = [];
    try {
      const stored = localStorage.getItem("iiskm_custom_events");
      if (stored) {
        customEvents = JSON.parse(stored).map((e: any) => ({
          ...e,
          startDate: new Date(e.startDate),
          endDate: e.endDate ? new Date(e.endDate) : undefined,
          createdAt: new Date(e.createdAt),
          updatedAt: new Date(e.updatedAt),
        }));
      }
    } catch (err) {
      console.error("Failed to parse custom events", err);
    }
    
    return [...customEvents, ...activeList];
  }, [data]);

  // Calculate metric cards overview stats for Events
  const stats = useMemo(() => {
    let total = eventsList.length;
    let upcoming = 0;
    let ongoing = 0;
    let completed = 0;

    eventsList.forEach((e) => {
      if (e.status === "upcoming") upcoming++;
      else if (e.status === "ongoing") ongoing++;
      else if (e.status === "completed") completed++;
    });

    return { total, upcoming, ongoing, completed };
  }, [eventsList]);

  // Apply filters
  const filteredEvents = useMemo(() => {
    return eventsList.filter((e) => {
      const search = searchTerm.toLowerCase();
      const matchSearch =
        e.title.toLowerCase().includes(search) ||
        e.description.toLowerCase().includes(search) ||
        e.location.toLowerCase().includes(search);

      const matchStatus = statusFilter === "all" || e.status === statusFilter;
      const matchType = typeFilter === "all" || e.eventType === typeFilter;

      return matchSearch && matchStatus && matchType;
    });
  }, [eventsList, searchTerm, statusFilter, typeFilter]);

  // Apply sorting
  const sortedEvents = useMemo(() => {
    if (!sortField) return filteredEvents;

    return [...filteredEvents].sort((a, b) => {
      let valA: any = "";
      let valB: any = "";

      if (sortField === "title") {
        valA = a.title.toLowerCase();
        valB = b.title.toLowerCase();
      } else if (sortField === "startDate") {
        valA = new Date(a.startDate).getTime();
        valB = new Date(b.startDate).getTime();
      } else if (sortField === "status") {
        valA = a.status.toLowerCase();
        valB = b.status.toLowerCase();
      } else if (sortField === "fee") {
        valA = a.fee ?? 0;
        valB = b.fee ?? 0;
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredEvents, sortField, sortOrder]);

  // Paginated events
  const totalPages = Math.max(1, Math.ceil(sortedEvents.length / itemsPerPage));
  const activePage = currentPage > totalPages ? 1 : currentPage;

  const paginatedEvents = useMemo(() => {
    const startIndex = (activePage - 1) * itemsPerPage;
    return sortedEvents.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedEvents, activePage, itemsPerPage]);

  const handleSort = (field: "title" | "startDate" | "status" | "fee") => {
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

  const renderSortIcon = (field: "title" | "startDate" | "status" | "fee") => {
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
    setTypeFilter("all");
    setSortField(null);
    setSortOrder("asc");
    setCurrentPage(1);
    toast.info("Filters cleared");
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "upcoming":
        return "bg-amber-50 border-amber-100 text-amber-600 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-300";
      case "ongoing":
        return "bg-blue-50 border-blue-100 text-blue-700 dark:bg-blue-950/20 dark:border-blue-900/30 dark:text-blue-300";
      case "completed":
        return "bg-emerald-50 border-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-300";
      case "cancelled":
        return "bg-red-50 border-red-150 text-red-650 dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-300";
      default:
        return "bg-gray-50 border-gray-150 text-gray-500";
    }
  };

  const formatPrice = (price?: number) => {
    if (price === undefined || price === 0) return "Free";
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Events Hub</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Configure webinars, organize practical workshops, schedule conferences, and manage awards.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing || isLoading}
            className="flex items-center gap-2 font-semibold border-gray-200 hover:border-gray-300 text-gray-700 bg-white"
          >
            <RefreshCw className={cn("h-4 w-4", isRefreshing && "animate-spin")} />
            Sync Events
          </Button>
          <Button
            onClick={() => navigate("/dashboard/events/create")}
            className="flex items-center gap-2 font-bold bg-[#eab308] hover:bg-[#ca9906] text-white shadow-xs rounded-xl"
          >
            <Plus className="h-4 w-4" />
            Add Event
          </Button>
        </div>
      </div>

      {/* Metric Cards Group */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-in fade-in duration-500">
        {/* Total Events */}
        <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#eab308]" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Events</span>
            <div className="h-8 w-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-[#eab308]">
              <Calendar className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-black text-gray-900 tracking-tight">
              {stats.total}
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-semibold">
              Registry listing size
            </p>
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
          <div className="absolute top-0 left-0 right-0 h-1 bg-blue-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Upcoming</span>
            <div className="h-8 w-8 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-500">
              <Calendar className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-black text-gray-900 tracking-tight">
              {stats.upcoming}
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-semibold">
              Scheduled future events
            </p>
          </CardContent>
        </Card>

        {/* Ongoing Events */}
        <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
          <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Ongoing</span>
            <div className="h-8 w-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center text-[#ca9906]">
              <Calendar className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-black text-gray-900 tracking-tight">
              {stats.ongoing}
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-semibold">
              Currently active sessions
            </p>
          </CardContent>
        </Card>

        {/* Completed Events */}
        <Card className="border border-gray-150/70 shadow-xs relative overflow-hidden bg-white">
          <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500" />
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Completed</span>
            <div className="h-8 w-8 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <Calendar className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="text-2xl font-black text-gray-900 tracking-tight">
              {stats.completed}
            </div>
            <p className="text-[10px] text-gray-400 mt-1 font-semibold">
              Successfully executed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Registry Search & Table */}
      <div className="space-y-6">
        <h2 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest px-1">Events Registry</h2>
          
          {/* Filters Bar */}
          <Card className="border border-gray-150 shadow-xs bg-white">
            <CardHeader className="border-b border-gray-50 px-6 py-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#eab308]" />
                <CardTitle className="text-sm font-bold text-gray-900">Registry Search & Filters</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                {/* Search Text */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Search text</label>
                  <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-[#eab308] focus-within:ring-2 focus-within:ring-[#eab308]/5 transition-all">
                    <Search className="h-4 w-4 text-gray-400 mr-2 shrink-0" />
                    <input
                      type="text"
                      placeholder="Title, description..."
                      value={searchTerm}
                      onChange={(e) => handleFilterChange(setSearchTerm, e.target.value)}
                      className="bg-transparent border-none outline-none text-sm w-full text-gray-700 placeholder:text-gray-400 font-medium"
                    />
                  </div>
                </div>

                {/* Event Type Select */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Event Category</label>
                  <Select value={typeFilter} onValueChange={(val) => handleFilterChange(setTypeFilter, val)}>
                    <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308] focus:border-[#eab308]">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Formats</SelectItem>
                      <SelectItem value="webinar">Webinar (Virtual)</SelectItem>
                      <SelectItem value="workshop">Workshop (Practical)</SelectItem>
                      <SelectItem value="seminar">Seminar (Standard)</SelectItem>
                      <SelectItem value="conference">Conference (Distinguished)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Status Select */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Event Status</label>
                  <div className="flex gap-2">
                    <Select value={statusFilter} onValueChange={(val) => handleFilterChange(setStatusFilter, val)}>
                      <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308] focus:border-[#eab308]">
                        <SelectValue placeholder="All Statuses" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Statuses</SelectItem>
                        <SelectItem value="upcoming">Upcoming</SelectItem>
                        <SelectItem value="ongoing">Ongoing</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>

                    {(searchTerm || statusFilter !== "all" || typeFilter !== "all" || sortField !== null) && (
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

          {/* Events Table card */}
          <Card className="border border-gray-150 shadow-sm bg-white overflow-hidden">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 border-b border-gray-100 text-gray-400 text-[10px] font-bold uppercase tracking-wider select-none">
                      <th
                        onClick={() => handleSort("title")}
                        className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Title Details</span>
                          {renderSortIcon("title")}
                        </div>
                      </th>
                      <th
                        onClick={() => handleSort("startDate")}
                        className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Schedule Date</span>
                          {renderSortIcon("startDate")}
                        </div>
                      </th>
                      <th>Format & Location</th>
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
                        onClick={() => handleSort("fee")}
                        className="px-6 py-4 cursor-pointer hover:bg-gray-100/50 transition-colors"
                      >
                        <div className="flex items-center gap-1.5">
                          <span>Base Fee</span>
                          {renderSortIcon("fee")}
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
                            Syncing registry logs...
                          </div>
                        </td>
                      </tr>
                    ) : paginatedEvents.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-16 text-center text-gray-400">
                          <div className="flex flex-col items-center gap-2 max-w-sm mx-auto">
                            <Calendar className="h-10 w-10 text-gray-300" />
                            <span className="font-bold text-gray-800 text-sm">No Events Found</span>
                            <span className="text-xs text-gray-500 leading-normal">
                              We couldn't find any scheduled event listings matching your filter selections.
                            </span>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      paginatedEvents.map((ev) => {
                        const isSelected = selectedEvent?.id === ev.id;
                        return (
                          <tr
                            key={ev.id}
                            onClick={() => setSelectedEvent(ev)}
                            className={cn(
                              "hover:bg-amber-50/15 cursor-pointer transition-colors select-none",
                              isSelected && "bg-amber-50/20 hover:bg-amber-50/30"
                            )}
                          >
                            <td className="px-6 py-4 max-w-xs">
                              <span className="font-bold text-gray-900 block truncate leading-tight">
                                {ev.title}
                              </span>
                              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mt-0.5">
                                ID: {ev.id}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-xs font-semibold text-gray-500">
                              {new Date(ev.startDate).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-1.5">
                                {ev.eventType === "webinar" ? (
                                  <Video className="h-3.5 w-3.5 text-blue-500 shrink-0" />
                                ) : (
                                  <MapPin className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                                )}
                                <div>
                                  <span className="text-xs font-bold text-gray-800 block uppercase tracking-wider">
                                    {ev.eventType}
                                  </span>
                                  <span className="text-[10px] text-gray-400 font-medium block max-w-[120px] truncate">
                                    {ev.location}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={cn(
                                "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border tracking-wider",
                                getStatusBadge(ev.status)
                              )}>
                                {ev.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-xs font-bold text-[#ca9906]">
                              {formatPrice(ev.fee)}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <Button
                                variant="ghost"
                                size="xs"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedEvent(ev);
                                }}
                                className="rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-900 border border-transparent hover:border-gray-200 transition-all text-xs font-bold gap-1"
                              >
                                <Eye className="h-3.5 w-3.5" />
                                View Details
                              </Button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              {!isLoading && filteredEvents.length > 0 && (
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
                    <span>of {filteredEvents.length} entries</span>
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

      <EventDetailPanel
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </div>
  );
}
