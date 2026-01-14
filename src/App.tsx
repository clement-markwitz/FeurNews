import './App.css'
import {useState, useEffect, useRef, type JSX} from "react";
import { Route, Routes, Navigate, useNavigate } from "react-router";
import Register from "./pages/Auth/Register.tsx";
import Navbar from "./components/NavBar.tsx";
import Login from "./pages/Auth/Login.tsx";
import Landing from "./pages/Auth/Landing.tsx";
import { Button } from "primereact/button";
import { ConfirmDialog } from "primereact/confirmdialog";
import SearchBar from "./components/SearchBar.tsx";
import AdminRoute from "./components/AdminRoute.tsx";
import AdminDashboard from "./pages/Admin/AdminDashboard.tsx";
import UserProfil from "./pages/Profile/UserProfil.tsx";
import Pages from "./pages/Page/Pages.tsx";
import PageCreate from "./pages/Page/PageCreate.tsx";
import PageDetail from "./pages/Page/PageDetail.tsx";
import PostDetail from "./pages/Post/PostDetail.tsx";
import Search from "./pages/Search/Search.tsx";
import Feed from "./pages/Post/Feed.tsx";
import Following from "./pages/Profile/Following.tsx";
import ConversationsList from "./pages/Conversation/ConversationsList.tsx";
import Suggestions from "./components/Suggestions.tsx";
import ConversationDetail from "./pages/Conversation/ConversationDetail.tsx";
import Page404 from "./pages/Page404.tsx";
import { Toast } from 'primereact/toast';
import { Avatar } from 'primereact/avatar';
import SockJSClient from 'sockjs-client';
import { Client } from "@stomp/stompjs";
import { getUser, getMe, getConversationBetween } from "./services";
import type { MessageData, UserData } from "./types";
import MobileNavbar from "./components/MobileNavBar.tsx";
import logo from './assets/Logo.png';
import ThemeSwitcher from "./components/ThemeSwitcher.tsx";
import logoDark from './assets/feurnews_white.png';

/**
 * The main component of the application
 *
 * @returns {JSX.Element} The main App component
 */
const App = (): JSX.Element => {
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
        if (token) {
            getMe().then(setCurrentUser).catch(console.error);
        }
    }, [token]);

    useEffect(() => {
        if (!token || !currentUser) return;
        const socket = new SockJSClient('http://localhost:8080/ws');
        const client = new Client({
            webSocketFactory: () => socket,
            connectHeaders: { Authorization: `Bearer ${token}` },
            onConnect: () => {
                client.subscribe('/user/queue/messages', async (message) => {
                    const receivedMsg: MessageData = JSON.parse(message.body);
                    if (receivedMsg.from === currentUser.userId) return;
                    try {
                        const sender = await getUser(receivedMsg.from);
                        const conversation = await getConversationBetween(currentUser.userId, sender.userId);
                        const conversationId = conversation?.dmId;
                        const currentPath = window.location.pathname;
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
                                        <span className="font-bold text-gray-900 dark:text-white">{sender?.name || "Nouveau message"}</span>
                                    </div>
                                    <div className="font-medium text-lg my-2 text-gray-900 dark:text-gray-200 break-words w-full">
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
        client.activate();

        return () => {
            client.deactivate();
        };
    }, [token, currentUser, navigate]);

    return (
        <>
            <Toast ref={toastBC} position="bottom-right" className="z-[9999]" />
            <ConfirmDialog />
            <Routes>
                <Route path="/" element={token ? <Navigate to="/home" /> : <Landing />} />

                <Route path="/register" element={<Register setToken={saveToken} />} />
                <Route path="/login" element={<Login token={token} setToken={saveToken} />} />


                <Route path="/*" element={
                    !token ? <Navigate to="/" /> : (
                        <div className="min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
                            <div className="flex justify-center max-w-[1265px] mx-auto">

                                <div className="fixed top-0 left-0 right-0 h-14 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md z-50 flex items-center justify-center border-b border-gray-100 dark:border-gray-800 sm:hidden px-4 transition-colors">
                                    <div className="absolute flex left-4">
                                        <Avatar
                                            image={currentUser?.avatarUrl}
                                            label={!currentUser?.avatarUrl ? currentUser?.username?.charAt(0).toUpperCase() : undefined}
                                            shape="circle"
                                            size="normal"
                                            className="cursor-pointer shadow-sm border border-gray-200 dark:border-gray-700"
                                            onClick={() => navigate('/me')}
                                        />
                                    </div>
                                    <img
                                        src={logo}
                                        alt="FeurNews"
                                        className="h-16 w-auto object-contain cursor-pointer dark:hidden"
                                        onClick={() => {
                                            navigate('/home');
                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                        }}
                                    />
                                    <img
                                        src={logoDark}
                                        alt="FeurNews"
                                        className="h-16 w-auto object-contain cursor-pointer hidden dark:block "
                                        onClick={() => {
                                            navigate('/home');
                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                        }}
                                    />

                                    <div className="absolute right-4 "><ThemeSwitcher width={9} height={9}/></div>
                                </div>

                                <header className="hidden sm:flex flex-col items-end flex-grow-0 sm:w-20 xl:w-72 sticky top-0 h-screen overflow-y-auto z-20 no-scrollbar">                                    <div className="w-full h-full flex flex-col xl:items-start items-center p-2 xl:pr-8">
                                        <Navbar token={token} setToken={saveToken} />
                                    </div>
                                </header>

                                <main className="flex-grow flex-shrink-1 w-full max-w-[600px] border-x border-gray-100 min-h-screen pb-20 dark:border-gray-800 sm:pb-0 pt-14 sm:pt-0">
                                    <Routes>
                                        <Route path="/home" element={<Feed />} />
                                        <Route path="/search" element={<Search />} />
                                        <Route path="/posts/:id" element={<PostDetail />} />
                                        <Route path="/pages" element={<Pages />} />
                                        <Route path="/pages/create" element={<PageCreate />} />
                                        <Route path="/pages/:id" element={<PageDetail />} />
                                        <Route path="/following/:id" element={<Following />} />
                                        <Route path="/messages" element={<ConversationsList />} />
                                        <Route path="/dashboard" element={
                                            <AdminRoute token={token}>
                                                <AdminDashboard token={token} />
                                            </AdminRoute>
                                        }
                                        />
                                        <Route path="/:id" element={<UserProfil setToken={saveToken} />} />
                                        <Route path="/conv/new/:userId" element={<ConversationDetail />} />
                                        <Route path="/conv/:id" element={<ConversationDetail />} />
                                    </Routes>
                                </main>

                                <aside className="hidden lg:block w-[290px] xl:w-[400px] pl-4 xl:px-8 py-4 sticky top-0 h-screen flex-grow-0 overflow-y-auto no-scrollbar bg-white dark:bg-gray-900 border-l border-gray-100 dark:border-gray-800">
                                    <div className="flex flex-col gap-6 pb-10">
                                        <div className="sticky top-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm z-10 py-1 transition-colors flex items-center gap-3 w-full max-w-lg">
                                            <SearchBar />
                                            <ThemeSwitcher width={12} height={12}/>
                                        </div>

                                        <div className="w-full">
                                            <Suggestions />
                                        </div>

                                    </div>
                                </aside>


                            </div>

                            {token && <MobileNavbar />}
                        </div>
                    )} />
                <Route path="*" element={<Page404 />} />
            </Routes>
        </>
    );
}

export default App;