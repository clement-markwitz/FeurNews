import { useNavigate } from "react-router";
import logo from "../assets/Logo.png";

/**
 * The landing page component
 * @returns {JSX.Element} The landing page component
 */
const Landing = () => {
    const navigate = useNavigate();

    const primaryBtn = "w-full max-w-sm py-3.5 font-bold text-white rounded-full bg-gradient-to-r from-[#e63946] to-[#fca311] hover:opacity-90 active:scale-95 transition-all shadow-lg text-center cursor-pointer text-lg";
    const outlineBtn = "w-full max-w-sm py-3.5 font-bold rounded-full border border-gray-200 text-[#e63946] bg-white hover:bg-gray-50 active:scale-95 transition-all text-center cursor-pointer text-lg";

    return (
        <div className="flex flex-col lg:flex-row min-h-screen bg-white">
            <div className="hidden lg:flex flex-1 items-center justify-center bg-gray-50 border-r border-gray-100">
                <img src={logo} alt="FeurNews Large Logo" className="w-2/3 max-w-md object-contain" />
            </div>

            <div className="flex-1 flex flex-col justify-center px-6 py-10 sm:p-12 lg:p-16">
                <div className="max-w-xl mx-auto lg:mx-0 w-full">

                    <img
                        src={logo}
                        alt="Logo"
                        className="w-12 h-12 lg:hidden mb-8"
                    />

                    <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-[#1d3557] tracking-tight mb-6 sm:mb-12 leading-tight">
                        Ça se passe <br /> maintenant.
                    </h1>

                    <h2 className="text-2xl sm:text-3xl font-bold text-[#1d3557] mb-8 sm:mb-10">
                        Rejoins FeurNews dès aujourd'hui.
                    </h2>

                    <div className="flex flex-col gap-4">
                        <button onClick={() => navigate("/register")} className={primaryBtn}>
                            Créer un compte
                        </button>

                        <div className="flex items-center my-2 sm:my-4 max-w-sm w-full">
                            <div className="flex-1 border-t border-gray-100"></div>
                            <span className="px-4 text-gray-400 text-sm">ou</span>
                            <div className="flex-1 border-t border-gray-100"></div>
                        </div>

                        <div className="space-y-4 max-w-sm w-full">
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