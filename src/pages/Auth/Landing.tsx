import { useNavigate } from "react-router";
import logo from "../../assets/Logo.png";
import logoWhite from "../../assets/feurnews_white.png";
import type {JSX} from "react";

/**
 * Landing page component for user authentication entry point.
 *
 * @returns {JSX.Element} The Landing component.
 */
const Landing = (): JSX.Element => {
    const navigate = useNavigate();

    const primaryBtn = "w-full max-w-sm py-3.5 font-bold text-white rounded-full bg-gradient-to-r from-[#e63946] to-[#fca311] hover:opacity-90 active:scale-95 transition-all shadow-lg text-center cursor-pointer text-lg";
    const outlineBtn = "w-full max-w-sm py-3.5 font-bold rounded-full border border-gray-200 dark:border-gray-700 text-[#e63946] dark:text-white bg-white dark:bg-transparent hover:bg-gray-50 dark:hover:bg-gray-800 active:scale-95 transition-all text-center cursor-pointer text-lg";

    return (
        <div className="flex flex-col lg:flex-row min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">

            <div className="hidden lg:flex flex-1 relative items-center justify-center bg-gray-50 dark:bg-[#0a0a0a] border-r border-gray-100 dark:border-gray-800 transition-colors overflow-hidden">

                <div className="absolute inset-0 opacity-0 dark:opacity-20 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]"></div>

                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-[#e63946] rounded-full blur-[120px] opacity-0 dark:opacity-20 animate-pulse"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/3 -translate-y-1/3 w-64 h-64 bg-[#fca311] rounded-full blur-[100px] opacity-0 dark:opacity-20 animate-pulse delay-75"></div>

                <div className="relative z-10 p-10">
                    <img
                        src={logo}
                        alt="FeurNews Logo"
                        className="w-full max-w-md object-contain dark:hidden drop-shadow-xl"
                    />
                    <img
                        src={logoWhite}
                        alt="FeurNews Logo Dark"
                        className="w-full max-w-md object-contain hidden dark:block drop-shadow-2xl"
                    />
                </div>
            </div>

            <div className="flex-1 flex flex-col justify-center px-6 py-10 sm:p-12 lg:p-16 relative z-20 bg-white dark:bg-gray-900">
                <div className="max-w-xl mx-auto lg:mx-0 w-full">

                    <div className="lg:hidden mb-8">
                        <img src={logo} alt="Logo" className="w-12 h-12 dark:hidden" />
                        <img src={logoWhite} alt="Logo" className="w-12 h-12 hidden dark:block" />
                    </div>

                    <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-[#1d3557] dark:text-white tracking-tight mb-6 sm:mb-12 leading-tight">
                        Ça se passe <br /> maintenant.
                    </h1>

                    <h2 className="text-2xl sm:text-3xl font-bold text-[#1d3557] dark:text-gray-200 mb-8 sm:mb-10">
                        Rejoins FeurNews dès aujourd'hui.
                    </h2>

                    <div className="flex flex-col gap-4">
                        <button onClick={() => navigate("/register")} className={primaryBtn}>
                            Créer un compte
                        </button>

                        <div className="flex items-center my-2 sm:my-4 max-w-sm w-full">
                            <div className="flex-1 border-t border-gray-100 dark:border-gray-800"></div>
                            <span className="px-4 text-gray-400 dark:text-gray-500 text-sm">ou</span>
                            <div className="flex-1 border-t border-gray-100 dark:border-gray-800"></div>
                        </div>

                        <div className="space-y-4 max-w-sm w-full">
                            <p className="text-[#1d3557] dark:text-gray-300 font-bold text-lg">Déjà inscrit ?</p>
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