import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from "react-router";
import { login } from "../services";
import { Toast } from 'primereact/toast';
import { InputText } from 'primereact/inputtext';
import { classNames } from 'primereact/utils';

interface LoginProps {
    token: string | null;
    setToken: (token: string | null) => void;
}

const Login: React.FC<LoginProps> = ({ token, setToken }) => {
    const navigate = useNavigate();
    const toast = useRef<Toast>(null);

    const [credentials, setCredentials] = useState({
        username: "",
        password: ""
    });

    const [errors, setErrors] = useState<any>({});
    const [showPassword, setShowPassword] = useState(false);

    useEffect(() => {
        if (token) {
            navigate("/");
        }
    }, [token, navigate]);

    const validate = () => {
        let err: any = {};
        if (!credentials.username.trim()) err.username = "Le pseudo est requis.";
        if (!credentials.password.trim()) err.password = "Le mot de passe est requis.";

        setErrors(err);
        return Object.keys(err).length === 0;
    };

    const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setCredentials({ ...credentials, [name]: value });
        if (errors[name]) {
            const newErrors = { ...errors };
            delete newErrors[name];
            setErrors(newErrors);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!validate()) {
            toast.current?.show({
                severity: 'error',
                summary: 'Erreur',
                detail: 'Veuillez remplir les champs correctement.',
                life: 3000
            });
            return;
        }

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
        } catch (e) {
            const error = e as Error;
            toast.current?.show({
                severity: 'error',
                summary: 'Erreur',
                detail: error.message || "Pseudo ou mot de passe incorrect",
                life: 4000
            });
            console.error("Erreur de connexion :", e);
        }
    };

    // --- STYLE MIS À JOUR POUR LE DARK MODE ---
    const inputStyle = `
        w-full px-4 py-3 text-base rounded-lg transition-all duration-200 appearance-none
        
        bg-gray-50 text-gray-700 border border-gray-200 
        focus:bg-white focus:outline-none focus:border-[#e63946] focus:ring-1 focus:ring-[#e63946]
        
        dark:bg-gray-900 dark:text-gray-100 dark:border-gray-700 
        dark:focus:bg-gray-950 dark:placeholder-gray-500
    `;

    return (
        // Ajout de transition-colors et dark:bg-gray-900 sur le conteneur principal
        <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900 px-4 sm:px-0 transition-colors duration-300">
            <Toast ref={toast} />

            {/* Carte : Fond blanc -> Fond gris foncé + Bordure sombre */}
            <div className="w-full max-w-md p-6 sm:p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl dark:border dark:border-gray-700 transition-colors">

                {/* Titre : Couleur text-[#1d3557] -> Blanc en dark mode */}
                <h2 className="mb-6 sm:mb-8 text-2xl sm:text-3xl font-extrabold text-center text-[#1d3557] dark:text-white">
                    Connexion <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e63946] to-[#fca311]">FeurNews</span>
                </h2>

                <form onSubmit={handleSubmit} className="flex flex-col gap-5 sm:gap-6">
                    <div className="flex flex-col gap-1">
                        <InputText
                            className={classNames(inputStyle, { 'p-invalid border-red-500': errors.username })}
                            name="username"
                            value={credentials.username}
                            placeholder="Nom d'utilisateur"
                            onChange={onInputChange}
                            autoComplete="username"
                        />
                        {errors.username && <small className="ml-1 font-bold !text-red-600">{errors.username}</small>}
                    </div>

                    <div className="flex flex-col gap-1">
                        <div className="relative w-full">
                            <InputText
                                type={showPassword ? "text" : "password"}
                                className={classNames(inputStyle, { 'p-invalid border-red-500': errors.password }, "pr-12")}
                                name="password"
                                value={credentials.password}
                                placeholder="Mot de passe"
                                onChange={onInputChange}
                                autoComplete="current-password"
                            />
                            <i
                                // Icône œil : s'adapte en gris clair sur fond sombre
                                className={classNames("pi absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 dark:text-gray-500 hover:text-[#e63946] dark:hover:text-[#e63946] transition-colors p-2", showPassword ? "pi-eye-slash" : "pi-eye")}
                                onClick={() => setShowPassword(!showPassword)}
                            />
                        </div>
                        {errors.password && <small className="ml-1 font-bold !text-red-600">{errors.password}</small>}
                    </div>

                    <button
                        type="submit"
                        className="w-full py-3 sm:py-3.5 mt-2 text-base sm:text-lg font-bold text-white transition-all transform rounded-lg bg-gradient-to-r from-[#e63946] to-[#fca311] hover:opacity-90 cursor-pointer hover:-translate-y-0.5 shadow-md active:scale-95"
                    >
                        Se connecter
                    </button>

                    {/* Texte du bas : Gris foncé -> Gris clair */}
                    <p className="mt-2 text-sm text-center text-gray-500 dark:text-gray-400">
                        Pas encore de compte ? <span onClick={() => navigate("/register")} className="font-bold text-[#e63946] cursor-pointer hover:underline p-1">S'inscrire</span>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Login;