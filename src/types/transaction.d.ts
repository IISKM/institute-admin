import type { IDocument } from "./api";
import type { IUser } from "./user";

export interface ITransaction extends IDocument {
  user: IUser;
  provider: "paystack" | "monnify" | "flutterwave" | string;
  action: "confirm_membership" | "event_payment" | "subscription" | "other" | string;
  currency: "NGN" | "GBP" | string;
  paymentMethod?: "card" | "bank_transfer" | string;
  amount: number;
  narration: string;
  type: "credit" | "debit";
  status: "pending" | "completed" | "failed" | "reversed";
  paidAt?: string | Date;
}
