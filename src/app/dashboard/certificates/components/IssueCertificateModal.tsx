import { useState } from "react";
import { X, Plus, Trash2, ShieldCheck, Mail, User, Award, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface ReferredUserForm {
  fullName: string;
  email: string;
}

interface IssueCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: any) => Promise<void>;
  users: any[];
  events: any[];
  branches: any[];
}

export default function IssueCertificateModal({
  isOpen,
  onClose,
  onSubmit,
  users,
  events,
  branches,
}: IssueCertificateModalProps) {
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedEventId, setSelectedEventId] = useState("");
  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [status, setStatus] = useState<"issued" | "pending">("pending");
  const [referrals, setReferrals] = useState<ReferredUserForm[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleAddReferral = () => {
    setReferrals([...referrals, { fullName: "", email: "" }]);
  };

  const handleRemoveReferral = (index: number) => {
    setReferrals(referrals.filter((_, i) => i !== index));
  };

  const handleUpdateReferral = (index: number, field: keyof ReferredUserForm, value: string) => {
    const updated = [...referrals];
    updated[index][field] = value;
    setReferrals(updated);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedUserId) {
      toast.error("Please select a recipient user");
      return;
    }
    if (!selectedEventId) {
      toast.error("Please select an associated event");
      return;
    }
    if (!selectedBranchId) {
      toast.error("Please select a branch location");
      return;
    }

    // Validate referred users if any
    for (const ref of referrals) {
      if (!ref.fullName.trim() || !ref.email.trim()) {
        toast.error("Please fill out name and email for all referred users");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const userObj = users.find((u) => u.id === selectedUserId);
      const eventObj = events.find((e) => e.id === selectedEventId);
      const branchObj = branches.find((b) => b.id === selectedBranchId);

      const payload = {
        user: {
          id: userObj.id,
          fullName: userObj.fullName,
          email: userObj.email,
        },
        event: {
          id: eventObj.id,
          title: eventObj.title,
          eventType: eventObj.eventType || "seminar",
        },
        branch: {
          id: branchObj.id,
          name: branchObj.name,
          code: branchObj.code,
        },
        status,
        referralsCount: referrals.length,
        referredUsers: referrals.map((r) => ({
          fullName: r.fullName,
          email: r.email,
          date: new Date(),
        })),
      };

      await onSubmit(payload);
      toast.success("Certificate issued successfully!");
      
      // Reset form
      setSelectedUserId("");
      setSelectedEventId("");
      setSelectedBranchId("");
      setStatus("pending");
      setReferrals([]);
      onClose();
    } catch (err) {
      toast.error("Failed to generate certificate");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300 animate-in fade-in"
        onClick={onClose}
      />

      {/* Dialog Body */}
      <div className="relative w-full max-w-2xl bg-white border border-gray-150 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden z-50 animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 shrink-0">
          <div>
            <h3 className="text-lg font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
              <Award className="h-5.5 w-5.5 text-[#eab308]" />
              Generate Referral Certificate
            </h3>
            <p className="text-xs text-gray-500 font-semibold mt-0.5">
              Issue and record a new referral certificate in the IISKM central registry.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:bg-gray-50 hover:text-gray-650 rounded-xl border border-gray-200 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Recipient User Select */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" />
                Recipient User
              </label>
              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308]">
                  <SelectValue placeholder="Select Member" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.fullName} ({u.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Event Select */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5" />
                Associated Event
              </label>
              <Select value={selectedEventId} onValueChange={setSelectedEventId}>
                <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308]">
                  <SelectValue placeholder="Select Event" />
                </SelectTrigger>
                <SelectContent>
                  {events.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Branch Select */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5" />
                Branch Location
              </label>
              <Select value={selectedBranchId} onValueChange={setSelectedBranchId}>
                <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308]">
                  <SelectValue placeholder="Select Branch" />
                </SelectTrigger>
                <SelectContent>
                  {branches.map((b) => (
                    <SelectItem key={b.id} value={b.id}>
                      {b.name} ({b.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Status Select */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                Initial Status
              </label>
              <Select value={status} onValueChange={(val: any) => setStatus(val)}>
                <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending Approval</SelectItem>
                  <SelectItem value="issued">Issued (Active)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Referred Users dynamic block */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <div className="flex justify-between items-center">
              <div>
                <label className="text-xs font-bold text-gray-900 uppercase tracking-wider block">
                  Referred Registrations
                </label>
                <span className="text-[10px] text-gray-450 font-semibold block mt-0.5">
                  Link users who registered using this member's referral credentials.
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddReferral}
                className="h-8 border-gray-200 hover:bg-gray-50 font-bold flex items-center gap-1 text-xs"
              >
                <Plus className="h-3.5 w-3.5 text-[#eab308]" />
                Add Row
              </Button>
            </div>

            {referrals.length === 0 ? (
              <div className="p-8 border border-dashed border-gray-200 rounded-xl text-center text-xs font-bold text-gray-450">
                No referrals linked. Click "Add Row" to attach referred accounts.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[200px] overflow-y-auto pr-1">
                {referrals.map((ref, idx) => (
                  <div key={idx} className="flex gap-3 items-center">
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-[#eab308] focus-within:ring-2 focus-within:ring-[#eab308]/5 transition-all">
                        <User className="h-4 w-4 text-gray-400 mr-2 shrink-0" />
                        <input
                          type="text"
                          placeholder="Referred Name"
                          value={ref.fullName}
                          onChange={(e) => handleUpdateReferral(idx, "fullName", e.target.value)}
                          className="bg-transparent border-none outline-none text-xs w-full text-gray-700 placeholder:text-gray-400 font-medium"
                        />
                      </div>
                      <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-[#eab308] focus-within:ring-2 focus-within:ring-[#eab308]/5 transition-all">
                        <Mail className="h-4 w-4 text-gray-400 mr-2 shrink-0" />
                        <input
                          type="email"
                          placeholder="Referred Email"
                          value={ref.email}
                          onChange={(e) => handleUpdateReferral(idx, "email", e.target.value)}
                          className="bg-transparent border-none outline-none text-xs w-full text-gray-700 placeholder:text-gray-400 font-medium"
                        />
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-sm"
                      onClick={() => handleRemoveReferral(idx)}
                      className="border-red-200 text-red-650 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="pt-5 border-t border-gray-150 flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
              className="h-10 border-gray-200 text-gray-650 hover:bg-gray-50 font-bold px-4 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 bg-[#eab308] hover:bg-[#ca9906] text-white font-bold px-5 rounded-xl shadow-xs flex items-center gap-1.5"
            >
              <ShieldCheck className="h-4.5 w-4.5" />
              {isSubmitting ? "Generating..." : "Generate Certificate"}
            </Button>
          </div>

        </form>
      </div>
    </div>
  );
}
