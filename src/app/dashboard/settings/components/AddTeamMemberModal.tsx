import React, { useState } from "react";
import { X, ShieldCheck, Mail, User, Lock, CheckSquare, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AdminPermission } from "@/types/settings";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface AddTeamMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: any) => Promise<void>;
}

interface PermissionOption {
  key: AdminPermission;
  label: string;
  description: string;
}

const PERMISSION_OPTIONS: PermissionOption[] = [
  { key: "users", label: "Users Management", description: "Access and edit portal accounts and system roles." },
  { key: "members", label: "Members Management", description: "View and filter directory members and stats." },
  { key: "fellows", label: "Fellows Management", description: "Manage academic research fellows and tiers." },
  { key: "requests", label: "Requests Management", description: "Review and approve/decline membership and fellowship requests." },
  { key: "events", label: "Events Management", description: "Create events, schedule conferences, webinars, and webinars." },
  { key: "certificates", label: "Certificates Management", description: "Generate, verify, and revoke referral certificates." },
  { key: "transactions", label: "Transactions Management", description: "Audit financial ledger inflow credits and logs." },
  { key: "settings", label: "Settings Management", description: "Configure institute general details and administrator team." },
];

export default function AddTeamMemberModal({
  isOpen,
  onClose,
  onSubmit,
}: AddTeamMemberModalProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState<AdminPermission[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleTogglePermission = (permission: AdminPermission) => {
    setSelectedPermissions((prev) =>
      prev.includes(permission)
        ? prev.filter((p) => p !== permission)
        : [...prev, permission]
    );
  };

  const handleSelectAll = () => {
    if (selectedPermissions.length === PERMISSION_OPTIONS.length) {
      setSelectedPermissions([]);
    } else {
      setSelectedPermissions(PERMISSION_OPTIONS.map((o) => o.key));
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName.trim()) {
      toast.error("Please enter the administrator's full name");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (!password.trim() || password.length < 6) {
      toast.error("Password must be at least 6 characters long");
      return;
    }
    if (selectedPermissions.length === 0) {
      toast.error("Please select at least one permission module");
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        permissions: selectedPermissions,
        role: "admin",
        status: "active",
      };

      await onSubmit(payload);
      toast.success(`Admin user ${fullName} provisioned!`);
      
      // Reset form
      setFullName("");
      setEmail("");
      setPassword("");
      setSelectedPermissions([]);
      onClose();
    } catch (err) {
      toast.error("Failed to add team member");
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
              <ShieldCheck className="h-5.5 w-5.5 text-[#eab308]" />
              Provision Team Member
            </h3>
            <p className="text-xs text-gray-500 font-semibold mt-0.5">
              Add a new administrator and assign localized module access permissions.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:bg-gray-50 hover:text-gray-650 rounded-xl border border-gray-200 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* General credentials section */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Account Credentials
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                  <User className="h-3.5 w-3.5 text-gray-400" />
                  Full Name
                </label>
                <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-[#eab308] focus-within:ring-2 focus-within:ring-[#eab308]/5 transition-all">
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="bg-transparent border-none outline-none text-xs w-full text-gray-700 placeholder:text-gray-400 font-medium"
                    required
                  />
                </div>
              </div>

              {/* Email Address */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5 text-gray-400" />
                  Email Address
                </label>
                <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-[#eab308] focus-within:ring-2 focus-within:ring-[#eab308]/5 transition-all">
                  <input
                    type="email"
                    placeholder="john@iiskm.org"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="bg-transparent border-none outline-none text-xs w-full text-gray-700 placeholder:text-gray-400 font-medium"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1">
                  <Lock className="h-3.5 w-3.5 text-gray-400" />
                  Password
                </label>
                <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 focus-within:bg-white focus-within:border-[#eab308] focus-within:ring-2 focus-within:ring-[#eab308]/5 transition-all">
                  <input
                    type="password"
                    placeholder="••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-transparent border-none outline-none text-xs w-full text-gray-700 placeholder:text-gray-400 font-medium"
                    required
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Permissions Matrix section */}
          <div className="space-y-4 pt-4 border-t border-gray-100">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Module Permissions
                </h4>
                <span className="text-[10px] text-gray-450 font-semibold block mt-0.5">
                  Select which features of the IISKM Admin Panel this administrator can manage.
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSelectAll}
                className="h-8 border-gray-200 hover:bg-gray-50 text-xs font-bold text-gray-650"
              >
                {selectedPermissions.length === PERMISSION_OPTIONS.length
                  ? "Deselect All"
                  : "Select All"}
              </Button>
            </div>

            {/* Checkbox list */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {PERMISSION_OPTIONS.map((option) => {
                const isSelected = selectedPermissions.includes(option.key);
                return (
                  <div
                    key={option.key}
                    onClick={() => handleTogglePermission(option.key)}
                    className={cn(
                      "flex gap-3 items-start p-3 border rounded-xl cursor-pointer select-none transition-all duration-200 hover:bg-gray-50/50",
                      isSelected
                        ? "border-[#eab308] bg-amber-50/10"
                        : "border-gray-200"
                    )}
                  >
                    <div className="shrink-0 mt-0.5 text-[#eab308]">
                      {isSelected ? (
                        <CheckSquare className="h-4.5 w-4.5 fill-[#eab308]/10" />
                      ) : (
                        <Square className="h-4.5 w-4.5 text-gray-300" />
                      )}
                    </div>
                    <div>
                      <span className="text-xs font-bold text-gray-900 block leading-tight">
                        {option.label}
                      </span>
                      <span className="text-[10px] text-gray-400 font-semibold block mt-1.5 leading-normal">
                        {option.description}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-5 border-t border-gray-150 flex justify-end gap-3 shrink-0">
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
              {isSubmitting ? "Provisioning..." : "Provision Admin"}
            </Button>
          </div>

        </form>
      </div>
    </div>
  );
}
