
import { useState } from 'react';

export default function LoginForm() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Login attempt:', { username, password });
        // Handle login logic here
    };

    const inputStyle = "w-full px-4 py-3 text-gray-700 bg-gray-50 border border-gray-200 rounded-lg focus:bg-white focus:outline-none focus:border-[#e63946] focus:ring-1 focus:ring-[#e63946] transition-all duration-200";

    return (
        <div className="flex items-center justify-center w-full">
            <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl">
                <h2 className="mb-8 text-3xl font-extrabold text-center text-[#1d3557]">
                    Connexion <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#e63946] to-[#fca311]">FeurNews</span>
                </h2>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label htmlFor="username" className="sr-only">Username</label>
                        <input
                            id="username"
                            className={inputStyle}
                            name="username"
                            placeholder="Nom d'utilisateur"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="password" className="sr-only">Password</label>
                        <input
                            id="password"
                            className={inputStyle}
                            name="password"
                            type="password"
                            placeholder="Mot de passe"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full py-3.5 mt-6 text-lg font-bold text-white transition-all transform rounded-lg bg-gradient-to-r from-[#e63946] to-[#fca311] hover:opacity-90 hover:-translate-y-0.5 shadow-md"
                    >
                        Se connecter
                    </button>

                    <p className="mt-6 text-sm text-center text-gray-500">
                        Pas encore de compte ? <span className="font-bold text-[#e63946] cursor-pointer hover:underline">S'inscrire</span>
                    </p>
                </form>
            </div>
        </div>
    );
}
