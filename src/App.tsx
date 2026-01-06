import './App.css'
import { useState } from "react";
import { Route, Routes, Navigate } from "react-router";
import Register from "./components/Register.tsx";
import Home from "./pages/Home.tsx";
import Navbar from "./components/NavBar.tsx";
import Login from "./components/Login.tsx";
import Landing from "./pages/Landing.tsx"; // Import de la nouvelle page
import { Button } from "primereact/button";

function App() {
    const [token, setToken] = useState<string | null>(localStorage.getItem('authToken'));

    const saveToken = (newToken: string | null) => {
        if (newToken) {
            localStorage.setItem('authToken', newToken);
        } else {
            localStorage.removeItem('authToken');
        }
        setToken(newToken);
    };

    return (
        <Routes>
            {/* Si pas de token, on affiche Landing. Sinon, on redirige vers le flux principal */}
            <Route path="/" element={token ? <Navigate to="/home" /> : <Landing />} />

            <Route path="/register" element={<Register setToken={saveToken} />} />
            <Route path="/login" element={<Login token={token} setToken={saveToken}/> }/>

            {/* Routes protégées (Layout avec Navbar) */}
            <Route path="/*" element={
                !token ? <Navigate to="/" /> : (
                    <div className="min-h-screen bg-white">
                        <div className="flex justify-center max-w-[1265px] mx-auto">
                            <header className="hidden sm:flex flex-col items-end flex-grow-0 sm:w-20 xl:w-72 sticky top-0 h-screen overflow-y-auto z-20">
                                <div className="w-full h-full flex flex-col xl:items-start items-center p-2 xl:pr-8">
                                    <Navbar />
                                </div>
                            </header>

                            <main className="flex-grow flex-shrink-1 w-full max-w-[600px] border-x border-gray-100 min-h-screen pb-20 sm:pb-0">
                                <Routes>
                                    <Route path="/home" element={<Home />} />
                                    {/* Tu peux ajouter /profile, /settings, etc. ici */}
                                </Routes>
                            </main>

                            <aside className="hidden lg:block w-[350px] pl-8 py-4 sticky top-0 h-screen flex-grow-0">
                                {/* Placeholder pour les tendances */}
                            </aside>
                        </div>

                        {/* Navbar Mobile */}
                        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 sm:hidden flex justify-around items-center p-3 z-50 pb-safe">
                            <Button icon="pi pi-home" rounded text severity="secondary" />
                            <Button icon="pi pi-search" rounded text severity="secondary" />
                            <Button icon="pi pi-envelope" rounded text severity="secondary" />
                        </div>
                    </div>
                )
            } />
        </Routes>
    );
}

export default App;