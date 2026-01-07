import { Navigate } from "react-router";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { API_URL } from "../utils/constant";

interface AdminRouteProps {
    token: string | null;
    children: ReactNode;
}

const AdminRoute = ({ token, children }: AdminRouteProps) => {
    const [isLoading, setIsLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        if (!token) {
            setIsLoading(false);
            return;
        }

        const verifyRole = async () => {
            try {
                // On appelle la route validée par ton test Java
                const res = await fetch(`${API_URL}/users/me`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    }
                });

                if (res.ok) {
                    const userData = await res.json();

                    // 🛑 REGARDE TA CONSOLE (F12) ICI 🛑
                    console.log("🔥 RÉPONSE DU BACKEND :", userData);

                    // On cherche le rôle partout où il pourrait se cacher
                    const role = userData.role || userData.roles?.[0] || userData.authorities?.[0]?.authority;

                    console.log("🕵️ Rôle trouvé :", role);

                    if (role === "ROLE_ADMIN") {
                        setIsAdmin(true);
                    } else {
                        setIsAdmin(false);
                    }
                } else {
                    console.error("❌ Erreur API (Status) :", res.status);
                    setIsAdmin(false);
                }
            } catch (error) {
                console.error("❌ Erreur Fetch :", error);
                setIsAdmin(false);
            } finally {
                setIsLoading(false);
            }
        };

        verifyRole();
    }, [token]);

    if (!token) return <Navigate to="/login" replace />;

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <i className="pi pi-spin pi-spinner text-4xl text-[#e63946]"></i>
            </div>
        );
    }

    if (isAdmin) return <>{children}</>;

    return <Navigate to="/" replace />;
};

export default AdminRoute;