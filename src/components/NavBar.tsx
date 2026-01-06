import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import logo from '../assets/Logo.png';

export default function Navbar() {

    // Variable pour simuler l'état de connexion.
    // Passe-la à 'true' pour voir l'affichage du profil.
    const isConnected = false;

    const navItems = [
        { label: 'Accueil', icon: 'pi pi-home' },
        { label: 'Explorer', icon: 'pi pi-hashtag' },
        { label: 'Notifications', icon: 'pi pi-bell' },
        { label: 'Messages', icon: 'pi pi-envelope' },
        { label: 'Profil', icon: 'pi pi-user' },
    ];

    return (
        <div className="flex flex-column h-screen sticky top-0 p-3 border-right-1 surface-border"
             style={{ width: '275px', minWidth: '80px' }}>

            {/* LOGO */}
            <div className="mb-4 pl-2">
                <img
                    src={logo}
                    alt="Logo"
                    style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }}
                    className="cursor-pointer hover:opacity-80 transition-duration-200"
                />
            </div>

            {/* NAVIGATION */}
            <div className="flex flex-column gap-2 flex-grow-1">
                {navItems.map((item) => (
                    <Button
                        key={item.label}
                        className="p-button-text p-button-plain text-xl justify-content-start border-round-3xl pl-3 pr-5 py-3 w-min hover:surface-200 transition-duration-200"
                        style={{ color: 'var(--text-color)' }}
                    >
                        <i className={`${item.icon} text-2xl mr-3`}></i>
                        <span className="hidden md:inline font-bold">{item.label}</span>
                    </Button>
                ))}

                <Button
                    label="Feurnews"
                    className="mt-4 border-round-3xl font-bold text-lg py-3 w-10 shadow-none text-white transition-colors transition-duration-300"
                    style={{ backgroundColor: 'var(--brand-color)', border: 'none' }}
                />
            </div>

            {/* ZONE AUTHENTIFICATION OU PROFIL */}
            <div className="mt-auto">
                {!isConnected ? (
                    // Affichage si NON connecté
                    <div className="flex flex-column gap-3 w-full pb-2">
                        <Button
                            label="Se connecter"
                            className="p-button-outlined font-bold border-round-3xl w-full"
                            style={{ color: 'var(--brand-color)', borderColor: 'var(--brand-color)' }}
                        />
                        <Button
                            label="S'inscrire"
                            className="font-bold border-round-3xl w-full border-none text-white"
                            style={{ backgroundColor: 'var(--brand-color)' }}
                        />
                    </div>
                ) : (
                    // Affichage si connecté
                    <div className="flex align-items-center gap-3 p-3 hover:surface-200 border-round-3xl cursor-pointer transition-duration-200">
                        <Avatar icon="pi pi-user" size="large" shape="circle" className="surface-300" />
                        <div className="hidden md:flex flex-column">
                            <span className="font-bold">Pseudo</span>
                            <span className="text-500 text-sm">@pseudo</span>
                        </div>
                        <i className="pi pi-ellipsis-h ml-auto hidden md:block"></i>
                    </div>
                )}
            </div>
        </div>
    );
}