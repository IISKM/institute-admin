import { useBaseStore } from "@/hooks/store.hook";
import userService from "@/services/user.service";
import { useQuery } from "@tanstack/react-query";
import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { accessToken, setUser } = useBaseStore((state) => state);
  const { data, isSuccess, isError, isLoading } = useQuery({
    queryKey: ["admin-user"],
    queryFn: userService.getLoggedInUser,
    enabled: !!accessToken,
  });

  useEffect(() => {
    if (!accessToken) {
      const redirectUrl = encodeURIComponent(location.pathname);
      navigate(`/login?redirect=${redirectUrl}`, { replace: true });
    }
  }, [accessToken, location]);

  useEffect(() => {
    if (isError) {
      const redirectUrl = encodeURIComponent(location.pathname);
      navigate(`/login?redirect=${redirectUrl}`, { replace: true });
    }
    if (isSuccess && data) {
      setUser(data.data!);
    }
  }, [isError, isSuccess, data, location.pathname]);

  if (isLoading) return <div className="h-screen w-screen flex items-center justify-center text-sm text-gray-500">Loading...</div>;
  return <>{children}</>;
};

export default AuthProvider;
