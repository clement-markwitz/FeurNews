import './App.css'
import { useState, useEffect } from "react";
import { Route, Routes, Navigate } from "react-router";
import Register from "./components/Register.tsx";
import Home from "./pages/Home.tsx";
import Navbar from "./components/NavBar.tsx";
import Login from "./components/Login.tsx";
import Landing from "./pages/Landing.tsx";
import { Button } from "primereact/button";
import SearchBar from "./components/SearchBar.tsx";
import AdminRoute from "./components/AdminRoute.tsx";
import AdminDashboard from "./pages/AdminDashboard.tsx";
import UserProfil from "./pages/UserProfil.tsx";
import Pages from "./pages/Pages.tsx";
import { API_URL } from "./utils/constant.ts";
import CreatePage from "./pages/CreatePage.tsx";
import CreateConversation from "./pages/CreateConversation.tsx";
import Conversations from "./pages/Conversations.tsx";
import ConversationDetail from "./pages/ConversationDetail.tsx";
import PageDetail from "./pages/PageDetail.tsx";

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

    // New: Validate token on startup
    useEffect(() => {
        if (!token) return;

        const validateToken = async () => {
            try {
                // We use a simple fetch to a secure endpoint
                const res = await fetch(`${API_URL}/users/me`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.status === 401 || res.status === 403) {
                    saveToken(null);
                }
            } catch {
                // Network error, keep token for now or decide logic
            }
        };
        validateToken();
    }, [token]);

    return (
        <Routes>
            <Route path="/" element={token ? <Navigate to="/home" /> : <Landing />} />

            <Route path="/register" element={<Register setToken={saveToken} />} />
            <Route path="/login" element={<Login token={token} setToken={saveToken} />} />

            <Route path="/*" element={
                !token ? <Navigate to="/" /> : (
                    <div className="min-h-screen bg-white">
                        <div className="flex justify-center max-w-[1265px] mx-auto">
                            <header className="hidden sm:flex flex-col items-end flex-grow-0 sm:w-20 xl:w-72 sticky top-0 h-screen overflow-y-auto z-20">
                                <div className="w-full h-full flex flex-col xl:items-start items-center p-2 xl:pr-8">
                                    <Navbar token={token} setToken={saveToken} />
                                </div>
                            </header>

                            <main className="flex-grow flex-shrink-1 w-full max-w-[600px] border-x border-gray-100 min-h-screen pb-20 sm:pb-0">
                                <Routes>
                                    <Route path="/home" element={<Home />} />
                                    <Route path="/pages" element={<Pages />} />
                                    <Route path="/pages/create" element={<CreatePage />} />
                                    <Route path="/pages/:id" element={<PageDetail />} />
                                    <Route path="/conversations" element={<Conversations />} />
                                    <Route path="/conversations/create" element={<CreateConversation />} />
                                    <Route path="/conversations/:id" element={<ConversationDetail />} />
                                    <Route path="/dashboard" element={
                                        <AdminRoute token={token}>
                                            <AdminDashboard token={token} />
                                        </AdminRoute>
                                    }
                                    />
                                    <Route path="/:id" element={<UserProfil />} />
                                </Routes>
                            </main>

                            <aside className="hidden lg:block w-[350px] pl-8 py-4 sticky top-0 h-screen flex-grow-0">
                                {/* Placeholder */}
                                <SearchBar />
                            </aside>

                        </div>

                        {/* Navbar Mobile */}
                        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 sm:hidden flex justify-around items-center p-3 z-50 pb-safe">
                            <Button icon="pi pi-home" rounded text severity="secondary" aria-label="Home" />
                            <Button icon="pi pi-search" rounded text severity="secondary" aria-label="Search" />
                            <Button icon="pi pi-envelope" rounded text severity="secondary" aria-label="Messages" />
                        </div>
                    </div>
                )} />
        </Routes>
    );
}

export default App;