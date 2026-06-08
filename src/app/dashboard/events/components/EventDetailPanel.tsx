import { useEffect, useState } from "react";
import {
  X,
  Calendar,
  MapPin,
  Video,
  Tag,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { IEvent } from "@/types/event";
import { cn } from "@/lib/utils";

interface EventDetailPanelProps {
  event: IEvent | null;
  onClose: () => void;
}

export default function EventDetailPanel({ event, onClose }: EventDetailPanelProps) {
  const [animate, setAnimate] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Set mounted and animate slide-in
  useEffect(() => {
    if (event?.id) {
      setMounted(true);
      const timer = setTimeout(() => setAnimate(true), 20);
      return () => clearTimeout(timer);
    } else {
      setAnimate(false);
      const timer = setTimeout(() => setMounted(false), 300);
      return () => clearTimeout(timer);
    }
  }, [event?.id]);

  // Handle Escape key listener for dismissal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && event?.id) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [event?.id]);

  const handleClose = () => {
    setAnimate(false);
    setTimeout(() => {
      onClose();
    }, 300);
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

  if (!mounted) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={handleClose}
        className={cn(
          "fixed inset-0 bg-black/45 backdrop-blur-xs z-40 transition-opacity duration-300",
          animate ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
      />

      {/* Drawer */}
      <div
        className={cn(
          "fixed top-0 right-0 h-full w-full max-w-lg bg-white/98 dark:bg-gray-950/98 border-l border-gray-150 dark:border-gray-800 shadow-2xl flex flex-col z-50 transition-all duration-300 ease-out transform",
          animate ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-gray-800 shrink-0">
          <div>
            <h2 className="text-xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight">
              Event Details
            </h2>
            <p className="text-xs text-gray-400 font-semibold mt-0.5 uppercase tracking-wider">
              Registry Information
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleClose}
            className="rounded-xl border border-gray-200 hover:bg-gray-100 text-gray-400 hover:text-gray-600 dark:border-gray-700 dark:hover:bg-gray-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {!event ? (
            <div className="p-6">
              <div className="p-5 border border-red-100 bg-red-50/50 rounded-2xl flex flex-col items-center text-center gap-2">
                <AlertTriangle className="h-7 w-7 text-red-500" />
                <h3 className="font-bold text-red-800 text-sm">No Event Selected</h3>
                <p className="text-xs text-red-600 leading-normal max-w-xs">
                  We couldn't retrieve the event data.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6 pb-8">
              {/* Event Poster Banner */}
              <div className="relative h-56 w-full bg-slate-100 dark:bg-slate-900 overflow-hidden shrink-0">
                {event.poster?.url ? (
                  <img
                    src={event.poster.url}
                    alt={event.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-tr from-[#eab308]/20 to-[#eab308]/40 flex items-center justify-center font-bold text-[#ca9906] text-sm">
                    IISKM Events Hub
                  </div>
                )}
                {/* Event Type absolute tag */}
                <span className="absolute top-4 right-4 bg-white/90 dark:bg-gray-950/90 backdrop-blur-xs border border-gray-150 dark:border-gray-800 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider text-gray-700 dark:text-gray-250">
                  {event.eventType || "Event"}
                </span>
              </div>

              {/* Showcase details container */}
              <div className="px-6 space-y-6">
                <div className="space-y-2.5">
                  {/* Status Badge */}
                  <span className={cn(
                    "inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border",
                    getStatusBadge(event.status)
                  )}>
                    {event.status}
                  </span>

                  <h3 className="font-black text-gray-900 dark:text-gray-100 text-xl leading-snug tracking-tight">
                    {event.title}
                  </h3>
                </div>

                {/* Clock / Date detail */}
                <div className="space-y-3.5 border-y border-gray-100 dark:border-gray-800 py-4.5 text-xs text-gray-650 dark:text-gray-300 font-semibold">
                  <div className="flex items-start gap-3">
                    <Calendar className="h-4 w-4 text-[#eab308] shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <span className="text-gray-950 dark:text-gray-100 block font-bold">
                        {new Date(event.startDate).toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      <span className="text-gray-400 dark:text-gray-500 font-semibold text-[11px] block">
                        {new Date(event.startDate).toLocaleTimeString("en-US", {
                          hour: "numeric",
                          minute: "2-digit",
                        })}{" "}
                        -{" "}
                        {event.endDate ? new Date(event.endDate).toLocaleTimeString("en-US", {
                          hour: "numeric",
                          minute: "2-digit",
                          timeZoneName: "short"
                        }) : "N/A"}
                      </span>
                    </div>
                  </div>

                  {/* Location (Online vs Offline layout) */}
                  <div className="flex items-start gap-3 pt-1.5">
                    {event.eventType === "webinar" ? (
                      <Video className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                    ) : (
                      <MapPin className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    )}
                    <span className="text-gray-700 dark:text-gray-300 leading-normal font-medium">
                      {event.location}
                    </span>
                  </div>
                </div>

                {/* Description snippet */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-widest block">Overview</span>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-medium leading-relaxed">
                    {event.description}
                  </p>
                </div>

                {/* Tags array */}
                {event.tags && event.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {event.tags.map((tg, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1 bg-gray-50 dark:bg-gray-900 border border-gray-150 dark:border-gray-800 px-2.5 py-1 rounded text-[9px] font-bold text-gray-450 dark:text-gray-400">
                        <Tag className="h-2.5 w-2.5 text-gray-300" />
                        {tg}
                      </span>
                    ))}
                  </div>
                )}

                {/* Speakers block */}
                {event.speakers && event.speakers.length > 0 && (
                  <div className="space-y-3 pt-2">
                    <span className="text-[10px] font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-widest block">Featured Speakers</span>
                    <div className="space-y-2">
                      {event.speakers.map((sp, idx) => (
                        <div key={idx} className="flex gap-3.5 items-center bg-gray-50/50 dark:bg-gray-900/20 border border-gray-100 dark:border-gray-800 p-3 rounded-2xl group relative">
                          <div className="h-9 w-9 rounded-xl bg-[#eab308]/15 border border-[#eab308]/20 flex items-center justify-center font-black text-xs text-[#ca9906] shrink-0">
                            {sp.name.charAt(0)}
                          </div>
                          <div>
                            <span className="text-xs font-bold text-gray-950 dark:text-gray-100 block leading-tight">{sp.name}</span>
                            <span className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 block mt-0.5">{sp.title}</span>
                          </div>
                          
                          {/* Bio Popover Hover */}
                          {sp.bio && (
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-gray-950 text-white text-[10px] font-medium rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10 shadow-xl leading-normal border border-gray-800">
                              {sp.bio}
                              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-950" />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Pricing Levels block */}
                {event.levels && event.levels.length > 0 ? (
                  <div className="space-y-3 pt-2 border-t border-gray-100 dark:border-gray-800">
                    <span className="text-[10px] font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-widest block">Ticket Levels</span>
                    <div className="space-y-2">
                      {event.levels.map((lv, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs font-bold bg-gray-50/30 dark:bg-gray-900/10 p-2.5 rounded-xl border border-gray-100/50 dark:border-gray-850">
                          <span className="text-gray-600 dark:text-gray-400 font-medium">{lv.name}</span>
                          <span className="text-[#ca9906] font-bold">{formatPrice(lv.price)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-gray-800 text-xs font-bold">
                    <span className="text-gray-550 dark:text-gray-400 font-semibold">Ticket Fee</span>
                    <span className="text-[#ca9906] text-sm font-black">{formatPrice(event.fee)}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
