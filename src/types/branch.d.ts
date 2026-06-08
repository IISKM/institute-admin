import type { IDocument } from "./api";

export interface IAddress {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode?: string;
  country: string;
}

export interface IBranch extends IDocument {
  name: string;
  code: string;
  description?: string;
  address: IAddress;
  status: "active" | "inactive";
  totalMembers: number;
  contactNumber?: string;
  contactEmail?: string;
}
