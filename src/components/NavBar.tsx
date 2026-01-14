import { Avatar } from 'primereact/avatar';
import logo from '../assets/Logo.png';
import { useNavigate, useLocation } from "react-router";
import React, {useRef, useState, useEffect, type JSX} from "react";
import { Toast } from 'primereact/toast';
import { Menu } from "primereact/menu";
import { Dialog } from 'primereact/dialog';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { FileUpload } from 'primereact/fileupload';
import { createPost } from "../services";
import type {MenuItem, MenuItemOptions} from "primereact/menuitem";
import { API_URL } from "../utils/constant";
import { Tag } from 'primereact/tag';
import logoDark from '../assets/feurnews_white.png';
import type {PostData} from "../types";

/**
 * Defines the properties for the Navbar component.
 */
interface NavbarProps {
    /**
     * The authentication token of the current user.
     */
    token: string | null;
    /**
     * Function to update the authentication token.
     */
    setToken: (token: string | null) => void;
}

/**
 * Defines the structure of the user profile data.
 */
interface UserProfile {
    /**
     * The role of the user (e.g., "ROLE_ADMIN", "ROLE_USER").
     */
    role: string;
    /**
     * The username of the user.
     */
    username: string;
    /**
     * The URL of the user's avatar image.
     */
    avatarUrl?: string;
}

interface NavItem {
    label: string,
    icon: string,
    path: string
}

/**
 * A navigation bar component that provides links to different sections of the app,
 * allows post creation, and manages user authentication state.
 *
 * @param token - The authentication token of the current user.
 * @param setToken - Function to update the authentication token.
 * @returns {JSX.Element} The Navbar component.
 */
