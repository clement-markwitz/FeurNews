import React, {useEffect, useRef, useState} from 'react';
import {useNavigate, useParams} from "react-router";
import { ProgressSpinner } from 'primereact/progressspinner';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { TabView, TabPanel } from 'primereact/tabview';
import 'primeicons/primeicons.css';

import type { UserData } from "../types/api.ts";
import {banUser, getAbonnement, getMe, getUser} from "../services/api.ts";
import {ConfirmDialog} from "primereact/confirmdialog";
import {Toast} from "primereact/toast";
import {InputNumber} from "primereact/inputnumber";
import {InputText} from "primereact/inputtext";
import {Dialog} from "primereact/dialog";

const UserProfil: React.FC = () => {
    const { id } = useParams();
    const [user, setUser] = useState<UserData | null>(null);
    const [followers, setFollowers] = useState<UserData[] | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState<UserData | null>(null);
    const toast = useRef<Toast>(null);

    const [showBanDialog, setShowBanDialog] = useState(false);
    const [banReason, setBanReason] = useState("");
    const [banDuration, setBanDuration] = useState<number>(24);
    const [banLoading, setBanLoading] = useState(false);


    useEffect(() => {
        if (!id) return;

        const fetchProfileData = async () => {
            setLoading(true);
            try {
                let userData: UserData;

                if (id === 'me') {
                    userData = await getMe();
                } else {
                    userData = await getUser(id);
                }
                setUser(userData);
                if (userData.userId) {
                    const followersData = await getAbonnement(userData.userId);
                    setFollowers(followersData);
                }

            } catch (e) {
                console.error("Erreur chargement profil:", e);
            } finally {
                setLoading(false);
            }
        };

        fetchProfileData();

    }, [id]);

    useEffect(() => {
        getMe().then(data => setCurrentUser(data)).catch(() => console.log("Visiteur non connecté"));
    }, []);

    const confirmBan = async () => {
        if (!id) return;
        if (!banReason.trim()) {
            toast.current?.show({ severity: 'warn', summary: 'Attention', detail: 'La raison est obligatoire.' });
            return;
        }

        setBanLoading(true);
        try {
            await banUser(id, banReason, banDuration);

            toast.current?.show({ severity: 'success', summary: 'Banni', detail: 'L\'utilisateur a été sanctionné.' });
            setShowBanDialog(false);

            setTimeout(() => navigate('/'), 1500);
        } catch (error: any) {
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: error.message || "Impossible de bannir." });
        } finally {
            setBanLoading(false);
        }
    };

    const openBanDialog = () => {
        setBanReason("");
        setBanDuration(24);
        setShowBanDialog(true);
    };

    if (loading || !user) {
        return <div className="flex justify-center items-center h-screen"><ProgressSpinner /></div>;
    }

    const isAdmin = currentUser?.role === 'ROLE_ADMIN';

    const isSelf = id === 'me' || (currentUser?.username && user?.username && currentUser.username === user.username);

    return (
        <div className="max-w-[600px] w-full mx-auto border-x border-gray-200 min-h-screen bg-white text-black font-sans">
            <Toast ref={toast} />
            <ConfirmDialog />

            <div className="sticky top-0 z-50 bg-white/85 backdrop-blur-md px-4 py-2 flex items-center gap-4 border-b border-gray-100">
                <div className="flex flex-col">
                    <h2 className="text-lg font-bold leading-tight m-0">{user.name}</h2>
                    <span className="text-xs text-gray-500">0 posts</span>
                </div>

                {!isSelf && isAdmin && (
                    <Button
                        label="Sanctionner"
                        icon="pi pi-exclamation-circle"
                        severity="danger"
                        size="small"
                        outlined
                        onClick={openBanDialog}
                        className="!border-red-600 !text-red-600 hover:!bg-red-50 rounded-full font-bold"
                    />
                )}
            </div>

            <div className="h-48 bg-gray-200 w-full relative">
            </div>

            <div className="px-4 pb-4">
                <div className="flex justify-between items-start">
                    <div className="-mt-[15%] relative">
                        <div className="p-1 bg-white rounded-full inline-block">
                            <Avatar
                                image={user.avatarUrl}
                                size="xlarge"
                                shape="circle"
                                className="!w-32 !h-32 object-cover border-2 border-transparent"

                                style={{ backgroundColor: '#fc5522', color: '#ffffff' }}
                                label={!user.avatarUrl ? user.username.charAt(0).toUpperCase() : undefined}
                            />
                        </div>
                    </div>
                </div>

                <div className="mt-3">
                    <h1 className="text-xl font-extrabold m-0 leading-none text-black">{user.name}</h1>
                    <p className="text-gray-500 m-0">@{user.username}</p>

                    <p className="mt-3 whitespace-pre-line text-[15px] text-gray-900 leading-snug">
                        {user.bio || "Aucune biographie."}
                    </p>

                    <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-gray-500 text-[14px]">
                        {user.address?.country && (
                            <span className="flex items-center gap-1">
                                <i className="pi pi-map-marker text-gray-400"></i>
                                {user.address.city}, {user.address.zip}
                            </span>
                        )}
                        {user.birthDate && (
                            <span className="flex items-center gap-1">
                                <i className="pi pi-calendar text-gray-400"></i>
                                Né le {new Date(user.birthDate).toLocaleDateString()}
                            </span>
                        )}
                    </div>

                    <div className="flex gap-4 mt-3 text-[14px]">
                        <span className="hover:underline cursor-pointer">
                            <strong className="text-black">{ followers==null ? 0 : followers.length}</strong> <span className="text-gray-500">abonnés</span>
                        </span>
                    </div>
                </div>
            </div>

            <div className="mt-2 border-t border-gray-100">
                <TabView
                    pt={{
                        nav: { className: 'flex border-b border-gray-200' },
                        inkbar: { className: 'bg-primary h-1' }
                    }}
                >
                    <TabPanel
                        header="Posts"
                        headerClassName="flex-1 flex justify-center hover:bg-gray-100 transition-colors cursor-pointer"
                        headerTemplate={(options) => (
                            <div
                                onClick={options.onClick}
                                className={`p-4 font-semibold text-[15px] cursor-pointer ${options.selected ? 'text-black' : 'text-gray-500'}`}
                            >
                                Posts
                            </div>
                        )}
                    >
                        <div className="p-8 text-center text-gray-500">
                            Aucun post pour le moment.
                        </div>
                    </TabPanel>

                    <TabPanel
                        header="J'aime"
                        headerClassName="flex-1 flex justify-center hover:bg-gray-100 transition-colors cursor-pointer"
                        headerTemplate={(options) => (
                            <div
                                onClick={options.onClick}
                                className={`p-4 font-semibold text-[15px] cursor-pointer ${options.selected ? 'text-black' : 'text-gray-500'}`}
                            >
                                J'aime
                            </div>
                        )}
                    >
                        <div className="p-8 text-center text-gray-500">
                            Aucun like.
                        </div>
                    </TabPanel>
                </TabView>
            </div>

            <Dialog
                header="Bannir l'utilisateur"
                visible={showBanDialog}
                style={{ width: '90%', maxWidth: '400px' }}
                onHide={() => setShowBanDialog(false)}
                footer={
                    <div className="flex justify-end gap-2">
                        <Button label="Annuler" icon="pi pi-times" onClick={() => setShowBanDialog(false)} className="p-button-text text-gray-600" />
                        <Button label="Confirmer" onClick={confirmBan} loading={banLoading} autoFocus />
                    </div>
                }
            >
                <div className="flex flex-col gap-4 pt-2">
                    <div className="flex flex-col gap-2">
                        <label htmlFor="reason" className="font-bold text-gray-700">Raison du bannissement</label>
                        <InputText
                            id="reason"
                            value={banReason}
                            onChange={(e) => setBanReason(e.target.value)}
                            placeholder="Ex: Spam, Comportement toxique..."
                            className="w-full"
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label htmlFor="duration" className="font-bold text-gray-700">Durée (en heures)</label>
                        <InputNumber
                            id="duration"
                            value={banDuration}
                            onValueChange={(e) => setBanDuration(e.value || 0)}
                            showButtons
                            min={1}
                            max={8760}
                            suffix=" h"
                            className="w-full"
                        />
                        <small className="text-gray-500">Mettez 8760 pour 1 an.</small>
                    </div>
                </div>
            </Dialog>
        </div>
    );
}

export default UserProfil;