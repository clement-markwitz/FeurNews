import { Avatar } from 'primereact/avatar';
import logo from '../assets/Logo.png';
import { useNavigate } from "react-router";
import { useRef, useState, useEffect } from "react";
import { Toast } from 'primereact/toast';
import { Menu } from "primereact/menu";
import type { MenuItem } from "primereact/menuitem";
import { API_URL } from "../utils/constant";

interface NavbarProps {
    token: string | null;
    setToken: (token: string | null) => void;
}

interface UserProfile {
    role: string;
}

export default function Navbar({ token, setToken }: NavbarProps) {
    const navigate = useNavigate();
    const toast = useRef<Toast>(null);
    const menu = useRef<Menu>(null);

    const [isAdmin, setIsAdmin] = useState(false);
    const isConnected = !!token;

    useEffect(() => {
        const checkUserRole = async () => {
            if (!token) {
                setIsAdmin(false);
                return;
            }

            try {
                const res = await fetch(`${API_URL}/users/me`, {
                    method: "GET",
                    headers: { "Authorization": `Bearer ${token}` }
                });

                if (res.ok) {
                    const data: UserProfile = await res.json();
                    if (data.role === "ROLE_ADMIN") {
                        setIsAdmin(true);
                    } else {
                        setIsAdmin(false);
                    }
                }
            } catch (e) {
                setIsAdmin(false);
            }
        };

        checkUserRole();
    }, [token]);

    const navItems = [
        { label: 'Accueil', icon: 'pi pi-home', path: '/' },
        { label: 'Explorer', icon: 'pi pi-hashtag', path: '/' },
        { label: 'Notifications', icon: 'pi pi-bell', path: '/' },
        { label: 'Messages', icon: 'pi pi-envelope', path: '/' },
        { label: 'Profil', icon: 'pi pi-user', path: '/' },
        ...(isAdmin ? [{ label: "Dashboard", icon: 'pi pi-chart-bar', path: '/dashboard' }] : []),
    ];

    const handleLogout = () => {
        toast.current?.show({ severity: 'info', summary: 'Déconnexion', detail: 'À bientôt !', life: 1000 });
        setTimeout(() => {
            localStorage.removeItem("authToken");
            setToken(null);
            navigate("/login");
            setIsAdmin(false);
        }, 1000);
    };

    const handleProfil = () => {
        navigate("/me");
    };

    const menuItems: MenuItem[] = [
        {
            label: 'Déconnexion',
            icon: 'pi pi-sign-out',
            command: handleLogout
        },
        {
            label: 'profil',
            icon: 'pi pi-user',
            command: handleProfil
        }
    ];

    const primaryBtnClass = "w-full py-3 font-bold text-white border-none rounded-full bg-gradient-to-r from-[#e63946] to-[#fca311] hover:opacity-90 transition-all shadow-md";
    const outlineBtnClass = "w-full py-3 font-bold rounded-full border-2 border-[#e63946] text-[#e63946] bg-transparent hover:bg-red-50 transition-all";

    return (
        <div className="flex flex-col h-screen sticky top-0 p-4 bg-white">
            <Toast ref={toast} />
            <Menu model={menuItems} popup ref={menu} id="popup_menu" />

            <div className="mb-6 flex justify-center xl:justify-start">
                <img
                    src={logo}
                    alt="Logo"
                    className="w-12 h-12 xl:w-40 xl:h-16 object-cover rounded-full cursor-pointer hover:opacity-80 transition-all"
                    onClick={() => navigate("/")}
                />
            </div>

            <div className="flex flex-col gap-2 flex-grow">
                {navItems.map((item) => (
                    <button
                        key={item.label}
                        onClick={() => navigate(item.path)}
                        // J'ai gardé la version avec le style dynamique (rouge pour Dashboard)
                        className={`flex items-center gap-4 p-3 rounded-full hover:bg-gray-50 transition-all group 
                            ${item.label === 'Dashboard' ? 'text-[#e63946] font-bold' : 'text-[#1d3557] hover:text-[#e63946]'}`}
                    >
                        <i className={`${item.icon} text-2xl group-hover:scale-110 transition-transform`}></i>
                        <span className="hidden xl:inline text-xl font-bold">{item.label}</span>
                    </button>
                ))}

                <button className={`mt-4 hidden xl:block ${primaryBtnClass}`}>
                    Feurnews
                </button>
            </div>

            <div className="mt-auto">
                {!isConnected ? (
                    <div className="flex flex-col gap-3 w-full">
                        <button className={outlineBtnClass} onClick={() => navigate("/login")}>Connexion</button>
                        <button className={primaryBtnClass} onClick={() => navigate("/register")}>S'inscrire</button>
                    </div>
                ) : (
                    <div className="flex flex-col gap-3 w-full">
                        <div
                            onClick={(event) => menu.current?.toggle(event)}
                            aria-controls="popup_menu"
                            aria-haspopup
                            className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-full cursor-pointer transition-all border border-transparent hover:border-gray-200 select-none"
                        >
                            <Avatar icon="pi pi-user" size="large" shape="circle" className="bg-gray-200" />
                            <div className="hidden xl:flex flex-col">
                                <span className="font-bold text-[#1d3557]">Pseudo</span>
                                <span className="text-gray-500 text-sm">@pseudo</span>
                            </div>
                            <i className="pi pi-ellipsis-h ml-auto hidden xl:block text-gray-400"></i>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}