import { Navigate, Route, Routes } from "react-router";
import AuthLayout from "./components/layout";
import LogoutPage from "./logout";

const AuthRoutes = () => {
    return (
        <AuthLayout>
            <Routes>
                <Route path="/logout" element={<LogoutPage />} />
                <Route path="/*" element={<Navigate to={"/404"} replace />} />
            </Routes>
        </AuthLayout>
    );
};

export default AuthRoutes;
