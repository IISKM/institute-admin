import type { IDocument } from "./api";

export interface IGeneralSettings {
  instituteName: string;
  contactEmail: string;
  contactNumber: string;
  address: string;
  defaultCurrency: "NGN" | "GBP";
  maintenanceMode: boolean;
  allowSelfRegistration: boolean;
  currentTermYear: string;
}

export type AdminPermission =
  | "users"
  | "members"
  | "fellows"
  | "requests"
  | "events"
  | "certificates"
  | "transactions"
  | "settings";

export interface ITeamMember extends IDocument {
  fullName: string;
  email: string;
  role: "admin" | "super_admin";
  permissions: AdminPermission[];
  status: "active" | "suspended";
}
