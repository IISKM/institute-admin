import React from "react";
import { Route, Routes } from "react-router";
import PrivateRoutes from "./private.routes";
import LandingRoutes from "@/app/landing";
import AuthRoutes from "@/app/auth";
import DashboardRoutes from "@/app/dashboard";

const NotFound = React.lazy(() => import("@/app/404"));

const IndexRoutes = () => {
  return (
    <React.Suspense
      fallback={
        <div className="h-screen w-screen flex items-center justify-center text-sm text-gray-400">
          Loading...
        </div>
      }
    >
      <Routes>
        <Route path="/*" element={<LandingRoutes />} />
        <Route path="auth/*" element={<AuthRoutes />} />
        <Route element={<PrivateRoutes />}>
          <Route path="dashboard/*" element={<DashboardRoutes />} />
        </Route>
        <Route path="/404" element={<NotFound />} />
      </Routes>
    </React.Suspense>
  );
};

export default IndexRoutes;
