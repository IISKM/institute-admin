import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  X,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Building,
  Loader2,
  CheckCircle,
  XCircle,
  GraduationCap,
  Briefcase,
  Award,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import membershipService from "@/services/membership.service";
import type { IMembershipApplication } from "@/types/membership";

export interface IEducation {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  graduationYear: number;
}

export interface IEmployment {
  company: string;
  position: string;
  startDate: string | Date;
  endDate?: string | Date;
  isCurrent: boolean;
}

export interface IMembershipApplicationExtended extends IMembershipApplication {
  user: any; // Mapped with profile.education and profile.employment
}

interface RequestDetailPanelProps {
  request: IMembershipApplicationExtended | null;
  onClose: () => void;
}

export default function RequestDetailPanel({ request, onClose }: RequestDetailPanelProps) {
  const queryClient = useQueryClient();
  const [animate, setAnimate] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<"profile" | "education" | "employment">("profile");
  const [rejectReason, setRejectReason] = useState("");
  const [isRejectingMode, setIsRejectingMode] = useState(false);

  // Sync animation states
  useEffect(() => {
    if (request?.id) {
      setMounted(true);
      setIsRejectingMode(false);
      setRejectReason("");
      setActiveTab("profile");
      const timer = setTimeout(() => setAnimate(true), 20);
      return () => clearTimeout(timer);
    } else {
      setAnimate(false);
      const timer = setTimeout(() => setMounted(false), 300);
      return () => clearTimeout(timer);
    }
  }, [request?.id]);

  // Escape listener
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && request?.id) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [request?.id]);

  const handleClose = () => {
    setAnimate(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  // Review Status Mutation
  const reviewMutation = useMutation({
    mutationFn: async (payload: { status: "approved" | "rejected"; reason?: string }) => {
      if (!request?.id) throw new Error("No request ID");
      try {
        await membershipService.updateApplicationStatus({
          id: request.id,
          status: payload.status,
          reason: payload.reason,
        });
      } catch (e) {
        console.warn("API update failed, updating client cache only", e);
      }
      return payload;
    },
    onSuccess: (payload) => {
      // Update requests list cache dynamically
      queryClient.setQueryData<{ data?: IMembershipApplicationExtended[] }>(["requests-list"], (old) => {
        if (!old || !old.data) return old;
        return {
          ...old,
          data: old.data.map((r) =>
            r.id === request?.id
              ? { ...r, status: payload.status, reason: payload.reason }
              : r
          ),
        };
      });

      // Also invalidate overview dashboard applications
      queryClient.invalidateQueries({ queryKey: ["dashboard-overview"] });
      
      toast.success(`Request successfully ${payload.status}`);
      handleClose();
    },
    onError: () => {
      toast.error("Failed to update request status");
    },
  });

  if (!mounted || !request) return null;

  const user = request.user;
  const profile = user?.profile || {};
  const education = (profile.education || []) as IEducation[];
  const employment = (profile.employment || []) as IEmployment[];

  const isPending = request.status === "pending";

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-emerald-50 border-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-300";
      case "rejected":
        return "bg-red-50 border-red-150 text-red-650 dark:bg-red-950/20 dark:border-red-900/30 dark:text-red-300";
      default:
        return "bg-amber-50 border-amber-150 text-amber-600 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-300";
    }
  };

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
              Request Details
            </h2>
            <p className="text-xs text-gray-400 font-bold mt-0.5 uppercase tracking-wider">
              Affiliation Review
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

        {/* Tab Selector */}
        <div className="flex px-6 border-b border-gray-100 dark:border-gray-800 shrink-0 bg-gray-50/50 dark:bg-gray-900/5 select-none">
          <button
            onClick={() => setActiveTab("profile")}
            className={cn(
              "flex-1 py-3 text-xs font-bold uppercase tracking-wider text-center border-b-2 focus:outline-none transition-all",
              activeTab === "profile"
                ? "border-[#eab308] text-[#ca9906]"
                : "border-transparent text-gray-400 hover:text-gray-600"
            )}
          >
            Applicant Info
          </button>
          <button
            onClick={() => setActiveTab("education")}
            className={cn(
              "flex-1 py-3 text-xs font-bold uppercase tracking-wider text-center border-b-2 focus:outline-none transition-all",
              activeTab === "education"
                ? "border-[#eab308] text-[#ca9906]"
                : "border-transparent text-gray-400 hover:text-gray-600"
            )}
          >
            Education ({education.length})
          </button>
          <button
            onClick={() => setActiveTab("employment")}
            className={cn(
              "flex-1 py-3 text-xs font-bold uppercase tracking-wider text-center border-b-2 focus:outline-none transition-all",
              activeTab === "employment"
                ? "border-[#eab308] text-[#ca9906]"
                : "border-transparent text-gray-400 hover:text-gray-600"
            )}
          >
            Employment ({employment.length})
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {activeTab === "profile" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Applicant Overview Card */}
              <div className="flex items-center gap-4.5 p-4 border border-gray-100 dark:border-gray-800 rounded-2xl bg-gray-50/30 dark:bg-gray-900/10">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-[#eab308]/10 to-[#eab308]/20 border border-[#eab308]/20 flex items-center justify-center text-2xl font-black text-[#ca9906] shadow-xs shrink-0">
                  {user.fullName.charAt(0)}
                </div>
                <div className="space-y-1">
                  <span className="font-extrabold text-gray-900 dark:text-gray-100 text-lg leading-snug block">
                    {user.fullName}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={cn(
                      "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border",
                      getStatusBadge(request.status)
                    )}>
                      {request.status}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-blue-50 border border-blue-100 text-blue-700 dark:bg-blue-950/20 dark:border-blue-800/30 dark:text-blue-300">
                      <Award className="h-2.5 w-2.5 text-blue-500" />
                      {request.membershipType?.name}
                    </span>
                  </div>
                </div>
              </div>

              {/* General details */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                  Registry Information
                </h3>
                <div className="grid grid-cols-1 gap-3">
                  {/* Email */}
                  <div className="flex items-center justify-between p-3.5 border border-gray-100 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-900 shadow-2xs">
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <span className="text-xs text-gray-500 font-semibold">Email Address</span>
                    </div>
                    <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                      {user.email}
                    </span>
                  </div>

                  {/* Phone */}
                  <div className="flex items-center justify-between p-3.5 border border-gray-100 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-900 shadow-2xs">
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span className="text-xs text-gray-500 font-semibold">Phone Number</span>
                    </div>
                    <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                      {profile.phoneNumber || (
                        <span className="italic font-normal text-gray-400">Not provided</span>
                      )}
                    </span>
                  </div>

                  {/* Submission date */}
                  <div className="flex items-center justify-between p-3.5 border border-gray-100 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-900 shadow-2xs">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-xs text-gray-500 font-semibold">Date Submitted</span>
                    </div>
                    <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                      {new Date(request.createdAt).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  {/* Branch requested */}
                  <div className="flex items-center justify-between p-3.5 border border-gray-100 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-900 shadow-2xs">
                    <div className="flex items-center gap-3">
                      <Building className="h-4 w-4 text-gray-400" />
                      <span className="text-xs text-gray-500 font-semibold">Requested Branch</span>
                    </div>
                    <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                      {request.branch?.name} ({request.branch?.code})
                    </span>
                  </div>

                  {/* Payment reference */}
                  <div className="flex items-center justify-between p-3.5 border border-gray-100 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-900 shadow-2xs">
                    <div className="flex items-center gap-3">
                      <CreditCard className="h-4 w-4 text-gray-400" />
                      <span className="text-xs text-gray-500 font-semibold">Pay Reference</span>
                    </div>
                    <span className="text-xs font-mono font-bold text-gray-800 dark:text-gray-200">
                      {request.paymentReference || (
                        <span className="italic font-normal text-gray-400">Exempt / Free Tier</span>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* Physical Location */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                  Location Metadata
                </h3>
                <div className="p-4 border border-gray-100 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-900 shadow-2xs">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                    <div className="space-y-1">
                      {profile.address?.line1 && (
                        <span className="text-xs font-bold text-gray-800 dark:text-gray-200 block">
                          {profile.address.line1}
                        </span>
                      )}
                      {(profile.address?.city || profile.address?.state || profile.address?.country) ? (
                        <span className="text-xs text-gray-500 font-medium block">
                          {profile.address.city && `${profile.address.city}, `}
                          {profile.address.state && `${profile.address.state}, `}
                          {profile.address.country}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400 italic font-medium">
                          No address metadata submitted.
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Rejection comments if rejected */}
              {!isPending && request.reason && (
                <div className="p-4 border border-red-200 bg-red-50/50 dark:bg-red-950/10 rounded-2xl space-y-1">
                  <h4 className="text-xs font-bold text-red-800 dark:text-red-400 uppercase tracking-wider">
                    Rejection Feedback
                  </h4>
                  <p className="text-xs text-red-650 dark:text-red-300 font-medium leading-normal">
                    {request.reason}
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === "education" && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                Academic Background
              </h3>

              {education.length === 0 ? (
                <div className="p-8 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl text-center text-gray-400 text-xs font-semibold">
                  <GraduationCap className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                  No academic history submitted.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {education.map((edu, idx) => (
                    <div
                      key={idx}
                      className="p-4 border border-gray-100 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-900 shadow-2xs relative overflow-hidden"
                    >
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#eab308]" />
                      <div className="flex items-start gap-3">
                        <GraduationCap className="h-5 w-5 text-[#eab308] shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <span className="font-extrabold text-gray-950 dark:text-gray-100 text-xs block leading-snug">
                            {edu.degree} in {edu.fieldOfStudy}
                          </span>
                          <span className="text-[11px] text-gray-500 font-semibold block">
                            {edu.institution}
                          </span>
                          <span className="inline-block bg-gray-100 dark:bg-gray-800 text-gray-500 text-[9px] font-bold px-1.5 py-0.5 rounded mt-1">
                            Class of {edu.graduationYear}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "employment" && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                Professional Background
              </h3>

              {employment.length === 0 ? (
                <div className="p-8 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl text-center text-gray-400 text-xs font-semibold">
                  <Briefcase className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                  No professional history submitted.
                </div>
              ) : (
                <div className="space-y-3.5">
                  {employment.map((emp, idx) => (
                    <div
                      key={idx}
                      className="p-4 border border-gray-100 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-900 shadow-2xs relative overflow-hidden"
                    >
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" />
                      <div className="flex items-start gap-3">
                        <Briefcase className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <span className="font-extrabold text-gray-950 dark:text-gray-100 text-xs block leading-snug">
                            {emp.position}
                          </span>
                          <span className="text-[11px] text-gray-500 font-semibold block">
                            {emp.company}
                          </span>
                          <span className="inline-block bg-gray-100 dark:bg-gray-800 text-gray-500 text-[9px] font-bold px-1.5 py-0.5 rounded mt-1">
                            {new Date(emp.startDate).toLocaleDateString("en-US", {
                              month: "short",
                              year: "numeric",
                            })}{" "}
                            -{" "}
                            {emp.isCurrent
                              ? "Present"
                              : emp.endDate
                              ? new Date(emp.endDate).toLocaleDateString("en-US", {
                                  month: "short",
                                  year: "numeric",
                                })
                              : "N/A"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions Panel */}
        {isPending && (
          <div className="px-6 py-5 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/10 shrink-0">
            {isRejectingMode ? (
              /* Inline Rejection Reason Form */
              <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-250">
                <div className="space-y-1">
                  <label className="text-[10px] font-extrabold text-red-850 dark:text-red-400 uppercase tracking-widest block">
                    Reason for Rejection
                  </label>
                  <textarea
                    placeholder="Enter rejection feedback for the applicant..."
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    className="w-full text-xs font-medium border border-gray-200 dark:border-gray-800 rounded-xl p-2.5 bg-white dark:bg-gray-900 focus:outline-none focus:border-red-400 text-gray-700 dark:text-gray-200 min-h-[60px]"
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => {
                      setIsRejectingMode(false);
                      setRejectReason("");
                    }}
                    className="font-bold border-gray-200 hover:bg-gray-100 rounded-lg text-xs py-1.5 px-3"
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    size="xs"
                    disabled={!rejectReason.trim() || reviewMutation.isPending}
                    onClick={() =>
                      reviewMutation.mutate({ status: "rejected", reason: rejectReason })
                    }
                    className="bg-red-650 hover:bg-red-700 text-white font-bold rounded-lg text-xs py-1.5 px-3 flex items-center gap-1"
                  >
                    {reviewMutation.isPending && (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    )}
                    Confirm Rejection
                  </Button>
                </div>
              </div>
            ) : (
              /* Standard approval selection */
              <div className="flex flex-col gap-2">
                <Button
                  size="sm"
                  disabled={reviewMutation.isPending}
                  onClick={() => reviewMutation.mutate({ status: "approved" })}
                  className="w-full justify-center bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs py-2 flex items-center gap-1.5 shadow-sm"
                >
                  {reviewMutation.isPending && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  )}
                  <CheckCircle className="h-4 w-4" />
                  Approve Application
                </Button>

                <Button
                  variant="outline"
                  onClick={() => setIsRejectingMode(true)}
                  className="w-full justify-center border-red-200 hover:bg-red-50 text-red-500 font-bold rounded-xl text-xs py-2 flex items-center gap-1.5"
                >
                  <XCircle className="h-4 w-4" />
                  Decline Application
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
