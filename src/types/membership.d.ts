import type { IDocument } from "./api";
import type { IUser } from "./user";
import type { IBranch } from "./branch";

export interface IMembershipType extends IDocument {
  name: string;
  description?: string;
  yearlyfee: number;
  currency: string;
}

export interface IMembership extends IDocument {
  user: IUser;
  membershipType: IMembershipType;
  memberId: string;
  branch: IBranch;
  status: "active" | "inactive" | "suspended" | "expired";
}

export interface IMembershipApplication extends IDocument {
  membership?: IMembership;
  user: IUser;
  branch: IBranch;
  membershipType: IMembershipType;
  status: "approved" | "pending" | "rejected" | "completed";
  reason?: string;
  reviewedBy?: IUser;
  reviewedAt?: string | Date;
  paymentReference?: string;
}
