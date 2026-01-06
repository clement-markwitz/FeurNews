import {useNavigate} from "react-router";
import {useRef, useState} from "react";
import {register} from "./../services/api.ts";
import { Toast } from 'primereact/toast';

interface RegisterProps {
    setToken: (token: string | null) => void;
}

const Register: React.FC<RegisterProps> = ({ setToken }) => {
    const navigate = useNavigate();
    const toast = useRef<Toast>(null);

    const [formData, setFormData] = useState({
        name: "",
        username: "",
        mail: "",
        password: "",
        birth_date: ""
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            const token = await register(formData);
            if (token) {
                toast.current?.show({
                    severity: 'success',
                    summary: 'Bienvenue !',
                    detail: 'Votre compte FeurNews est créé.',
                    life: 3000
                });

                setTimeout(() => {
                    setToken(token);
                    navigate("/");
                }, 1500);
            }
        } catch (error: any) {
            toast.current?.show({
                severity: 'error',
                summary: 'Oups !',
                detail: error.message || "Une erreur est survenue",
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
                    Rejoins <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e63946] to-[#fca311]">FeurNews</span>
                </h2>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <input
                        className={inputStyle}
                        name="name"
                        placeholder="Nom complet"
                        onChange={handleChange}
                        required
                    />
                    <input
                        className={inputStyle}
                        name="username"
                        placeholder="Pseudo"
                        onChange={handleChange}
                        required
                    />
                    <input
                        className={inputStyle}
                        name="mail"
                        type="email"
                        placeholder="Adresse email"
                        onChange={handleChange}
                        required
                    />
                    <input
                        className={inputStyle}
                        name="birth_date"
                        type="date"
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
                        className="w-full py-3.5 mt-6 text-lg font-bold text-white transition-all transform rounded-lg bg-gradient-to-r from-[#e63946] to-[#fca311] hover:opacity-90 hover:-translate-y-0.5 shadow-md"
                    >
                        S'inscrire
                    </button>

                    <p className="mt-6 text-sm text-center text-gray-500">
                        Déjà un compte ? <span onClick={() => navigate("/auth")} className="font-bold text-[#e63946] cursor-pointer hover:underline">Se connecter</span>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Register;