import React from "react";
import { Navigate, Route, Routes } from "react-router";
import LandingLayout from "./components/layout";

const LoginPage = React.lazy(() => import("./login"));

const LandingRoutes = () => {
    return (
        <LandingLayout>
            <Routes>
                <Route index element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/*" element={<Navigate to={"/404"} replace />} />
            </Routes>
        </LandingLayout>
    );
};

export default LandingRoutes;
