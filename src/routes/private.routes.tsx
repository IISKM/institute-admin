import AuthProvider from "@/providers/AuthProvider";
import { Outlet } from "react-router";

const PrivateRoutes = () => {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
};

export default PrivateRoutes;
