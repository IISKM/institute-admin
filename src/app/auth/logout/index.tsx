import { useBaseStore } from "@/hooks/store.hook";
import authService from "@/services/auth.service";
import { useMutation } from "@tanstack/react-query";
import { useEffect } from "react";
import { useNavigate } from "react-router";

const LogoutPage = () => {
    const navigate = useNavigate();
    const { removeAccessToken, setUser, user } = useBaseStore();
    const logoutMutation = useMutation({
        mutationFn: () => authService.logout({ userId: user!.id }),
        onSettled: () => {
            removeAccessToken();
            setUser(null);
            navigate("/login");
        },
    });

    useEffect(() => {
        logoutMutation.mutate();
    }, []);

    return (
        <div className="w-full h-full flex items-center justify-center text-sm text-gray-500">
            Signing out...
        </div>
    );
};

export default LogoutPage;
