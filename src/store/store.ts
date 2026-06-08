import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { createAuthSlice, type IAuthSlice } from "./features/authSlice";
import { createUserSlice, type IUserSlice } from "./features/userSlice";

export type IStore = IAuthSlice & IUserSlice;

export const baseStore = create<IStore>()(
  persist(
    (...a) => ({
      ...createAuthSlice(...a),
      ...createUserSlice(...a),
    }),
    {
      name: "iiskm-admin-store",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
