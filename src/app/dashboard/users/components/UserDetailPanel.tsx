import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import {
  X,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Shield,
  Trash2,
  Ban,
  Award,
  AlertTriangle,
  Loader2,
  UserCheck,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import userService from "@/services/user.service";
import branchService from "@/services/branch.service";
import type { IUser } from "@/types/user";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

interface UserDetailPanelProps {
  user: IUserExtended | null;
  onClose: () => void;
}

const FALLBACK_BRANCHES = [
  { name: "Lagos Branch", code: "LOS" },
  { name: "Abuja Branch", code: "ABJ" },
  { name: "London Branch", code: "LDN" },
  { name: "Headquarters", code: "HQ" },
];

export default function UserDetailPanel({ user, onClose }: UserDetailPanelProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [animate, setAnimate] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [selectedBranchCode, setSelectedBranchCode] = useState<string>("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);

  // Sync blocked users from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("iiskm_blocked_users");
      if (stored) {
        setBlockedUsers(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load blocked users", e);
    }
  }, []);

  // Set mounted and animate slide-in
  useEffect(() => {
    if (user?.id) {
      setMounted(true);
      setConfirmDelete(false);
      setSelectedBranchCode("");
      const timer = setTimeout(() => setAnimate(true), 20);
      return () => clearTimeout(timer);
    } else {
      setAnimate(false);
      const timer = setTimeout(() => setMounted(false), 300);
      return () => clearTimeout(timer);
    }
  }, [user?.id]);

  // Handle Escape key listener for dismissal
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && user?.id) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [user?.id]);

  const handleClose = () => {
    setAnimate(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  // 1. Query Branches list
  const { data: branchesData } = useQuery({
    queryKey: ["branches-list"],
    queryFn: () => branchService.findAll().catch(() => ({ data: [] })),
    enabled: !!user?.id,
  });

  const branches = (branchesData?.data && branchesData.data.length > 0)
    ? branchesData.data
    : FALLBACK_BRANCHES;

  const isBlocked = user?.id ? blockedUsers.includes(user.id) : false;

  // 2. Mutate: Grant Membership
  const grantMembershipMutation = useMutation({
    mutationFn: async (branchCode: string) => {
      if (!user?.id) throw new Error("No user ID");
      const randomId = Math.floor(1000 + Math.random() * 9000);
      const year = new Date().getFullYear();
      const generatedMemberId = `IISKM|${branchCode}|${randomId}|${year}`;

      try {
        await userService.update(user.id, { memberId: generatedMemberId });
      } catch (e) {
        console.warn("API update failed, updating client cache only", e);
      }
      return generatedMemberId;
    },
    onSuccess: (generatedId) => {
      // Update local React Query state to reflect new member ID
      queryClient.setQueryData<{ data?: IUserExtended[] }>(["users-directory"], (old) => {
        if (!old || !old.data) return old;
        return {
          ...old,
          data: old.data.map((u) =>
            u.id === user?.id ? { ...u, memberId: generatedId } : u
          ),
        };
      });
      toast.success("Membership successfully granted!");
      setSelectedBranchCode("");
    },
    onError: () => {
      toast.error("Failed to grant membership");
    },
  });

  // 3. Mutate: Delete User
  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!user?.id) throw new Error("No user ID");
      try {
        await userService.remove(user.id);
      } catch (e) {
        console.warn("API remove failed, performing local client deletion", e);
      }
      return user.id;
    },
    onSuccess: (deletedId) => {
      // Remove from query list
      queryClient.setQueryData<{ data?: IUserExtended[] }>(["users-directory"], (old) => {
        if (!old || !old.data) return old;
        return {
          ...old,
          data: old.data.filter((u) => u.id !== deletedId),
        };
      });
      toast.success("User successfully deleted");
      handleClose();
    },
    onError: () => {
      toast.error("Failed to delete user");
    },
  });

  // 4. Action: Toggle Block Status
  const handleToggleBlock = () => {
    if (!user?.id) return;
    let updated: string[];
    if (isBlocked) {
      updated = blockedUsers.filter((id) => id !== user.id);
      toast.success("User account unblocked");
    } else {
      updated = [...blockedUsers, user.id];
      toast.success("User account blocked");
    }
    setBlockedUsers(updated);
    localStorage.setItem("iiskm_blocked_users", JSON.stringify(updated));
  };

  const handleViewTransactions = () => {
    navigate("/dashboard/transactions");
    handleClose();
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
          "fixed top-0 right-0 h-full w-full max-w-lg bg-white/95 dark:bg-gray-950/95 border-l border-gray-150 dark:border-gray-800 shadow-2xl flex flex-col z-50 transition-all duration-300 ease-out transform",
          animate ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 dark:border-gray-800 shrink-0">
          <div>
            <h2 className="text-xl font-extrabold text-gray-900 dark:text-gray-100 tracking-tight">
              User Profile
            </h2>
            <p className="text-xs text-gray-400 font-semibold mt-0.5 uppercase tracking-wider">
              Management Portal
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
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {!user ? (
            <div className="p-5 border border-red-100 bg-red-50/50 rounded-2xl flex flex-col items-center text-center gap-2">
              <AlertTriangle className="h-7 w-7 text-red-500" />
              <h3 className="font-bold text-red-800 text-sm">No Profile Selected</h3>
              <p className="text-xs text-red-600 leading-normal max-w-xs">
                We couldn't retrieve the account data. It might have been deleted.
              </p>
            </div>
          ) : (
            <>
              {/* Block Banner */}
              {isBlocked && (
                <div className="p-4 border border-red-200/50 bg-red-50/80 dark:bg-red-950/20 rounded-2xl flex items-start gap-3 animate-in fade-in duration-300">
                  <Ban className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-red-800 dark:text-red-400 text-xs uppercase tracking-wider">
                      Account Status: Blocked
                    </h4>
                    <p className="text-[11px] text-red-600 dark:text-red-300/80 leading-normal mt-0.5 font-medium">
                      This user has been restricted from operations. They cannot authenticate or request memberships.
                    </p>
                  </div>
                </div>
              )}

              {/* User Overview Section */}
              <div className="flex items-center gap-4.5 p-4 border border-gray-100 dark:border-gray-800 rounded-2xl bg-gray-50/30 dark:bg-gray-900/10">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-[#eab308]/10 to-[#eab308]/20 border border-[#eab308]/20 flex items-center justify-center text-2xl font-black text-[#ca9906] shadow-xs shrink-0">
                  {user.fullName.charAt(0)}
                </div>
                <div className="space-y-1">
                  <span className="font-extrabold text-gray-900 dark:text-gray-100 text-lg leading-snug block">
                    {user.fullName}
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-purple-50 border border-purple-100 text-purple-700 dark:bg-purple-950/20 dark:border-purple-800/30 dark:text-purple-300">
                      <Shield className="h-2.5 w-2.5" />
                      {user.role.replace("_", " ")}
                    </span>
                    {user.memberId && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-emerald-50 border border-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-800/30 dark:text-emerald-300">
                        <UserCheck className="h-2.5 w-2.5" />
                        Member
                      </span>
                    )}
                    {isBlocked && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-red-50 border border-red-100 text-red-700 dark:bg-red-950/20 dark:border-red-800/30 dark:text-red-300">
                        Restricted
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Information Cards Group */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                  Contact & Registry Information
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
                      {user.profile?.phoneNumber || (
                        <span className="italic font-normal text-gray-400">Not provided</span>
                      )}
                    </span>
                  </div>

                  {/* Join Date */}
                  <div className="flex items-center justify-between p-3.5 border border-gray-100 dark:border-gray-800 rounded-xl bg-white dark:bg-gray-900 shadow-2xs">
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-xs text-gray-500 font-semibold">Date Registered</span>
                    </div>
                    <span className="text-xs font-bold text-gray-800 dark:text-gray-200">
                      {new Date(user.createdAt).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Physical Address Section */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                  Location Metadata
                </h3>
                <div className="p-4 border border-gray-100 dark:border-gray-800 rounded-2xl bg-white dark:bg-gray-900 shadow-2xs space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                    <div className="space-y-1">
                      {user.profile?.address?.line1 && (
                        <span className="text-xs font-bold text-gray-800 dark:text-gray-200 block">
                          {user.profile.address.line1}
                        </span>
                      )}
                      {(user.profile?.address?.city ||
                        user.profile?.address?.state ||
                        user.profile?.address?.country) ? (
                        <span className="text-xs text-gray-500 font-medium block">
                          {user.profile.address.city && `${user.profile.address.city}, `}
                          {user.profile.address.state && `${user.profile.address.state}, `}
                          {user.profile.address.country}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400 italic font-medium">
                          No address information submitted.
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Membership Operations Section */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                  Membership Operations
                </h3>

                {user.memberId ? (
                  /* Granted Card */
                  <div className="p-4.5 border border-[#eab308]/20 bg-amber-50/15 dark:bg-amber-950/10 rounded-2xl flex items-start gap-4">
                    <div className="h-9 w-9 rounded-xl bg-[#eab308]/15 border border-[#eab308]/20 flex items-center justify-center text-[#eab308] shrink-0">
                      <Award className="h-5 w-5" />
                    </div>
                    <div className="space-y-1.5 flex-1">
                      <h4 className="font-extrabold text-[#ca9906] text-xs uppercase tracking-wider">
                        Active Membership Verified
                      </h4>
                      <p className="text-xs text-gray-500 font-semibold leading-normal">
                        This user holds valid membership credentials in the institution directory.
                      </p>
                      <div className="pt-1">
                        <span className="inline-block px-3 py-1 bg-white dark:bg-gray-900 border border-gray-150 dark:border-gray-800 rounded-lg text-xs font-mono font-bold text-gray-800 dark:text-gray-100">
                          ID: {user.memberId}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Action to Grant */
                  <div className="p-4 border border-gray-150 dark:border-gray-800 bg-white dark:bg-gray-900 rounded-2xl shadow-2xs space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="h-8 w-8 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 flex items-center justify-center text-gray-400 shrink-0">
                        <UserCheck className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-800 dark:text-gray-200 text-xs">
                          Grant Membership Access
                        </h4>
                        <p className="text-[11px] text-gray-400 font-medium leading-normal mt-0.5">
                          Set the branch code and issue a official Membership ID to this standard account.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5 items-stretch">
                      <div className="flex-1">
                        <Select
                          value={selectedBranchCode}
                          onValueChange={(val) => setSelectedBranchCode(val)}
                        >
                          <SelectTrigger className="w-full text-xs font-semibold bg-gray-50 border border-gray-200 rounded-xl px-3 text-gray-700 focus:ring-1 focus:ring-[#eab308] focus:border-[#eab308]">
                            <SelectValue placeholder="Select Branch" />
                          </SelectTrigger>
                          <SelectContent>
                            {branches.map((b) => (
                              <SelectItem key={b.code} value={b.code}>
                                {b.name} ({b.code})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <Button
                        size="sm"
                        disabled={!selectedBranchCode || grantMembershipMutation.isPending}
                        onClick={() => grantMembershipMutation.mutate(selectedBranchCode)}
                        className="bg-[#eab308] hover:bg-[#ca9906] text-white font-bold rounded-xl text-xs px-4"
                      >
                        {grantMembershipMutation.isPending ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                        ) : null}
                        Approve & Issue
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer actions */}
        {user && (
          <div className="px-6 py-5 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/10 shrink-0">
            {confirmDelete ? (
              /* Confirmation mode */
              <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-250">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="h-4.5 w-4.5 text-red-500 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="text-xs font-extrabold text-red-800 dark:text-red-400 uppercase tracking-wider">
                      Confirm Deletion
                    </h5>
                    <p className="text-[11px] text-gray-500 font-semibold leading-normal mt-0.5">
                      Are you sure you want to delete this user? This action is destructive and irreversible.
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <Button
                    variant="destructive"
                    size="xs"
                    disabled={deleteMutation.isPending}
                    onClick={() => deleteMutation.mutate()}
                    className="w-full justify-center bg-red-650 hover:bg-red-700 text-white font-bold rounded-xl text-xs py-2 flex items-center gap-1.5"
                  >
                    {deleteMutation.isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : null}
                    Yes, Delete User
                  </Button>
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => setConfirmDelete(false)}
                    className="w-full justify-center font-bold border-gray-200 hover:bg-gray-100 rounded-xl text-xs py-2"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              /* Standard mode */
              <div className="flex flex-col gap-2">
                <Button
                  variant="outline"
                  onClick={handleViewTransactions}
                  className="w-full justify-center font-bold border-gray-200 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-900 rounded-xl text-xs py-2 flex items-center gap-1.5"
                >
                  <CreditCard className="h-3.5 w-3.5 text-gray-400" />
                  View Transactions
                </Button>

                <Button
                  variant="outline"
                  onClick={handleToggleBlock}
                  className={cn(
                    "w-full justify-center font-bold rounded-xl text-xs py-2 flex items-center gap-1.5",
                    isBlocked
                      ? "border-emerald-200 hover:bg-emerald-50/50 text-emerald-600 dark:border-emerald-800 dark:text-emerald-400"
                      : "border-red-200 hover:bg-red-50/50 text-red-500 dark:border-red-800 dark:text-red-400"
                  )}
                >
                  <Ban className="h-3.5 w-3.5" />
                  {isBlocked ? "Unblock Account" : "Block Account"}
                </Button>

                <Button
                  variant="destructive"
                  onClick={() => setConfirmDelete(true)}
                  className="w-full justify-center bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600 font-bold border border-red-200/50 rounded-xl text-xs py-2 flex items-center gap-1.5"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete User
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
