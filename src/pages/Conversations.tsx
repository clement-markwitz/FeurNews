import React, { useEffect, useRef, useState } from "react";
import type { ConversationData, UserData } from "../types";
import { getConversations, getMe, getUser, deleteConversation, searchUsers, createOrGetConversation, sendMessage } from "../services";
import { ProgressSpinner } from "primereact/progressspinner";
import { Avatar } from "primereact/avatar";
import { useNavigate } from "react-router";
import { Button } from "primereact/button";
import { Menu } from "primereact/menu";
import { Toast } from "primereact/toast";
import { confirmDialog, ConfirmDialog } from "primereact/confirmdialog";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";

/**
 * The conversations page
 */
const Conversations: React.FC = () => {
    const [conversations, setConversations] = useState<(ConversationData & { otherUser?: UserData })[]>([]);
    const [loading, setLoading] = useState(true);
    const [me, setMe] = useState<UserData | null>(null);
    const navigate = useNavigate();
    const menu = useRef<Menu>(null);
    const toast = useRef<Toast>(null);
    const selectedConvRef = useRef<string | null>(null);

    // New conversation dialog
    const [showNewDialog, setShowNewDialog] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<UserData[]>([]);
    const [searching, setSearching] = useState(false);
    const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Selected user for new conversation
    const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
    const [newMessage, setNewMessage] = useState("");
    const [sending, setSending] = useState(false);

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

    // Search users with debounce
    const handleSearch = (query: string) => {
        setSearchQuery(query);

        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }

        if (!query.trim()) {
            setSearchResults([]);
            return;
        }

        setSearching(true);
        searchTimeoutRef.current = setTimeout(async () => {
            try {
                const results = await searchUsers(query);
                setSearchResults(results.filter(u => u.userId !== me?.userId));
            } catch (e) {
                console.error(e);
                setSearchResults([]);
            }
            setSearching(false);
        }, 300);
    };

    // Select user to compose message
    const handleSelectUser = (user: UserData) => {
        setSelectedUser(user);
        setSearchQuery("");
        setSearchResults([]);
    };

    // Send first message and create conversation
    const handleSendFirstMessage = async () => {
        if (!newMessage.trim() || !me || !selectedUser) return;

        setSending(true);
        try {
            // Create or get conversation
            const conv = await createOrGetConversation(me.userId, selectedUser.userId);
            // Send the first message
            await sendMessage(conv.dmId!, newMessage.trim(), me.userId);

            // Close dialog and navigate to conversation
            setShowNewDialog(false);
            setSelectedUser(null);
            setNewMessage("");
            navigate(`/conv/${conv.dmId}`);

            toast.current?.show({ severity: "success", summary: "Envoyé", detail: "Conversation créée !" });
        } catch (e) {
            console.error(e);
            toast.current?.show({ severity: "error", summary: "Erreur", detail: "Impossible d'envoyer le message" });
        }
        setSending(false);
    };

    // Reset dialog
    const handleCloseDialog = () => {
        setShowNewDialog(false);
        setSearchQuery("");
        setSearchResults([]);
        setSelectedUser(null);
        setNewMessage("");
    };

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
                    setConversations(prev => prev.filter(c => c.dmId !== convId));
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
            <div className="sticky top-0 z-50 bg-white/85 backdrop-blur-md px-4 py-2 flex items-center justify-between border-b border-gray-100">
                <div className="flex items-center gap-4">
                    <Button icon="pi pi-arrow-left" text rounded className="!text-black hover:!bg-gray-100 !w-9 !h-9" onClick={() => navigate(-1)} />
                    <span className="text-lg font-bold">Messages</span>
                </div>
                <Button
                    icon="pi pi-plus"
                    rounded
                    className="!bg-[#fc5522] !border-[#fc5522] !w-10 !h-10"
                    onClick={() => setShowNewDialog(true)}
                    tooltip="Nouvelle conversation"
                />
            </div>

            {/* New conversation dialog */}
            <Dialog
                header={selectedUser ? `Message à ${selectedUser.name || selectedUser.username}` : "Nouvelle conversation"}
                visible={showNewDialog}
                onHide={handleCloseDialog}
                style={{ width: '90vw', maxWidth: '450px' }}
            >
                {!selectedUser ? (
                    // Search mode
                    <div className="flex flex-col gap-4">
                        <div className="relative">
                            <span className="p-input-icon-left w-full">
                                <i className="pi pi-search" />
                                <InputText
                                    value={searchQuery}
                                    onChange={(e) => handleSearch(e.target.value)}
                                    placeholder="Rechercher un utilisateur..."
                                    className="w-full !pl-10"
                                    autoFocus
                                />
                            </span>
                        </div>

                        <div className="max-h-[300px] overflow-y-auto">
                            {searching ? (
                                <div className="flex justify-center py-4">
                                    <ProgressSpinner style={{ width: '30px', height: '30px' }} />
                                </div>
                            ) : searchQuery && searchResults.length === 0 ? (
                                <div className="text-center py-4 text-gray-500">
                                    <i className="pi pi-user-minus text-3xl mb-2"></i>
                                    <p className="m-0">Aucun utilisateur trouvé</p>
                                </div>
                            ) : (
                                searchResults.map((user) => (
                                    <div
                                        key={user.userId}
                                        className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
                                        onClick={() => handleSelectUser(user)}
                                    >
                                        <Avatar
                                            image={user.avatarUrl}
                                            label={user.username?.charAt(0).toUpperCase()}
                                            size="large"
                                            shape="circle"
                                            style={{ backgroundColor: '#fc5522', color: '#fff' }}
                                        />
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold m-0 truncate">{user.name || user.username}</p>
                                            <p className="text-gray-500 text-sm m-0 truncate">@{user.username}</p>
                                        </div>
                                        <i className="pi pi-chevron-right text-gray-400"></i>
                                    </div>
                                ))
                            )}

                            {!searchQuery && (
                                <div className="text-center py-6 text-gray-400">
                                    <i className="pi pi-search text-4xl mb-3"></i>
                                    <p className="m-0">Recherchez un utilisateur</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    // Compose message mode
                    <div className="flex flex-col gap-4">
                        {/* Selected user header */}
                        <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                            <Avatar
                                image={selectedUser.avatarUrl}
                                label={selectedUser.username?.charAt(0).toUpperCase()}
                                size="large"
                                shape="circle"
                                style={{ backgroundColor: '#fc5522', color: '#fff' }}
                            />
                            <div className="flex-1 min-w-0">
                                <p className="font-bold m-0 truncate">{selectedUser.name || selectedUser.username}</p>
                                <p className="text-gray-500 text-sm m-0 truncate">@{selectedUser.username}</p>
                            </div>
                            <Button
                                icon="pi pi-times"
                                text
                                rounded
                                className="!text-gray-500"
                                onClick={() => setSelectedUser(null)}
                            />
                        </div>

                        {/* Message input */}
                        <div className="flex flex-col gap-3">
                            <label className="font-medium">Votre message</label>
                            <InputText
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Écrivez votre premier message..."
                                className="w-full"
                                onKeyUp={(e) => e.key === 'Enter' && handleSendFirstMessage()}
                                autoFocus
                            />
                        </div>

                        {/* Send button */}
                        <div className="flex justify-end gap-2">
                            <Button label="Annuler" text onClick={handleCloseDialog} />
                            <Button
                                label="Envoyer"
                                icon="pi pi-send"
                                loading={sending}
                                onClick={handleSendFirstMessage}
                                className="!bg-[#fc5522] !border-[#fc5522]"
                                disabled={!newMessage.trim()}
                            />
                        </div>
                    </div>
                )}
            </Dialog>

            {/* Conversations list */}
            {conversations.length === 0 ? (
                <div className="p-8 text-center">
                    <i className="pi pi-comments text-5xl text-gray-300 mb-4"></i>
                    <p className="text-xl font-bold">Aucune conversation</p>
                    <p className="text-gray-500">Cliquez sur + pour commencer !</p>
                </div>
            ) : (
                conversations.map((c, index) => (
                    <div key={c.dmId || index} className="flex items-center gap-3 p-4 border-b border-gray-100 hover:bg-gray-50">
                        <div className="flex-1 flex items-center gap-3 cursor-pointer" onClick={() => navigate(`/conv/${c.dmId}`)}>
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
                                selectedConvRef.current = c.dmId || null;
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
