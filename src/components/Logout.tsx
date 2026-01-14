import { useNavigate } from "react-router";
import React from "react";

interface AuthButtonLogoutProps {
    token: string | null;
    setToken: (token: string | null) => void;
}

const AuthButtonLogout: React.FC<AuthButtonLogoutProps> = ({ token, setToken }) => {
    const navigate = useNavigate();

    const logout = () => {
        localStorage.removeItem("accessToken");
        setToken(null);
        navigate("/login");
    };

    const handleClick = token ? logout : () => navigate("/login");

    return (
        <button
            onClick={handleClick}
            className="px-6 py-2.5 text-sm font-bold text-white transition-all transform rounded-full bg-gradient-to-r from-[#e63946] to-[#fca311] hover:opacity-90 hover:-translate-y-0.5 shadow-md active:scale-95"
        >
            {token ? "Déconnexion" : "Connexion"}
        </button>
    );
};

export default AuthButtonLogout;
