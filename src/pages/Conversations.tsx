import React, { useEffect, useRef, useState } from "react";
import type { ConversationData, UserData } from "../types";
import { getConversations, getMe, getUser, deleteConversation } from "../services";
import { ProgressSpinner } from "primereact/progressspinner";
import { Avatar } from "primereact/avatar";
import { useNavigate } from "react-router";
import { Button } from "primereact/button";
import { Menu } from "primereact/menu";
import { Toast } from "primereact/toast";
import { confirmDialog, ConfirmDialog } from "primereact/confirmdialog";

/**
 * The conversations page
 * @returns {JSX.Element} The conversations page
 */
const Conversations: React.FC = () => {
    const [conversations, setConversations] = useState<(ConversationData & { otherUser?: UserData })[]>([]);
    const [loading, setLoading] = useState(true);
    const [me, setMe] = useState<UserData | null>(null);
    const navigate = useNavigate();
    const menu = useRef<Menu>(null);
    const toast = useRef<Toast>(null);
    const selectedConvRef = useRef<string | null>(null);

    useEffect(() => {
        const load = async () => {
            try {
                const user = await getMe();
                setMe(user);
                const convos = await getConversations(user.userId);

                const result = await Promise.all(convos.map(async (c) => {
                    const otherId = c.user_id_1 === user.userId ? c.user_id_2 : c.user_id_1;
                    const otherUser = await getUser(otherId).catch(() => null);
                    return { ...c, otherUser: otherUser || undefined };
                }));

                setConversations(result.sort((a, b) =>
                    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
                ));
            } catch (e) {
                console.error(e);
            }
            setLoading(false);
        };
        load();
    }, []);

    const handleDelete = () => {
        const convId = selectedConvRef.current;
        if (!convId) return;

        confirmDialog({
            message: "Voulez-vous vraiment supprimer cette conversation ?",
            header: "Supprimer",
            icon: "pi pi-trash",
            acceptLabel: "Supprimer",
            rejectLabel: "Annuler",
            acceptClassName: "p-button-danger",
            accept: async () => {
                try {
                    await deleteConversation(convId);
                    setConversations(prev => prev.filter(c => c.dm_id !== convId));
                    toast.current?.show({ severity: "success", summary: "Supprimé", detail: "Conversation supprimée" });
                } catch (e) {
                    console.error(e);
                    toast.current?.show({ severity: "error", summary: "Erreur", detail: "Impossible de supprimer" });
                }
            }
        });
    };

    const menuItems = [
        { label: "Supprimer", icon: "pi pi-trash", className: "text-red-600", command: handleDelete }
    ];

    if (loading) return <div className="flex justify-center items-center h-screen"><ProgressSpinner /></div>;

    return (
        <div className="flex flex-col">
            <Toast ref={toast} />
            <ConfirmDialog />
            <Menu model={menuItems} popup ref={menu} />

            {/* Header */}
            <div className="sticky top-0 z-50 bg-white/85 backdrop-blur-md px-4 py-2 flex items-center gap-4 border-b border-gray-100">
                <Button icon="pi pi-arrow-left" text rounded className="!text-black hover:!bg-gray-100 !w-9 !h-9" onClick={() => navigate(-1)} />
                <span className="text-lg font-bold">Messages</span>
            </div>

            {/* Liste */}
            {conversations.length === 0 ? (
                <div className="p-8 text-center">
                    <i className="pi pi-comments text-5xl text-gray-300 mb-4"></i>
                    <p className="text-xl font-bold">Aucune conversation</p>
                    <p className="text-gray-500">Commencez à discuter avec quelqu'un !</p>
                </div>
            ) : (
                conversations.map((c, index) => (
                    <div key={c.dm_id || index} className="flex items-center gap-3 p-4 border-b border-gray-100 hover:bg-gray-50">
                        <div className="flex-1 flex items-center gap-3 cursor-pointer" onClick={() => navigate(`/conv/${c.dm_id}`)}>
                            <Avatar
                                image={c.otherUser?.avatarUrl}
                                label={c.otherUser?.username?.charAt(0).toUpperCase()}
                                size="large"
                                shape="circle"
                                style={{ backgroundColor: '#fc5522', color: '#fff' }}
                            />
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between">
                                    <span className="font-bold truncate">{c.otherUser?.name || "Utilisateur"}</span>
                                    <span className="text-gray-400 text-xs">{new Date(c.updatedAt).toLocaleDateString()}</span>
                                </div>
                                <p className="text-gray-500 text-sm truncate">
                                    {c.messages?.length > 0
                                        ? (c.messages[c.messages.length - 1].from === me?.userId ? "Vous: " : "") + c.messages[c.messages.length - 1].text
                                        : "Aucun message"}
                                </p>
                            </div>
                        </div>
                        <Button
                            icon="pi pi-ellipsis-v"
                            text
                            rounded
                            className="!text-gray-500 hover:!bg-gray-100"
                            onClick={(e) => {
                                selectedConvRef.current = c.dm_id || null;
                                menu.current?.toggle(e);
                            }}
                        />
                    </div>
                ))
            )}
        </div>
    );
};

export default Conversations;
