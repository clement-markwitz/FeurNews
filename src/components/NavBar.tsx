import { Avatar } from 'primereact/avatar';
import logo from '../assets/Logo.png';
import { useNavigate, useLocation } from "react-router";
import { useRef, useState, useEffect } from "react";
import { Toast } from 'primereact/toast';
import { Menu } from "primereact/menu";
import { Dialog } from 'primereact/dialog';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { FileUpload } from 'primereact/fileupload';
import { createPost } from "../services";
import type { MenuItem } from "primereact/menuitem";
import { API_URL } from "../utils/constant";
import { Tag } from 'primereact/tag';
import logoDark from '../assets/feurnews_white.png';
import type {PostData} from "../types";

interface NavbarProps {
    token: string | null;
    setToken: (token: string | null) => void;
}

interface UserProfile {
    role: string;
    username: string;
    avatarUrl?: string;
}

/**
 * The Navbar component
 *
 * @param {token} string | null - The authentication token
 * @constructor
 */
export default function Navbar({ token, setToken }: Readonly<NavbarProps>) {
    const navigate = useNavigate();
    const location = useLocation();
    const toast = useRef<Toast>(null);
    const menu = useRef<Menu>(null);

    const [isAdmin, setIsAdmin] = useState(false);
    const isConnected = !!token;

    const [visible, setVisible] = useState(false);
    const [text, setText] = useState('');
    const [theme, setTheme] = useState('');
    const [selectedImages, setSelectedImages] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [username, setUsername] = useState("Utilisateur");
    const [avatarUrl, setAvatarUrl] = useState<string | undefined>(undefined);

    /**
     * Convert a file to a base64 string
     *
     * @param file File - The file to convert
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
     * Handle image selection
     *
     * @param {e} File[] - The selected files
     * @return {Promise<void>} nothing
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
     * Handle post submission
     *
     * @return {Promise<void>} nothing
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

        window.addEventListener('userUpdated', checkUserRole);

        return () => {
            window.removeEventListener('userUpdated', checkUserRole);
        };
    }, [token]);

    const navItems: {label: string, icon: string, path: string}[] = [
        { label: 'Accueil', icon: 'pi pi-home', path: '/home' },
        { label: 'Communautés', icon: 'pi pi-users', path: '/pages' },
        { label: 'Messages', icon: 'pi pi-envelope', path: '/messages' },
        ...(isAdmin ? [{ label: "Dashboard", icon: 'pi pi-chart-bar', path: '/dashboard' }] : []),
    ];

    /**
     * Handle navigation
     *
     * @param path string - The path to navigate to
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
     * Handle logout
     *
     * @return {void} nothing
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


    const normalItemTemplate = (item: MenuItem, options: any) => {
        const handleClick = (e: React.MouseEvent) => {
            if (options.onClick) {
                options.onClick(e);
            }
        };

        return (
            <a
                className="p-menuitem-link flex align-items-center gap-2 text-gray-700 hover:bg-gray-100 cursor-pointer p-3 w-full no-underline rounded-t-xl transition-all"
                onClick={handleClick}
            >
                <span className={`${item.icon} text-gray-600`}></span>
                <span className="text-gray-700 font-medium">{item.label}</span>
            </a>
        );
    }

    const redItemTemplate = (item: MenuItem, options: any) => {
        const handleClick = (e: React.MouseEvent) => {
            if (options.onClick) {
                options.onClick(e);
            }
        };
        return (
            <a
                className="p-menuitem-link flex align-items-center gap-2 !text-red-600 hover:!bg-red-50 cursor-pointer p-3 w-full no-underline rounded-b-xl transition-all"
                onClick={handleClick}
                style={{ color: '#dc2626' }}
            >
                <span
                    className={`${item.icon} !text-red-600`}
                    style={{ color: '#dc2626' }}
                ></span>
                <span
                    className="!text-red-600"
                    style={{ color: '#dc2626' }}
                >
                    {item.label}
                </span>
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
                <Button label="Annuler" icon="pi pi-times" onClick={() => setVisible(false)} className=" text-white rounded-full border-none" style={{ background: 'linear-gradient(90deg, #e63946, #fca311)' }} />
                <Button label="Publier" icon="pi pi-send" onClick={handlePostSubmit} loading={loading} className="bg-[#e63946] rounded-full border-none" style={{ background: 'linear-gradient(90deg, #e63946, #fca311)' }} />
            </div>
        );
    };

    return (
        <div className="flex flex-col h-screen sticky top-0 p-4 bg-white dark:bg-gray-900 transition-colors duration-300">
            <Toast ref={toast} baseZIndex={1000000} appendTo={document.body} />
            <Menu
                model={menuItems}
                popup
                ref={menu}
                id="popup_menu"
                style={{ marginTop: '-10px', borderRadius: '30px', padding: 0, overflow: 'hidden' }}
            />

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
                {navItems.map((item: {label: string, icon: string, path: string}) => (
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
                                image={avatarUrl || undefined}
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