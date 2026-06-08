import type { IDocument } from "./api";

export interface IUser extends IDocument {
  email: string;
  fullName: string;
  role: string;
  profilePicture?: { url: string };
}
