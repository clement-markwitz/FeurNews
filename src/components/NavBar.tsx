import { Avatar } from 'primereact/avatar';
import logo from '../assets/Logo.png';
import { useNavigate } from "react-router";
import { useRef, useState } from "react";
import { Toast } from 'primereact/toast';
import { Menu } from "primereact/menu";
import { Dialog } from 'primereact/dialog';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { FileUpload } from 'primereact/fileupload';
import type { MenuItem } from "primereact/menuitem";
import { createPost } from "../services/api";

interface NavbarProps {
    token: string | null;
    setToken: (token: string | null) => void;
}

export default function Navbar({ token, setToken }: NavbarProps) {
    const navigate = useNavigate();
    const toast = useRef<Toast>(null);
    const menu = useRef<Menu>(null);
    const isConnected = !!token;

    const [visible, setVisible] = useState(false);
    const [text, setText] = useState('');
    const [theme, setTheme] = useState('');
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    // --- Convert The image in base64
    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = (error) => reject(error);
        });
    };

    const onImageSelect = async (e: any) => {
        const file = e.files[0];
        if (file) {
            try {
                const base64 = await fileToBase64(file);
                setSelectedImage(base64);
                toast.current?.show({ severity: 'info', summary: 'Image chargée', detail: 'Prête à l\'envoi' });
            } catch (error) {
                console.error("Erreur conversion", error);
                toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Problème avec l\'image' });
            }
        }
    };

    const handlePostSubmit = async () => {
        if (!text.trim() && !selectedImage) {
            toast.current?.show({ severity: 'warn', summary: 'Vide', detail: 'Écrivez un message ou mettez une image.' });
            return;
        }

        setLoading(true);

        const payload = {
            text: text,
            theme: theme || "Général",
            images: selectedImage ? [selectedImage] : [],
            likedBy: []
        };

        try {
            await createPost(payload, token);

            toast.current?.show({ severity: 'success', summary: 'Succès', detail: 'Post publié ! 🔥' });

            setText('');
            setTheme('');
            setSelectedImage(null);
            setVisible(false);

            window.location.reload();

        } catch (error) {
            console.error(error);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Impossible de publier le post' });
        } finally {
            setLoading(false);
        }
    };

    const navItems = [
        { label: 'Accueil', icon: 'pi pi-home', path: '/' },
        { label: 'Explorer', icon: 'pi pi-hashtag', path: '/' },
        { label: 'Notifications', icon: 'pi pi-bell', path: '/' },
        { label: 'Messages', icon: 'pi pi-envelope', path: '/' },
        { label: 'Profil', icon: 'pi pi-user', path: '/' },
    ];

    const handleLogout = () => {
        toast.current?.show({ severity: 'info', summary: 'Déconnexion', detail: 'À bientôt !', life: 2000 });
        setTimeout(() => {
            localStorage.removeItem("authToken");
            setToken(null);
            navigate("/login");
        }, 1000);
    };

    const menuItems: MenuItem[] = [
        { label: 'Déconnexion', icon: 'pi pi-sign-out', command: handleLogout }
    ];

    const primaryBtnClass = "w-full py-3 font-bold text-white border-none rounded-full bg-gradient-to-r from-[#e63946] to-[#fca311] hover:opacity-90 transition-all shadow-md cursor-pointer";
    const outlineBtnClass = "w-full py-3 font-bold rounded-full border-2 border-[#e63946] text-[#e63946] bg-transparent hover:bg-red-50 transition-all cursor-pointer";

    const renderDialogFooter = () => {
        return (
            <div className="flex justify-end gap-2">
                <Button label="Annuler" icon="pi pi-times" onClick={() => setVisible(false)} className="p-button-text text-gray-500" />
                <Button label="Publier" icon="pi pi-send" onClick={handlePostSubmit} loading={loading} className="bg-[#e63946] border-[#e63946]" />
            </div>
        );
    };

    return (
        <div className="flex flex-col h-screen sticky top-0 p-4 bg-white">
            <Toast ref={toast} baseZIndex={1000000} appendTo={document.body}/>
            <Menu model={menuItems} popup ref={menu} id="popup_menu" />

            <div className="mb-6 flex justify-center xl:justify-start">
                <img src={logo} alt="Logo" className="w-12 h-12 xl:w-40 xl:h-16 object-cover rounded-full cursor-pointer hover:opacity-80 transition-all" onClick={() => navigate("/")} />
            </div>

            <div className="flex flex-col gap-2 flex-grow">
                {navItems.map((item) => (
                    <button key={item.label} onClick={() => navigate(item.path)} className="flex items-center gap-4 p-3 rounded-full text-[#1d3557] hover:bg-gray-50 hover:text-[#e63946] transition-all group">
                        <i className={`${item.icon} text-2xl group-hover:scale-110 transition-transform`}></i>
                        <span className="hidden xl:inline text-xl font-bold">{item.label}</span>
                    </button>
                ))}

                <button
                    onClick={() => isConnected ? setVisible(true) : navigate('/login')}
                    className={`mt-4 hidden xl:block ${primaryBtnClass}`}
                >
                    Post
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
                        <div onClick={(event) => menu.current?.toggle(event)} aria-controls="popup_menu" aria-haspopup className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-full cursor-pointer transition-all border border-transparent hover:border-gray-200 select-none">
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

            <Dialog
                header="Créer un post"
                visible={visible}
                style={{ width: '50vw' }}
                breakpoints={{ '960px': '75vw', '641px': '90vw' }}
                onHide={() => setVisible(false)}
                footer={renderDialogFooter()}
            >
                <div className="flex flex-col gap-4">
                    {/* Champ Thème */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="theme" className="font-bold text-gray-600">Thème</label>
                        <InputText
                            id="theme"
                            value={theme}
                            onChange={(e) => setTheme(e.target.value)}
                            placeholder="Ex: Humour, Tech..."
                            className="w-full"
                        />
                    </div>

                    {/* Champ Texte */}
                    <div className="flex flex-col gap-2">
                        <label htmlFor="text" className="font-bold text-gray-600">Votre message</label>
                        <InputTextarea
                            id="text"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            rows={5}
                            autoResize
                            placeholder="Quoi de neuf ?"
                            className="w-full"
                        />
                    </div>

                    {/* Upload Image PrimeReact */}
                    <div className="flex flex-col gap-2">
                        <label className="font-bold text-gray-600">Image</label>
                        <div className="flex items-center gap-4">
                            <FileUpload
                                mode="basic"
                                name="demo[]"
                                accept="image/*"
                                maxFileSize={1000000}
                                onSelect={onImageSelect} // Capture le fichier ici
                                auto={false} // Empêche l'upload automatique XHR, on veut juste le fichier
                                chooseLabel="Choisir une image"
                                className="p-button-outlined p-button-secondary"
                            />

                            {/* Prévisualisation */}
                            {selectedImage && (
                                <div className="relative">
                                    <img src={selectedImage} alt="Preview" className="w-16 h-16 object-cover rounded border" />
                                    <button
                                        onClick={() => setSelectedImage(null)}
                                        className="absolute -top-2 -right-2 bg-red-500 text-black rounded-full w-5 h-5 flex items-center justify-center text-xs"
                                    >
                                        X
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </Dialog>
        </div>
    );
}