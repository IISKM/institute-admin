import { useEffect, useState } from "react";
import {
  X,
  Calendar,
  Building2,
  FileCheck,
  Users,
  Copy,
  Download,
  AlertTriangle,
  Mail,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ICertificate } from "@/types/certificate";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface CertificateDetailPanelProps {
  certificate: ICertificate | null;
  onClose: () => void;
  onStatusChange: (id: string, status: "issued" | "revoked" | "pending") => void;
}

export default function CertificateDetailPanel({
  certificate,
  onClose,
  onStatusChange,
}: CertificateDetailPanelProps) {
  const [animate, setAnimate] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Set mounted and animate slide-in
  useEffect(() => {
    if (certificate?.id) {
      setMounted(true);
      const timer = setTimeout(() => setAnimate(true), 20);
      return () => clearTimeout(timer);
    } else {
      setAnimate(false);
      const timer = setTimeout(() => setMounted(false), 300);
      return () => clearTimeout(timer);
    }
  }, [certificate?.id]);

  // Handle Escape key listener for dismissal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && certificate?.id) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [certificate?.id]);

  const handleClose = () => {
    setAnimate(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  const getStatusBadge = (status: string) => {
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

  const handleToggleStatus = async (newStatus: "issued" | "revoked") => {
    if (!certificate) return;
    setIsUpdating(true);
    try {
      await onStatusChange(certificate.id, newStatus);
    } catch (err) {
      toast.error("Failed to update certificate status");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCopyLink = () => {
    if (!certificate) return;
    const dummyUrl = `https://verify.iiskm.org/certificates/${certificate.certificateNumber}`;
    navigator.clipboard.writeText(dummyUrl);
    toast.success("Verification link copied to clipboard!");
  };

  const handleDownload = () => {
    if (!certificate) return;
    toast.success(`Downloading certificate ${certificate.certificateNumber} as PDF...`);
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
          "fixed top-0 right-0 h-full w-full max-w-lg bg-white border-l border-gray-150 shadow-2xl flex flex-col z-50 transition-all duration-300 ease-out transform",
          animate ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 shrink-0">
          <div>
            <h2 className="text-xl font-extrabold text-gray-900 tracking-tight">
              Certificate Details
            </h2>
            <p className="text-xs text-gray-400 font-semibold mt-0.5 uppercase tracking-wider">
              Referral Credentials
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleClose}
            className="rounded-xl border border-gray-200 hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {!certificate ? (
            <div className="p-6">
              <div className="p-5 border border-red-100 bg-red-50/50 rounded-2xl flex flex-col items-center text-center gap-2">
                <AlertTriangle className="h-7 w-7 text-red-500" />
                <h3 className="font-bold text-red-800 text-sm">No Certificate Selected</h3>
                <p className="text-xs text-red-600 leading-normal max-w-xs">
                  We couldn't retrieve the certificate data.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6 pb-8">
              {/* Graphic Banner */}
              <div className="relative h-44 w-full bg-gradient-to-tr from-[#eab308]/20 to-[#ca9906]/35 flex flex-col items-center justify-center p-6 text-center select-none overflow-hidden shrink-0 border-b border-gray-100">
                <div className="absolute top-[-20%] right-[-10%] opacity-5 w-64 h-64 border-8 border-gray-950 rounded-full" />
                <FileCheck className="h-12 w-12 text-[#ca9906] mb-2" />
                <h4 className="font-black text-gray-950 text-base leading-tight tracking-tight uppercase">
                  IISKM Registry Certificate
                </h4>
                <p className="font-mono text-xs font-bold text-gray-600 mt-1">
                  No. {certificate.certificateNumber}
                </p>
              </div>

              {/* Showcase details container */}
              <div className="px-6 space-y-6">
                {/* Status indicator row */}
                <div className="flex items-center justify-between border-b border-gray-150 pb-4.5">
                  <div className="space-y-1">
                    <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block">Status</span>
                    <span className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border",
                      getStatusBadge(certificate.status)
                    )}>
                      {certificate.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopyLink}
                      className="h-8 border-gray-200 text-gray-650 font-bold hover:bg-gray-50 flex items-center gap-1.5"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Verify Link
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleDownload}
                      className="h-8 border-gray-200 text-gray-650 font-bold hover:bg-gray-50 flex items-center gap-1.5"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </Button>
                  </div>
                </div>

                {/* Recipient user block */}
                <div className="space-y-3">
                  <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block">Recipient Details</span>
                  <div className="flex gap-4 items-center bg-gray-50/50 border border-gray-100 p-4.5 rounded-2xl">
                    <div className="h-11 w-11 rounded-2xl bg-[#eab308]/15 border border-[#eab308]/20 flex items-center justify-center font-black text-sm text-[#ca9906] shrink-0 shadow-xs">
                      {certificate.user.fullName.charAt(0)}
                    </div>
                    <div>
                      <span className="text-sm font-black text-gray-950 block leading-tight">
                        {certificate.user.fullName}
                      </span>
                      <span className="text-xs font-semibold text-gray-400 block mt-1 flex items-center gap-1">
                        <Mail className="h-3.5 w-3.5 text-gray-300" />
                        {certificate.user.email}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Event & Branch details */}
                <div className="grid grid-cols-2 gap-4 border-y border-gray-100 py-5">
                  <div className="space-y-1">
                    <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block">Branch Location</span>
                    <div className="flex items-center gap-2 mt-1">
                      <Building2 className="h-4 w-4 text-[#eab308]" />
                      <div>
                        <span className="text-xs font-bold text-gray-900 block uppercase leading-none">
                          {certificate.branch.code}
                        </span>
                        <span className="text-[10px] text-gray-500 font-semibold block mt-0.5 truncate max-w-[150px]">
                          {certificate.branch.name}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1 border-l border-gray-100 pl-4">
                    <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block">Associated Event</span>
                    <div className="flex items-center gap-2 mt-1">
                      <Calendar className="h-4 w-4 text-[#eab308]" />
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-gray-900 block truncate leading-none">
                          {certificate.event.title}
                        </span>
                        <span className="text-[10px] text-gray-500 font-semibold block mt-0.5 uppercase tracking-wider">
                          {certificate.event.eventType}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Referrals ledger summary */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-extrabold text-gray-400 uppercase tracking-widest block">
                      Referral Ledger
                    </span>
                    <span className="text-xs font-bold text-[#ca9906] bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-100">
                      {certificate.referralsCount} Successful Referrals
                    </span>
                  </div>

                  {certificate.referredUsers && certificate.referredUsers.length > 0 ? (
                    <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                      {certificate.referredUsers.map((ref, idx) => (
                        <div key={idx} className="flex justify-between items-center p-3 border border-gray-100 rounded-xl bg-gray-50/20 text-xs font-bold">
                          <div>
                            <span className="text-gray-900 block leading-tight">{ref.fullName}</span>
                            <span className="text-[10px] font-semibold text-gray-400 block mt-0.5">{ref.email}</span>
                          </div>
                          <span className="text-[10px] text-gray-400 font-semibold">
                            {new Date(ref.date).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4.5 border border-dashed border-gray-200 rounded-xl text-center text-xs font-bold text-gray-400">
                      <Users className="h-8 w-8 text-gray-300 mx-auto mb-1.5" />
                      No referral registration entries found
                    </div>
                  )}
                </div>

                {/* Issue Dates */}
                <div className="text-[10px] text-gray-400 font-semibold space-y-1 pt-1.5">
                  <p>Created: {new Date(certificate.createdAt).toLocaleString()}</p>
                  {certificate.issuedAt && (
                    <p>Issued: {new Date(certificate.issuedAt).toLocaleString()}</p>
                  )}
                  {certificate.revokedAt && (
                    <p>Revoked: {new Date(certificate.revokedAt).toLocaleString()}</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {certificate && (
          <div className="p-6 border-t border-gray-100 bg-gray-50/50 shrink-0 flex gap-3">
            {certificate.status !== "issued" && (
              <Button
                disabled={isUpdating}
                onClick={() => handleToggleStatus("issued")}
                className="flex-1 h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center justify-center gap-2"
              >
                <ShieldCheck className="h-5 w-5" />
                Approve & Issue Certificate
              </Button>
            )}
            {certificate.status === "issued" && (
              <Button
                disabled={isUpdating}
                onClick={() => handleToggleStatus("revoked")}
                variant="outline"
                className="flex-1 h-11 border-red-200 hover:bg-red-50 text-red-650 hover:text-red-750 font-bold rounded-xl flex items-center justify-center gap-2"
              >
                <ShieldAlert className="h-5 w-5" />
                Revoke Certificate
              </Button>
            )}
          </div>
        )}
      </div>
    </>
  );
}
