import type { IDocument } from "./api";
import type { IUser } from "./user";
import type { IBranch } from "./branch";
import type { IEvent } from "./event";

export interface IReferredUser {
  fullName: string;
  email: string;
  date: string | Date;
}

export interface ICertificate extends IDocument {
  certificateNumber: string;
  user: Partial<IUser> & { fullName: string; email: string };
  event: Partial<IEvent> & { title: string; eventType: string };
  branch: Partial<IBranch> & { name: string; code: string };
  referralsCount: number;
  referredUsers?: IReferredUser[];
  status: "issued" | "pending" | "revoked";
  issuedAt?: string | Date;
  revokedAt?: string | Date;
}
