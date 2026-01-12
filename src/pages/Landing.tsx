import { useNavigate } from "react-router";
import logo from "../assets/Logo.png";

/**
 * The landing page component
 * @returns {JSX.Element} The landing page component
 */
const Landing = () => {
    const navigate = useNavigate();

    const primaryBtn = "w-full max-w-sm py-3 font-bold text-white rounded-full bg-gradient-to-r from-[#e63946] to-[#fca311] hover:opacity-90 transition-all shadow-lg text-center cursor-pointer";
    const outlineBtn = "w-full max-w-sm py-3 font-bold rounded-full border border-gray-200 text-[#e63946] bg-white hover:bg-gray-50 transition-all text-center cursor-pointer";

    return (
        <div className="flex flex-col lg:flex-row min-h-screen bg-white">
            <div className="hidden lg:flex flex-1 items-center justify-center bg-gray-50 border-r border-gray-100">
                <img src={logo} alt="FeurNews Large Logo" className="w-2/3 max-w-md object-contain" />
            </div>
            <div className="flex-1 flex flex-col justify-center p-8 lg:p-16">
                <div className="max-w-xl">
                    <img src={logo} alt="Logo" className="w-16 h-16 lg:hidden mb-12" />

                    <h1 className="text-5xl lg:text-7xl font-black text-[#1d3557] tracking-tight mb-12">
                        Ça se passe <br /> maintenant.
                    </h1>

                    <h2 className="text-3xl font-bold text-[#1d3557] mb-10">
                        Rejoins FeurNews dès aujourd'hui.
                    </h2>

                    <div className="flex flex-col gap-4">
                        <button onClick={() => navigate("/register")} className={primaryBtn}>
                            Créer un compte
                        </button>

                        <div className="flex items-center my-4 max-w-sm">
                            <div className="flex-1 border-t border-gray-100"></div>
                            <span className="px-4 text-gray-400 text-sm">ou</span>
                            <div className="flex-1 border-t border-gray-100"></div>
                        </div>

                        <div className="space-y-4">
                            <p className="text-[#1d3557] font-bold text-lg">Déjà inscrit ?</p>
                            <button onClick={() => navigate("/login")} className={outlineBtn}>
                                Se connecter
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Landing;