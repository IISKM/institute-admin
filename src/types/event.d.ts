import type { IDocument } from "./api";

export interface IEventLevel {
  name: string;
  price: number;
  nonMemberPrice?: number;
  description?: string;
  capacity?: number;
  active?: boolean;
}

export interface ISpeaker {
  name: string;
  bio?: string;
  title?: string;
  email?: string;
  linkedin?: string;
  twitter?: string;
  photo?: { url: string };
}

export interface IEvent extends IDocument {
  title: string;
  description: string;
  startDate: string | Date;
  endDate?: string | Date;
  fee?: number;
  location: string;
  status: "upcoming" | "ongoing" | "completed" | "cancelled";
  eventType?: string;
  tags?: string[];
  levels?: IEventLevel[];
  speakers?: ISpeaker[];
  poster?: { url: string };
}
