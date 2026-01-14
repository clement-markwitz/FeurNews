import { Navigate } from "react-router";
import {type JSX, useEffect, useState} from "react";
import type { ReactNode } from "react";
import { API_URL } from "../utils/constant";

/**
 * Props for the AdminRoute component.
 */
interface AdminRouteProps {
    /**
     * The authentication token of the current user.
     * If null or undefined, the user is considered unauthenticated.
     */
    token: string | null;

    /**
     * The child components to render if the user is an admin.
     */
    children: ReactNode;
}

/**
 * A route component that restricts access to admin users only.
 * If the user is not authenticated, they are redirected to the login page.
 * If the user is authenticated but not an admin, they are redirected to the home page.
 * If the user is an admin, the child components are rendered.
 *
 * @param token - The authentication token of the current user.
 * @param children - The child components to render if the user is an admin.
 * @returns {JSX.Element} The appropriate route based on the user's authentication and role.
 */
const AdminRoute = ({ token, children }: AdminRouteProps): JSX.Element => {
    const [isLoading, setIsLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        if (!token) {
            setIsLoading(false);
            return;
        }

        const verifyRole = async () => {
            try {
                const res = await fetch(`${API_URL}/users/me`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    }
                });

                if (res.ok) {
                    const userData = await res.json();
                    const role = userData.role || userData.roles?.[0] || userData.authorities?.[0]?.authority;

                    if (role === "ROLE_ADMIN") {
                        setIsAdmin(true);
                    } else {
                        setIsAdmin(false);
                    }
                } else {
                    console.error("Erreur API (Status) :", res.status);
                    setIsAdmin(false);
                }
            } catch (error) {
                console.error("Erreur Fetch :", error);
                setIsAdmin(false);
            } finally {
                setIsLoading(false);
            }
        };

        verifyRole();
    }, [token]);

    if (!token) return <Navigate to="/login" replace />;

    // If verification in progress, show the loading spinner
    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
                <i className="pi pi-spin pi-spinner text-4xl text-[#e63946] dark:text-white"></i>
            </div>
        );
    }

    // If user admin -> render children
    if (isAdmin) return <>{children}</>;

    return <Navigate to="/" replace />;
};

export default AdminRoute;