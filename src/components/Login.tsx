
import {useEffect, useRef, useState} from 'react';
import {useNavigate} from "react-router";
import {login} from "../services/api.ts";
import { Toast } from 'primereact/toast';

interface LoginProps {
    token: string | null;
    setToken: (token: string | null) => void;
}

const Login: React.FC<LoginProps> = ({ token, setToken }) => {
    const navigate = useNavigate();
    const toast = useRef<Toast>(null);

    useEffect(() => {
        if (token) {
            navigate("/");
        }
    }, [token, navigate]);

    const [credentials, setCredentials] = useState({
        username: "",
        password: ""
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCredentials({ ...credentials, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            const newToken = await login(credentials);

            if (newToken) {
                toast.current?.show({
                    severity: 'success',
                    summary: 'Heureux de vous revoir !',
                    detail: 'Connexion réussie.',
                    life: 2000
                });

                setTimeout(() => {
                    setToken(newToken);
                    navigate("/");
                }, 1000);
            }
        } catch (error: any) {
            toast.current?.show({
                severity: 'error',
                summary: 'Erreur',
                detail: error.message || "Impossible de se connecter",
                life: 4000
            });
        }
    };

    const inputStyle = "w-full px-4 py-3 text-gray-700 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:border-[#e63946] focus:ring-1 focus:ring-[#e63946] transition-all duration-200";

    return (
        <div className="flex items-center justify-center min-h-screen bg-white">
            <Toast ref={toast} />

            <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl">

                <h2 className="mb-8 text-3xl font-extrabold text-center text-[#1d3557]">
                    Connexion <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e63946] to-[#fca311]">FeurNews</span>
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <input
                        className={inputStyle}
                        name="username"
                        placeholder="Pseudo"
                        onChange={handleChange}
                        required
                    />

                    <input
                        className={inputStyle}
                        name="password"
                        type="password"
                        placeholder="Mot de passe"
                        onChange={handleChange}
                        required
                    />

                    <button
                        type="submit"
                        className="w-full py-3.5 text-lg font-bold text-white transition-all transform rounded-lg bg-gradient-to-r from-[#e63946] to-[#fca311] hover:opacity-90 hover:-translate-y-0.5 shadow-md"
                    >
                        Se connecter
                    </button>

                    <p className="mt-6 text-sm text-center text-gray-500">
                        Pas encore de compte ? <span onClick={() => navigate("/register")} className="font-bold text-[#e63946] cursor-pointer hover:underline">S'inscrire</span>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Login;