const Navbar = ({ token, setToken }: Readonly<NavbarProps>): JSX.Element => {
   // Navigation hooks
    const navigate = useNavigate();
    const location = useLocation();

   // Refs
    const toast = useRef<Toast>(null);
    const menu = useRef<Menu>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [visible, setVisible] = useState(false);
    const [text, setText] = useState('');
    const [theme, setTheme] = useState('');
    const [selectedImages, setSelectedImages] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [username, setUsername] = useState("Utilisateur");
    const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);

    const isConnected = !!token;

    /**
     * Converts an uploaded File object to a Base64 string for API transmission.
     *
     * @param {File} file - The file object from the input.
     * @returns {Promise<string>} A promise resolving to the Base64 string representation of the file.
     */
    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = (error) => reject(error);
        });
    };

    /**
     * Handles the selection of images from the FileUpload component.
     * Converts selected files to Base64 and updates the state.
     *
     * @param {object} e - The event object containing the selected files.
     * @param {File[]} e.files - The array of selected files.
     */
    const onImageSelect = async (e: {files: File[]}): Promise<void> => {
        const files = e.files;

        if (files && files.length > 0) {
            try {
                const promises = files.map((file: File) => fileToBase64(file));
                const base64Array = await Promise.all(promises);

                setSelectedImages(base64Array);
                toast.current?.show({ severity: 'info', summary: 'Images chargées', detail: `${base64Array.length} images prêtes` });
            } catch (error) {
                console.error("Erreur conversion", error);
                toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Problème avec les images' });
            }
        }
    };

    /**
     * Submits the new post to the backend API.
     * Validates input (text or images required), sends the request,
     * and handles success (toast, redirect) or failure.
     */
    const handlePostSubmit = async (): Promise<void> => {
        if (!text.trim() && selectedImages.length === 0) {
            toast.current?.show({ severity: 'warn', summary: 'Vide', detail: 'Écrivez un message ou mettez une image.' });
            return;
        }

        setLoading(true);

        const payload: PostData = {
            postId: '',
            text: text,
            theme: theme || "Général",
            images: selectedImages,
            likedBy: []
        };

        try {
            await createPost(payload, token);
            toast.current?.show({ severity: 'success', summary: 'Succès', detail: 'Post publié ! 🔥' });

            setText('');
            setTheme('');
            setSelectedImages([]);
            setVisible(false);

            if (location.pathname === '/home') {
                window.dispatchEvent(new Event('refreshFeed'));
            } else {
                navigate('/home');
            }

        } catch (error) {
            console.error(error);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Impossible de publier le post' });
        } finally {
            setLoading(false);
        }
    };

    /**
     * Fetches user role and profile information on mount or token change.
     * Also sets up an event listener for real-time profile updates.
     */
    useEffect(() => {
        const checkUserRole = async (): Promise<void> => {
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

                    if (data.username) {
                        setUsername(data.username);
                    }
                    if (data.avatarUrl) {
                        setAvatarUrl(data.avatarUrl);
                    }
                }
            } catch (e) {
                console.error(e);
                setIsAdmin(false);
            }
        };

        checkUserRole();

        // Listen for user profile updates (Avatar update)
        window.addEventListener('userUpdated', checkUserRole);

        // Cleanup listener on unmount
        return () => {
            window.removeEventListener('userUpdated', checkUserRole);
        };
    }, [token]);

    const navItems: NavItem[] = [
        { label: 'Accueil', icon: 'pi pi-home', path: '/home' },
        { label: 'Communautés', icon: 'pi pi-users', path: '/pages' },
        { label: 'Messages', icon: 'pi pi-envelope', path: '/messages' },
        ...(isAdmin ? [{ label: "Dashboard", icon: 'pi pi-chart-bar', path: '/dashboard' }] : []),
    ];

    /**
     * Handles navigation clicks.
     * If the user clicks "Home" while already on Home, it triggers a scroll-to-top and feed refresh.
     * @param {string} path - The target path.
     */
    const handleNavigation = (path: string): void => {
        if (path === '/home') {
            if (location.pathname === '/home') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
                window.dispatchEvent(new Event('refreshFeed'));
            } else {
                navigate('/home');
                window.scrollTo(0, 0);
            }
        } else {
            navigate(path);
        }
    };

    /**
     * Handles user logout.
     * Displays a toast notification, clears the auth token, updates state, and redirects to login.
     *
     * @returns {void}
     */
    const handleLogout = (): void => {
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

    const normalItemTemplate = (item: MenuItem, options: MenuItemOptions) => {
        const handleClick = (e: React.MouseEvent) => {
            if (options.onClick) options.onClick(e);
        };

        return (
            <a
                className="p-menuitem-link flex align-items-center gap-2 text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer p-3 w-full no-underline rounded-t-xl transition-all"
                onClick={handleClick}
            >
                <span className={`${item.icon} text-gray-600 dark:text-white`}></span>
                <span className="text-gray-700 dark:text-white font-medium">{item.label}</span>
            </a>
        );
    }

    const redItemTemplate = (item: MenuItem, options: MenuItemOptions) => {
        const handleClick = (e: React.MouseEvent) => {
            if (options.onClick) options.onClick(e);
        };
        return (
            <a
                className="p-menuitem-link flex align-items-center gap-2 !text-red-600 hover:!bg-red-50 dark:hover:!bg-red-900/20 cursor-pointer p-3 w-full no-underline rounded-b-xl transition-all"
                onClick={handleClick}
                style={{ color: '#dc2626' }}
            >
                <span className={`${item.icon} !text-red-600`} style={{ color: '#dc2626' }}></span>
                <span className="!text-red-600" style={{ color: '#dc2626' }}>{item.label}</span>
            </a>
        );
    }
    const menuItems: MenuItem[] = [
        {
            label: 'Profil',
            icon: 'pi pi-user',
            command: handleProfil,
            template: normalItemTemplate
        },
        {
            label: 'Déconnexion',
            icon: 'pi pi-sign-out',
            command: handleLogout,
            template: redItemTemplate
        }
    ];

    const primaryBtnClass = "w-full py-3 font-bold text-white border-none rounded-full bg-gradient-to-r from-[#e63946] to-[#fca311] hover:opacity-90 transition-all shadow-md cursor-pointer";
    const outlineBtnClass = "w-full py-3 font-bold rounded-full border-2 border-[#e63946] text-[#e63946] bg-transparent hover:bg-red-50 transition-all cursor-pointer dark:hover:bg-gray-800";

    const renderDialogFooter = () => {
        return (
            <div className="flex justify-end gap-2">
                <Button label="Annuler" icon="pi pi-times" onClick={() => setVisible(false)} className=" text-white rounded-full !border-none" style={{ background: 'linear-gradient(90deg, #e63946, #fca311)' }} />
                <Button label="Publier" icon="pi pi-send" onClick={handlePostSubmit} loading={loading} className="bg-[#e63946] rounded-full !border-none" style={{ background: 'linear-gradient(90deg, #e63946, #fca311)' }} />
            </div>
        );
    };

    return (
        <div className="flex flex-col h-screen sticky top-0 p-4 bg-white dark:bg-gray-900 transition-colors duration-300">
            <Toast ref={toast} baseZIndex={1000000} appendTo={document.body} />
            <Menu model={menuItems} popup ref={menu} id="popup_menu" style={{ marginTop: '-10px', borderRadius: '30px', padding: 0, overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />

            <div className="mb-6 flex justify-center xl:justify-start">
                <img
                    src={logo}
                    alt="Logo"
                    className="w-12 h-12 xl:w-40 xl:h-16 object-cover rounded-full cursor-pointer hover:opacity-80 transition-all block dark:hidden"
                    onClick={() => navigate("/")}
                />

                <img
                    src={logoDark}
                    alt="Logo"
                    className="w-12 h-12 xl:w-40 xl:h-16 object-cover rounded-full cursor-pointer hover:opacity-80 transition-all hidden dark:block"
                    onClick={() => navigate("/")}
                />
            </div>

            <div className="flex flex-col gap-2 flex-grow">
                {navItems.map((item: NavItem) => (
                    <button
                        key={item.label}
                        onClick={() => handleNavigation(item.path)}
                        className={`flex items-center gap-4 p-3 rounded-full hover:bg-gray-50 dark:hover:bg-gray-800 transition-all group cursor-pointer 
                            ${item.label === 'Dashboard' ? 'text-[#e63946] font-bold' : 'text-[#1d3557] dark:text-gray-200 hover:text-[#e63946] dark:hover:text-[#e63946]'}`}
                    >
                        <i className={`${item.icon} text-2xl group-hover:scale-110 transition-transform`}></i>
                        <span className="hidden xl:inline text-xl font-bold">{item.label}</span>
                    </button>
                ))}

                <button
                    onClick={() => isConnected ? setVisible(true) : navigate('/login')}
                    className={`mt-4 hidden xl:block ${primaryBtnClass}`}
                >
                    Poster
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
                            className="flex items-center gap-3 p-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full cursor-pointer transition-all border border-transparent hover:border-gray-200 dark:hover:border-gray-700 select-none"
                        >
                            <Avatar
                                image={avatarUrl ?? undefined}
                                label={(!avatarUrl && username) ? username.charAt(0).toUpperCase() : undefined}
                                icon={(!avatarUrl && !username) ? "pi pi-user" : undefined}
                                size="large"
                                shape="circle"
                                className="flex-shrink-0 font-bold text-white flex items-center justify-center"
                                style={{ backgroundColor: !avatarUrl ? '#e63946' : '#e5e7eb' }}
                            />
                            <div className="hidden xl:flex flex-col">
                                <div className="flex items-center gap-2">
                                    <span className="font-bold text-[#1d3557] dark:text-white">{username}</span>
                                    {isAdmin && <Tag value="Admin" rounded />}
                                </div>
                                <span className="text-gray-500 text-sm">@{username}</span>
                            </div>
                            <i className="pi pi-ellipsis-h ml-auto hidden xl:block text-gray-400"></i>
                        </div>
                    </div>
                )}
            </div>

            <Dialog
                header="Créer un post"
                visible={visible}
                style={{ width: '50vw' }}
                breakpoints={{ '960px': '75vw', '641px': '90vw' }}
                onHide={() => setVisible(false)}
                footer={renderDialogFooter()}
                contentClassName="dark:bg-gray-900"
                headerClassName="dark:bg-gray-900 dark:text-white"
                pt={{
                    header: { className: 'dark:bg-gray-900 dark:text-white' },
                    content: { className: 'dark:bg-gray-900 dark:text-white' },
                    footer: { className: 'dark:bg-gray-900 dark:text-white'},

                }}
            >
                <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                        <label htmlFor="theme" className="font-bold text-gray-600 dark:text-gray-300">Thème</label>
                        <InputText
                            id="theme"
                            value={theme}
                            onChange={(e) => setTheme(e.target.value)}
                            placeholder="Ex: Humour, Tech..."
                            className="w-full dark:bg-gray-800 dark:text-white dark:border-gray-700"
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <label htmlFor="text" className="font-bold text-gray-600 dark:text-gray-300">Votre message</label>
                        <InputTextarea
                            id="text"
                            value={text}
                            pt={{ root: { className: 'dark:bg-gray-800 dark:text-white dark:border-gray-700' } }}
                            onChange={(e) => setText(e.target.value)}
                            rows={5}
                            autoResize
                            placeholder="Quoi de neuf ?"
                            className="w-full dark:bg-gray-800 dark:text-white dark:border-gray-700"
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <label className="font-bold text-gray-600 dark:text-gray-300">Image</label>
                        <div className="flex items-center gap-4">
                            <FileUpload
                                mode="advanced"
                                name="images[]"
                                accept="image/*"
                                maxFileSize={1000000}
                                multiple={true}
                                onSelect={onImageSelect}
                                auto={false}
                                chooseLabel="Choisir des images"
                                uploadLabel="Télécharger"
                                cancelLabel="Annuler"
                                className=""
                                pt={{ root: { className: 'dark:bg-gray-800 dark:text-white dark:border-gray-700' }, buttonbar: { className: 'dark:bg-gray-800' }, content: { className: 'dark:bg-gray-800 dark:text-white' } }}
                            />
                        </div>
                    </div>
                </div>
            </Dialog>
        </div>
    );
}

export default Navbar;