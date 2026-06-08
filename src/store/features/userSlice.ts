import type { IUser } from "@/types/user";
import { type StateCreator } from "zustand";

export interface IUserSlice {
  user: IUser | null;
  setUser: (user: IUser | null) => void;
}

export const createUserSlice: StateCreator<IUserSlice, [], [], IUserSlice> = (set) => ({
  setUser: (user) => set({ user }),
  user: null,
});
