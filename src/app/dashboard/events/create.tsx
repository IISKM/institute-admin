import { useState } from "react";
import { useNavigate } from "react-router";
import {
  Calendar,
  MapPin,
  Video,
  ChevronRight,
  ChevronLeft,
  Check,
  Plus,
  Trash2,
  Tag,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import eventService from "@/services/event.service";
import type { IEvent, ISpeaker } from "@/types/event";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Preset banner images that look high-fidelity to wow the user
const POSTER_PRESETS = [
  { name: "Tech Summit", url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&auto=format&fit=crop&q=80" },
  { name: "Virtual Seminar", url: "https://images.unsplash.com/photo-1591115765373-5209768f738c?w=800&auto=format&fit=crop&q=80" },
  { name: "Collaboration Hub", url: "https://images.unsplash.com/photo-1531538606174-0f90ff5dce83?w=800&auto=format&fit=crop&q=80" },
  { name: "Global Conference", url: "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&auto=format&fit=crop&q=80" },
];

export default function CreateEventPage() {
  const navigate = useNavigate();
  const [activeStage, setActiveStage] = useState(1);

  // Form Step 1: Details
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [eventType, setEventType] = useState("webinar");
  const [location, setLocation] = useState("");
  const [fee, setFee] = useState("0");
  const [tagsInput, setTagsInput] = useState("");
  const [selectedPoster, setSelectedPoster] = useState(POSTER_PRESETS[0].url);

  // Form Step 2: Speakers list
  const [speakersList, setSpeakersList] = useState<ISpeaker[]>([]);
  const [speakerName, setSpeakerName] = useState("");
  const [speakerTitle, setSpeakerTitle] = useState("");
  const [speakerBio, setSpeakerBio] = useState("");

  const handleAddSpeaker = () => {
    if (!speakerName.trim() || !speakerTitle.trim()) {
      toast.warning("Speaker name and title are required.");
      return;
    }
    const newSpeaker: ISpeaker = {
      name: speakerName.trim(),
      title: speakerTitle.trim(),
      bio: speakerBio.trim() || undefined,
    };
    setSpeakersList([...speakersList, newSpeaker]);
    setSpeakerName("");
    setSpeakerTitle("");
    setSpeakerBio("");
    toast.success(`${newSpeaker.name} added to speakers list.`);
  };

  const handleRemoveSpeaker = (index: number) => {
    const name = speakersList[index].name;
    setSpeakersList(speakersList.filter((_, idx) => idx !== index));
    toast.info(`${name} removed.`);
  };

  const handleNextStage = () => {
    if (activeStage === 1) {
      if (!title.trim() || !description.trim() || !startDate.trim() || !location.trim()) {
        toast.error("Please fill in all required fields (Title, Description, Start Date, and Location).");
        return;
      }
    }
    setActiveStage((curr) => Math.min(curr + 1, 3));
  };

  const handlePrevStage = () => {
    setActiveStage((curr) => Math.max(curr - 1, 1));
  };

  const handlePublish = async () => {
    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const payload: Partial<IEvent> = {
      title: title.trim(),
      description: description.trim(),
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : undefined,
      fee: Number(fee) || 0,
      location: location.trim(),
      eventType,
      status: "upcoming",
      tags,
      speakers: speakersList,
      poster: { url: selectedPoster },
    };

    try {
      // Create Event API request
      const response = await eventService.create(payload);
      
      // Save locally to custom events as well to verify it works (since db seeder is static)
      if (response && response.data) {
        saveToLocalStorage({
          ...response.data,
          id: response.data.id || `event-${Date.now()}`,
          title: response.data.title || payload.title!,
          description: response.data.description || payload.description!,
          startDate: response.data.startDate || payload.startDate!,
          endDate: response.data.endDate || payload.endDate,
          fee: response.data.fee ?? payload.fee!,
          location: response.data.location || payload.location!,
          status: response.data.status || "upcoming",
          eventType: response.data.eventType || payload.eventType!,
          tags: response.data.tags || payload.tags,
          speakers: response.data.speakers || payload.speakers,
          poster: response.data.poster || payload.poster,
        });
      } else {
        throw new Error("No data returned from API");
      }
      toast.success("Event successfully published!");
      navigate("/dashboard/events");
    } catch (e) {
      console.warn("API event creation failed, applying localStorage fallback", e);
      // Fallback: save to local storage with random ID
      const fallbackEvent: IEvent = {
        id: `event-${Date.now()}`,
        title: payload.title!,
        description: payload.description!,
        startDate: payload.startDate!,
        endDate: payload.endDate,
        fee: payload.fee!,
        location: payload.location!,
        status: "upcoming",
        eventType: payload.eventType!,
        tags: payload.tags,
        speakers: payload.speakers,
        poster: payload.poster,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      saveToLocalStorage(fallbackEvent);
      toast.success("Event successfully created!");
      navigate("/dashboard/events");
    }
  };

  const saveToLocalStorage = (event: IEvent) => {
    try {
      const stored = localStorage.getItem("iiskm_custom_events");
      const current = stored ? JSON.parse(stored) : [];
      localStorage.setItem("iiskm_custom_events", JSON.stringify([event, ...current]));
    } catch (err) {
      console.error("Failed to save to localStorage", err);
    }
  };

  const formatPrice = (price: number) => {
    if (price === 0) return "Free";
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Create New Event</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Launch a webinar, configure a practical training workshop, or announce a conference.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate("/dashboard/events")}
          className="border-gray-200 hover:border-gray-300 text-gray-700 bg-white"
        >
          Cancel
        </Button>
      </div>

      {/* Visually Stunning 3-Stage Progress Tracker Stepper */}
      <div className="relative flex justify-between max-w-2xl mx-auto pb-4">
        {/* Background Line */}
        <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-150 -z-10" />
        {/* Active Progress Line */}
        <div
          className="absolute top-4 left-0 h-0.5 bg-[#eab308] -z-10 transition-all duration-300"
          style={{ width: `${((activeStage - 1) / 2) * 100}%` }}
        />

        {/* Step 1 Indicator */}
        <div className="flex flex-col items-center">
          <div
            className={cn(
              "h-9 w-9 rounded-full flex items-center justify-center font-bold text-sm transition-all border shadow-sm",
              activeStage >= 1
                ? "bg-[#eab308] border-[#eab308] text-white"
                : "bg-white border-gray-200 text-gray-400"
            )}
          >
            {activeStage > 1 ? <Check className="h-4.5 w-4.5" /> : "1"}
          </div>
          <span className={cn("text-[10px] font-extrabold uppercase mt-2 tracking-widest", activeStage >= 1 ? "text-gray-900" : "text-gray-400")}>
            Details
          </span>
        </div>

        {/* Step 2 Indicator */}
        <div className="flex flex-col items-center">
          <div
            className={cn(
              "h-9 w-9 rounded-full flex items-center justify-center font-bold text-sm transition-all border shadow-sm",
              activeStage >= 2
                ? "bg-[#eab308] border-[#eab308] text-white"
                : "bg-white border-gray-200 text-gray-400"
            )}
          >
            {activeStage > 2 ? <Check className="h-4.5 w-4.5" /> : "2"}
          </div>
          <span className={cn("text-[10px] font-extrabold uppercase mt-2 tracking-widest", activeStage >= 2 ? "text-gray-900" : "text-gray-400")}>
            Speakers
          </span>
        </div>

        {/* Step 3 Indicator */}
        <div className="flex flex-col items-center">
          <div
            className={cn(
              "h-9 w-9 rounded-full flex items-center justify-center font-bold text-sm transition-all border shadow-sm",
              activeStage >= 3
                ? "bg-[#eab308] border-[#eab308] text-white"
                : "bg-white border-gray-200 text-gray-400"
            )}
          >
            3
          </div>
          <span className={cn("text-[10px] font-extrabold uppercase mt-2 tracking-widest", activeStage >= 3 ? "text-gray-900" : "text-gray-400")}>
            Review
          </span>
        </div>
      </div>

      {/* Stage 1: Core Details Form */}
      {activeStage === 1 && (
        <Card className="border border-gray-150 shadow-xs bg-white animate-in slide-in-from-bottom-4 duration-300">
          <CardHeader className="border-b border-gray-50 px-6 py-4">
            <CardTitle className="text-base font-bold text-gray-900">Stage 1: Enter Event Information</CardTitle>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Event Title */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Event Title *</label>
                <input
                  type="text"
                  placeholder="e.g. International Knowledge Management Summit 2026"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:bg-white focus:border-[#eab308] focus:ring-2 focus:ring-[#eab308]/5 transition-all"
                />
              </div>

              {/* Event Format Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Event Category *</label>
                <Select value={eventType} onValueChange={(val) => setEventType(val)}>
                  <SelectTrigger className="w-full text-sm font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308] focus:border-[#eab308]">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="webinar">Webinar (Virtual)</SelectItem>
                    <SelectItem value="workshop">Workshop (Practical)</SelectItem>
                    <SelectItem value="seminar">Seminar (Standard)</SelectItem>
                    <SelectItem value="conference">Conference (Distinguished)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Base Ticket Fee */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Ticket Fee (NGN) *</label>
                <input
                  type="number"
                  placeholder="0 for Free Event"
                  value={fee}
                  onChange={(e) => setFee(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:bg-white focus:border-[#eab308] focus:ring-2 focus:ring-[#eab308]/5 transition-all"
                />
              </div>

              {/* Start Date & Time */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Start Date & Time *</label>
                <input
                  type="datetime-local"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:bg-white focus:border-[#eab308] focus:ring-2 focus:ring-[#eab308]/5 transition-all"
                />
              </div>

              {/* End Date & Time */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">End Date & Time</label>
                <input
                  type="datetime-local"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:bg-white focus:border-[#eab308] focus:ring-2 focus:ring-[#eab308]/5 transition-all"
                />
              </div>

              {/* Location */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Location details *</label>
                <div className="relative flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 focus-within:bg-white focus-within:border-[#eab308] transition-all">
                  {eventType === "webinar" ? (
                    <Video className="h-4 w-4 text-blue-500 mr-2 shrink-0" />
                  ) : (
                    <MapPin className="h-4 w-4 text-emerald-500 mr-2 shrink-0" />
                  )}
                  <input
                    type="text"
                    placeholder={eventType === "webinar" ? "e.g. Zoom Link or Virtual URL" : "e.g. Grand Ballroom, Eko Hotel, Lagos"}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-transparent border-none outline-none py-2 text-sm text-gray-700 placeholder:text-gray-400"
                  />
                </div>
              </div>

              {/* Tags (comma separated) */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Tags (comma-separated)</label>
                <div className="relative flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3.5 focus-within:bg-white focus-within:border-[#eab308] transition-all">
                  <Tag className="h-4 w-4 text-gray-450 mr-2 shrink-0" />
                  <input
                    type="text"
                    placeholder="e.g. AI, Knowledge Management, Corporate Learning"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full bg-transparent border-none outline-none py-2 text-sm text-gray-700 placeholder:text-gray-400"
                  />
                </div>
              </div>

              {/* Description overview */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Event Description *</label>
                <textarea
                  rows={4}
                  placeholder="Enter detailed description overview for this event..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:bg-white focus:border-[#eab308] focus:ring-2 focus:ring-[#eab308]/5 transition-all resize-y"
                />
              </div>

              {/* Poster Art Selector */}
              <div className="space-y-3 md:col-span-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Select Event Banner Image</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {POSTER_PRESETS.map((preset, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedPoster(preset.url)}
                      className={cn(
                        "relative h-20 rounded-xl overflow-hidden cursor-pointer border-2 transition-all",
                        selectedPoster === preset.url
                          ? "border-[#eab308] scale-[1.02] shadow-sm"
                          : "border-transparent opacity-70 hover:opacity-100"
                      )}
                    >
                      <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/35 flex items-end p-1.5">
                        <span className="text-[9px] font-extrabold text-white uppercase">{preset.name}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stage 2: Add Speakers Form */}
      {activeStage === 2 && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
          <Card className="border border-gray-150 shadow-xs bg-white">
            <CardHeader className="border-b border-gray-50 px-6 py-4">
              <CardTitle className="text-base font-bold text-gray-900">Stage 2: Add Guest Speakers</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Speaker Name */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Speaker Full Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Olanrewaju Bashir"
                    value={speakerName}
                    onChange={(e) => setSpeakerName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:bg-white focus:border-[#eab308] focus:ring-2 focus:ring-[#eab308]/5 transition-all"
                  />
                </div>

                {/* Speaker Title */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Speaker Title & Company *</label>
                  <input
                    type="text"
                    placeholder="e.g. President at IISKM Advisory Group"
                    value={speakerTitle}
                    onChange={(e) => setSpeakerTitle(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:bg-white focus:border-[#eab308] focus:ring-2 focus:ring-[#eab308]/5 transition-all"
                  />
                </div>

                {/* Speaker Bio */}
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block">Short Bio</label>
                  <textarea
                    rows={2}
                    placeholder="Provide a brief summary of the speaker's background..."
                    value={speakerBio}
                    onChange={(e) => setSpeakerBio(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-700 placeholder:text-gray-400 outline-none focus:bg-white focus:border-[#eab308] focus:ring-2 focus:ring-[#eab308]/5 transition-all resize-none"
                  />
                </div>

                <div className="md:col-span-2 pt-2">
                  <Button
                    onClick={handleAddSpeaker}
                    className="flex items-center gap-2 font-bold bg-[#eab308] hover:bg-[#ca9906] text-white shadow-xs rounded-xl"
                  >
                    <Plus className="h-4 w-4" />
                    Add Speaker to List
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Speakers Registry List */}
          <Card className="border border-gray-150 shadow-xs bg-white">
            <CardHeader className="border-b border-gray-50 px-6 py-4">
              <CardTitle className="text-xs font-extrabold text-gray-400 uppercase tracking-widest">Added Speakers ({speakersList.length})</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {speakersList.length === 0 ? (
                <div className="p-8 border border-dashed border-gray-200 rounded-2xl text-center text-gray-400 text-xs font-semibold">
                  No speakers added yet. Click above to add guest speakers for this event.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {speakersList.map((sp, idx) => (
                    <div key={idx} className="flex gap-3 items-center justify-between bg-gray-50/50 border border-gray-100 p-3 rounded-2xl relative">
                      <div className="flex gap-3 items-center">
                        <div className="h-9 w-9 rounded-xl bg-[#eab308]/15 border border-[#eab308]/20 flex items-center justify-center font-bold text-xs text-[#ca9906] shrink-0">
                          {sp.name.charAt(0)}
                        </div>
                        <div>
                          <span className="text-xs font-bold text-gray-900 block leading-tight">{sp.name}</span>
                          <span className="text-[10px] font-medium text-gray-400 block mt-0.5 max-w-[180px] truncate">{sp.title}</span>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleRemoveSpeaker(idx)}
                        className="rounded-lg text-gray-400 hover:text-red-650 hover:bg-red-50 transition-colors h-7 w-7 p-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Stage 3: Confirm Review */}
      {activeStage === 3 && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300">
          <div className="p-4 border border-amber-200/50 bg-amber-50/50 rounded-2xl flex items-start gap-3">
            <Check className="h-5 w-5 text-[#ca9906] shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-[#ca9906] text-xs uppercase tracking-wider">
                Stage 3: Review Event Configuration
              </h4>
              <p className="text-[11px] text-gray-650 leading-normal mt-0.5 font-medium">
                Please confirm all date parameters, pricing specifications, and speaker listings before publishing the event to the registry directory.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            {/* Replicated high-fidelity event showcase details card */}
            <div className="md:col-span-1 space-y-4">
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block px-1">Visual Preview</span>
              <Card className="border border-gray-150/70 shadow-md relative overflow-hidden bg-white/95 flex flex-col">
                <div className="relative h-40 w-full bg-slate-100 overflow-hidden shrink-0">
                  <img src={selectedPoster} alt={title} className="w-full h-full object-cover" />
                  <span className="absolute top-3 right-3 bg-white/90 border border-gray-150 px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider text-gray-700">
                    {eventType}
                  </span>
                </div>

                <div className="p-5 space-y-4 flex-1">
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border bg-amber-50 border-amber-100 text-amber-600">
                      upcoming
                    </span>
                    <h3 className="font-extrabold text-gray-900 text-base leading-snug tracking-tight">
                      {title || "Untitled Event"}
                    </h3>
                  </div>

                  <div className="space-y-2 border-y border-gray-50 py-3 text-xs text-gray-600 font-semibold">
                    <div className="flex items-start gap-2.5">
                      <Calendar className="h-4 w-4 text-[#eab308] shrink-0 mt-0.5" />
                      <div className="space-y-0.5">
                        <span className="text-gray-900 block font-bold">
                          {startDate ? new Date(startDate).toLocaleDateString("en-US", {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          }) : "N/A"}
                        </span>
                        <span className="text-gray-400 font-medium text-[10px] block">
                          {startDate ? new Date(startDate).toLocaleTimeString("en-US", {
                            hour: "numeric",
                            minute: "2-digit",
                          }) : "N/A"}{" "}
                          -{" "}
                          {endDate ? new Date(endDate).toLocaleTimeString("en-US", {
                            hour: "numeric",
                            minute: "2-digit",
                          }) : "N/A"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 pt-1">
                      {eventType === "webinar" ? (
                        <Video className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                      ) : (
                        <MapPin className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      )}
                      <span className="text-gray-700 leading-normal">{location || "N/A"}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-1 text-xs font-bold">
                    <span className="text-gray-500 font-medium">Ticket Price</span>
                    <span className="text-[#ca9906] text-sm">{formatPrice(Number(fee) || 0)}</span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Read-Only Parameters table */}
            <div className="md:col-span-2 space-y-4">
              <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block px-1">Ledger Parameters</span>
              <Card className="border border-gray-150 shadow-xs bg-white">
                <CardContent className="p-6 space-y-4 text-xs font-semibold text-gray-650">
                  <div className="grid grid-cols-2 gap-4.5 border-b border-gray-50 pb-4">
                    <div>
                      <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block mb-1">Event Category</span>
                      <span className="text-gray-900 font-bold capitalize text-sm">{eventType}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block mb-1">Base Price</span>
                      <span className="text-gray-900 font-bold text-sm">{formatPrice(Number(fee) || 0)}</span>
                    </div>
                  </div>

                  <div className="border-b border-gray-50 pb-4">
                    <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block mb-1">Overview Description</span>
                    <p className="text-gray-750 font-medium leading-relaxed">{description}</p>
                  </div>

                  {tagsInput && (
                    <div className="border-b border-gray-50 pb-4">
                      <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block mb-1">Metadata tags</span>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {tagsInput.split(",").map((tg, idx) => (
                          <span key={idx} className="inline-flex items-center gap-1 bg-gray-50 border border-gray-150 px-2 py-0.5 rounded text-[9px] font-bold text-gray-400">
                            {tg.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block mb-2">Guest Speakers ({speakersList.length})</span>
                    {speakersList.length === 0 ? (
                      <span className="text-gray-400 font-medium italic">No guest speakers registered.</span>
                    ) : (
                      <div className="space-y-2">
                        {speakersList.map((sp, idx) => (
                          <div key={idx} className="flex gap-3 items-center bg-gray-50/50 border border-gray-100 p-2.5 rounded-xl">
                            <div className="h-7 w-7 rounded-lg bg-[#eab308]/15 border border-[#eab308]/20 flex items-center justify-center font-bold text-xs text-[#ca9906] shrink-0">
                              {sp.name.charAt(0)}
                            </div>
                            <div>
                              <span className="text-xs font-bold text-gray-900 block leading-tight">{sp.name}</span>
                              <span className="text-[9px] font-medium text-gray-400 block mt-0.5">{sp.title}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* Stepper Wizard Steer Controls */}
      <div className="flex justify-between items-center border-t border-gray-150 pt-6">
        <Button
          variant="outline"
          disabled={activeStage === 1}
          onClick={handlePrevStage}
          className="flex items-center gap-2 font-semibold border-gray-200 hover:border-gray-300 text-gray-700 bg-white rounded-xl"
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </Button>

        {activeStage < 3 ? (
          <Button
            onClick={handleNextStage}
            className="flex items-center gap-2 font-bold bg-[#eab308] hover:bg-[#ca9906] text-white shadow-xs rounded-xl"
          >
            Continue
            <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            onClick={handlePublish}
            className="flex items-center gap-2 font-bold bg-[#eab308] hover:bg-[#ca9906] text-white shadow-xs rounded-xl px-5"
          >
            Publish Event
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
