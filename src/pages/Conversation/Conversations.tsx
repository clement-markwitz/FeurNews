import React, { useEffect, useRef, useState } from "react";
import type { ConversationData, UserData } from "../../types";
import { getConversations, getMe, getUser, deleteConversation, searchUsers } from "../../services";
import { ProgressSpinner } from "primereact/progressspinner";
import { Avatar } from "primereact/avatar";
import { useNavigate } from "react-router";
import { Button } from "primereact/button";
import { Menu } from "primereact/menu";
import { Toast } from "primereact/toast";
import { confirmDialog } from "primereact/confirmdialog";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import type { MenuItem } from "primereact/menuitem";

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

    // New conversation dialog
    const [showNewDialog, setShowNewDialog] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<UserData[]>([]);
    const [searching, setSearching] = useState(false);
    const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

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

    // Select user and navigate to new conversation page
    const handleSelectUser = (user: UserData) => {
        setShowNewDialog(false);
        setSearchQuery("");
        setSearchResults([]);
        navigate(`/conv/new/${user.userId}`);
    };

    // Close dialog
    const handleCloseDialog = () => {
        setShowNewDialog(false);
        setSearchQuery("");
        setSearchResults([]);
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


    const redItemTemplate = (item: MenuItem, options: any) => {
        const handleClick = (e: React.MouseEvent) => {
            if (options.onClick) {
                options.onClick(e);
            }
        };
        return (
            <a
                className="p-menuitem-link flex align-items-center gap-2 !text-red-600 hover:!bg-red-50 dark:hover:!bg-red-900/20 cursor-pointer p-3 w-full no-underline transition-all"
                onClick={handleClick}
                style={{ color: '#dc2626' }}
            >
                <span className={`${item.icon} !text-red-600`} style={{ color: '#dc2626' }}></span>
                <span className="!text-red-600 font-medium" style={{ color: '#dc2626' }}>{item.label}</span>
            </a>
        );
    }

    const menuItems: MenuItem[] = [
        {
            label: "Supprimer",
            icon: "pi pi-trash",
            command: handleDelete,
            template: redItemTemplate
        }
    ];

    if (loading) return (
        <div className="flex justify-center items-center h-screen bg-white dark:bg-gray-900">
            <ProgressSpinner />
        </div>
    );

    return (
        <div className="flex flex-col static min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
            <Toast ref={toast} />

            {/* Menu configuré avec le même style que les autres (arrondi, shadow, dark mode) */}
            <Menu
                model={menuItems}
                popup
                ref={menu}
                style={{ borderRadius: '15px', padding: 0, overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                pt={{
                    menu: { className: 'dark:bg-gray-900 border dark:border-gray-800' }
                }}
            />

            {/* Header Sticky */}
            <div className="hidden sm:flex relative top-0 z-50 bg-white/85 dark:bg-gray-900/85 backdrop-blur-md px-4 py-2 items-center justify-between border-b border-gray-100 dark:border-gray-800 transition-colors">
                <div className="flex items-center gap-4">
                    <Button
                        icon="pi pi-arrow-left"
                        text
                        rounded
                        className="!text-black dark:!text-white hover:!bg-gray-100 dark:hover:!bg-gray-800 !w-9 !h-9"
                        onClick={() => navigate(-1)}
                    />
                    <span className="text-lg font-bold text-black dark:text-white">Messages</span>
                </div>
                <Button
                    icon="pi pi-plus"
                    rounded
                    className="!bg-[#fc5522] !border-[#fc5522] "
                    onClick={() => setShowNewDialog(true)}
                    tooltip="Nouvelle conversation"
                />
            </div>

            <Button
                icon="pi pi-plus"
                rounded
                className="sticky top-[20px] left-4/5 z-50 shadow-lg !bg-[#fc5522] !border-[#fc5522] !w-14 !h-14 sm:!hidden"
                onClick={() => setShowNewDialog(true)}
            />

            {/* New conversation dialog - search only */}
            <Dialog
                header="Nouvelle conversation"
                visible={showNewDialog}
                onHide={handleCloseDialog}
                style={{ width: '90vw', maxWidth: '450px' }}
                contentClassName="dark:bg-gray-900"
                headerClassName="dark:bg-gray-900 dark:text-white"
            >
                <div className="flex flex-col gap-4">
                    <div className="relative">
                        <span className="p-input-icon-left w-full">
                            <i className="pi pi-search text-gray-400 ml-4" />
                            <InputText
                                value={searchQuery}
                                onChange={(e) => handleSearch(e.target.value)}
                                placeholder="Rechercher un utilisateur..."
                                className="w-full !pl-10 dark:bg-gray-800 dark:text-white dark:border-gray-700 dark:placeholder-gray-400"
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
                            <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                                <i className="pi pi-user-minus text-3xl mb-2"></i>
                                <p className="m-0">Aucun utilisateur trouvé</p>
                            </div>
                        ) : (
                            searchResults.map((user) => (
                                <div
                                    key={user.userId}
                                    className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg cursor-pointer transition-colors"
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
                                        <p className="font-bold m-0 truncate text-black dark:text-white">{user.name || user.username}</p>
                                        <p className="text-gray-500 dark:text-gray-400 text-sm m-0 truncate">@{user.username}</p>
                                    </div>
                                    <i className="pi pi-chevron-right text-gray-400"></i>
                                </div>
                            ))
                        )}

                        {!searchQuery && (
                            <div className="text-center py-6 text-gray-400 dark:text-gray-500">
                                <i className="pi pi-search text-4xl mb-3"></i>
                                <p className="m-0">Recherchez un utilisateur</p>
                            </div>
                        )}
                    </div>
                </div>
            </Dialog>

            {/* Conversations list */}
            {conversations.length === 0 ? (
                <div className="p-8 text-center text-gray-300 dark:text-gray-600">
                    <i className="pi pi-comments text-5xl mb-4"></i>
                    <p className="text-xl font-bold text-gray-900 dark:text-white">Aucune conversation</p>
                    <p className="text-gray-500 dark:text-gray-400">Cliquez sur + pour commencer !</p>
                </div>
            ) : (
                conversations.map((c, index) => (
                    <div key={c.dmId || index} className="flex items-center gap-3 p-4 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <div className="flex-1 flex items-center gap-3 cursor-pointer" onClick={() => navigate(`/conv/${c.dmId}`)}>
                            <Avatar
                                image={c.otherUser?.avatarUrl}
                                label={c.otherUser?.username?.charAt(0).toUpperCase()}
                                size="large"
                                shape="circle"
                                className="flex-shrink-0"
                                style={{ backgroundColor: '#fc5522', color: '#fff' }}
                            />
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between">
                                    <span className="font-bold truncate text-black dark:text-white">{c.otherUser?.name || "Utilisateur"}</span>
                                    <span className="text-gray-400 dark:text-gray-500 text-xs">{new Date(c.updatedAt).toLocaleDateString()}</span>
                                </div>
                                <p className="text-gray-500 dark:text-gray-400 text-sm truncate">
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
                            className="!text-gray-500 dark:!text-gray-400 hover:!bg-gray-100 dark:hover:!bg-gray-700"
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