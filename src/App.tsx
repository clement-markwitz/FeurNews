import './App.css'
import { useState, useEffect, useRef } from "react";
import { Route, Routes, Navigate,useNavigate } from "react-router";
import Register from "./components/Register.tsx";
import Navbar from "./components/NavBar.tsx";
import Login from "./components/Login.tsx";
import Landing from "./pages/Landing.tsx";
import { Button } from "primereact/button";
import { ConfirmDialog } from "primereact/confirmdialog";
import SearchBar from "./components/SearchBar.tsx";
import AdminRoute from "./components/AdminRoute.tsx";
import AdminDashboard from "./pages/AdminDashboard.tsx";
import UserProfil from "./pages/UserProfil.tsx";
import Pages from "./pages/Pages.tsx";
import CreatePage from "./pages/CreatePage.tsx";
import PageDetail from "./pages/PageDetail.tsx";
import PostDetail from "./components/PostDetail.tsx";
import Search from "./pages/Search.tsx";
import Feed from "./pages/Feed.tsx";
import Following from "./pages/Following.tsx";
import Conversations from "./pages/Conversations.tsx";
import Suggestions from "./components/Suggestions.tsx";
import ConversationPage from "./pages/ConversationPage.tsx";
import Page404 from "./pages/Page404.tsx";
import { Toast } from 'primereact/toast';
import { Avatar } from 'primereact/avatar';
import SockJSClient from 'sockjs-client';
import { Client } from "@stomp/stompjs";
import { getUser, getMe, getConversationBetween } from "./services";
import type { MessageData, UserData} from "./types";

/**
 * The main component of the application
 * @returns The main component of the application
 */
function App() {
    const [token, setToken] = useState<string | null>(localStorage.getItem('authToken'));
    const toastBC = useRef<Toast>(null);
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState<UserData | null>(null);

    const saveToken = (newToken: string | null) => {
        if (newToken) {
            localStorage.setItem('authToken', newToken);
        } else {
            localStorage.removeItem('authToken');
        }
        setToken(newToken);
    };

    useEffect(() => {
        if(token) {
            getMe().then(setCurrentUser).catch(console.error);
        }
    }, [token]);

    useEffect(() => {
        if (!token || !currentUser) return;
        // le websocket pour recevoir une notification par tout sur le site
        // avec stompjs
        const socket = new SockJSClient('http://localhost:8080/ws');
        const client = new Client({
            webSocketFactory: () => socket,
            connectHeaders: { Authorization: `Bearer ${token}` },
            onConnect: () => {
                // permet de sabonner (se cnnecter ) au canal /user est pour l'utilisateur connecté , / queue pour des messages 1 par 1 et /messages pour un discution de type message
                client.subscribe('/user/queue/messages', async (message) => {
                    const receivedMsg: MessageData = JSON.parse(message.body);

                    if (receivedMsg.from === currentUser.userId) return;

                    try {
                        const sender = await getUser(receivedMsg.from);
                        const conversation = await getConversationBetween(currentUser.userId, sender.userId);
                        const conversationId = conversation?.dmId;
                        //permet de recuperer l'url de la page actuelle
                        const currentPath = window.location.pathname;
                        // si le user est sur la page de la conversation ou le message a ete envoyer il ne recoit pas le toast
                        if (conversationId && currentPath.includes(`/conv/${conversationId}`)) {
                            return;
                        }
                        toastBC.current?.show({
                            sticky: true,
                            content: () => (
                                <div className="flex flex-col items-start flex-1 min-w-[250px]">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Avatar
                                            image={sender?.avatarUrl}
                                            label={!sender?.avatarUrl ? sender?.username?.charAt(0).toUpperCase() : undefined}
                                            shape="circle"
                                            className="bg-orange-500 text-white"
                                        />
                                        <span className="font-bold text-gray-900">{sender?.name || "Nouveau message"}</span>
                                    </div>
                                    <div className="font-medium text-lg my-2 text-gray-900 break-words w-full">
                                        {receivedMsg.text}
                                    </div>
                                    <Button
                                        className="p-button-sm flex mt-2 w-full justify-center"
                                        label="Répondre"
                                        severity="warning"
                                        size="small"
                                        onClick={() => {
                                            toastBC.current?.clear();
                                            if (conversationId) {
                                                navigate(`/conv/${conversationId}`);
                                            } else {
                                                navigate('/messages');
                                            }
                                        }}
                                    />
                                </div>
                            )
                        });
                    } catch (error) {
                        console.error("Erreur lors de la préparation de la notification", error);
                    }
                });
            },
            onStompError: (frame) => {
                console.error('Erreur STOMP: ' + frame.headers['message']);
            }
        });
        //permet de lancer le client
        client.activate();

        return () => {
            client.deactivate();
        };
    }, [token, currentUser, navigate]);

    return (
        <>
            <Toast ref={toastBC} position="bottom-right" className="z-[9999]"/>
            <ConfirmDialog />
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
                                        <Route path="/home" element={<Feed />} />
                                        <Route path="/search" element={<Search />} />
                                        <Route path="/posts/:id" element={<PostDetail />} />
                                        <Route path="/pages" element={<Pages />} />
                                        <Route path="/pages/create" element={<CreatePage />} />
                                        <Route path="/pages/:id" element={<PageDetail />} />
                                        <Route path="/following/:id" element={<Following />} />
                                        <Route path="/messages" element={<Conversations />} />
                                        <Route path="/dashboard" element={
                                            <AdminRoute token={token}>
                                                <AdminDashboard token={token} />
                                            </AdminRoute>
                                        }
                                        />
                                        <Route path="/:id" element={<UserProfil />} />
                                        <Route path="/conv/new/:userId" element={<ConversationPage />} />
                                <Route path="/conv/:id" element={<ConversationPage />} />
                                    </Routes>
                                </main>

                                <aside className="hidden lg:block w-[350px] pl-8 py-4 sticky top-0 h-screen flex-grow-0 overflow-y-auto no-scrollbar">
                                    <div className="flex flex-col gap-6 pb-10">
                                        <div className="sticky top-0 bg-white/95 backdrop-blur-sm z-10 py-1">
                                            <SearchBar />
                                        </div>

                                        <div className="w-full">
                                            <Suggestions />
                                        </div>

                                    </div>
                                </aside>

                            </div>

                            {/* Mobile Navbar */}
                            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 sm:hidden flex justify-around items-center p-3 z-50 pb-safe">
                                <Button icon="pi pi-home" rounded text severity="secondary" aria-label="Home" />
                                <Button icon="pi pi-search" rounded text severity="secondary" aria-label="Search" />
                                <Button icon="pi pi-envelope" rounded text severity="secondary" aria-label="Messages" />
                            </div>
                        </div>
                    )} />
                <Route path="*" element={<Page404 />} />
            </Routes>
        </>
    );
}

export default App;