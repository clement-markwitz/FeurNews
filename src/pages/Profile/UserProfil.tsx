import 'primeicons/primeicons.css';

import React, {type JSX, useEffect, useRef, useState} from 'react';
import {
    blockUser,
    unbanUser,
    updateUser,
    banUser,
    followUser,
    getAbonnement,
    getMe,
    getPostByUser,
    getUser,
    getBlockedUsers,
    unfollowUser, unblockUser, deleteUser, getConversationBetween, createConversation, deletePost, getLikedPostsByUser
} from '../../services';

// PrimeReact
import { Link, useNavigate, useParams } from "react-router";
import { ProgressSpinner } from 'primereact/progressspinner';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { TabView, TabPanel } from 'primereact/tabview';
import 'primeicons/primeicons.css';
import { Toast } from "primereact/toast";
import { InputNumber } from "primereact/inputnumber";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from 'primereact/inputtextarea';
import { Dialog } from "primereact/dialog";
import { confirmDialog } from "primereact/confirmdialog";
import { Tag } from 'primereact/tag';
import { Menu } from "primereact/menu";
import type { MenuItem, MenuItemOptions } from "primereact/menuitem";
import Post from "../../components/Post.tsx";
import Page404 from "../Page404.tsx";

// === Types ===
import type { ConversationData, PostData, UserData } from "../../types";
import GoBack from "../../components/GoBack.tsx";
import PageHeader from "../../components/PageHeader.tsx";

/**
 * Props for the UserProfil component.
 */
interface UserProfilProps {
    /**
     * Function to set the authentication token.
     *
     * @param token - The new authentication token or null to clear it.
     */
    setToken: (token: string | null) => void;
}

/**
 * A component that displays a user's profile, including their posts, followers, and options to follow, block, or ban the user.
 *
 * @param setToken - Function to set the authentication token.
 * @returns {JSX.Element} The UserProfil component.
 */
const UserProfil: React.FC<UserProfilProps> = ({setToken}:UserProfilProps): JSX.Element => {
    const { id } = useParams();
    const [user, setUser] = useState<UserData | null>(null);
    const [post, setPost] = useState<PostData[] | null>(null);
    const [likedPosts, setLikedPosts] = useState<PostData[] | null>(null);
    const [followers, setFollowers] = useState<UserData[] | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [loadingPost, setLoadingPost] = useState<boolean>(false);
    const [notFound, setNotFound] = useState<boolean>(false);

    const navigate = useNavigate();
    const [currentUser, setCurrentUser] = useState<UserData | null>(null);
    const toast = useRef<Toast>(null);
    const isAdmin = currentUser?.role === 'ROLE_ADMIN';
    const isSelf = id === 'me' || (currentUser?.username && user?.username && currentUser.username === user.username);

    // Follow
    const [following, setFollowing] = useState<boolean>(false);
    const [followLoading, setFollowLoading] = useState<boolean>(false);

    // Ban
    const [showBanDialog, setShowBanDialog] = useState(false);
    const [banReason, setBanReason] = useState("");
    const [banDuration, setBanDuration] = useState<number>(24);
    const [banLoading, setBanLoading] = useState(false);

    //udpate
    const [showUpdateDialog, setShowUpdateDialog] = useState(false);
    const [editName, setEditName] = useState("");
    const [editBio, setEditBio] = useState("");
    const [editCity, setEditCity] = useState("");
    const [editCountry, setEditCountry] = useState("");
    const [editZip, setEditZip] = useState("");
    const [editAvatar, setEditAvatar] = useState<string | null>(null);
    const [conversation, setConversation] = useState<ConversationData | null>(null);
    // Menu - ban - block
    const menuRef = useRef<Menu>(null);
    const menuRefAdmin=useRef<Menu>(null);

    // Blocked users
    const [showBlockedDialog, setShowBlockedDialog] = useState(false);
    const [blockedUsers, setBlockedUsers] = useState<UserData[]>([]);
    const [loadingBlocked, setLoadingBlocked] = useState(false);

    useEffect(() => {
        if (!id) return;

        const fetchProfileData = async () => {
            setLoading(true);
            setNotFound(false);
            try {
                let userData: UserData;

                if (id === 'me') {
                    userData = await getMe();
                } else {
                    userData = await getUser(id);
                }
                if (currentUser && currentUser.userId && id !== 'me' && userData.userId !== currentUser.userId) {
                    try {
                        const conv = await getConversationBetween(currentUser.userId, userData.userId);
                        setConversation(conv);
                    } catch (err) {
                        console.log("Pas de conversation existante ou erreur", err);
                        setConversation(null);
                    }
                }

                if (!userData) throw new Error("User not found");

                setUser(userData);

                if (userData.userId) {
                    getAbonnement(userData.userId).then(setFollowers).catch(console.error);

                    setLoadingPost(true);
                    getPostByUser(userData.userId).then((postData) => {
                        setPost(postData);
                        setLoadingPost(false);
                    }).catch(() => setLoadingPost(false));
                }

            } catch (e) {
                console.error("Erreur chargement profil:", e);
                setNotFound(true);
            } finally {
                setLoading(false);
            }
        };

        fetchProfileData();

    }, [id, currentUser]);

    useEffect(() => {
        getMe().then(data => setCurrentUser(data)).catch(() => console.log("Visiteur non connecté"));
    }, []);

    useEffect(() => {
        if (currentUser && followers && followers.length > 0) {
            const found = followers.some(f => f.username === currentUser.username);
            setFollowing(found);
        } else {
            setFollowing(false);
        }
    }, [currentUser, followers]);

    /**
     * Loads the liked posts
     */
    useEffect(() => {
        if (currentUser && user && (id === 'me' || currentUser.userId === user.userId)) {
            getLikedPostsByUser(user.userId).then((sortedLikes) => {
                setLikedPosts(sortedLikes);
            }).catch(err => console.error("Erreur chargement likes", err));

        } else {
            setLikedPosts(null);
        }
    }, [currentUser, user, id]);

    /**
     * Follows the user
     */
    const handleFollow = async () => {
        if (!user || !user.userId) return;

        setFollowLoading(true);
        try {
            if (following) {
                await unfollowUser(user.userId);
                setFollowing(false);
                setFollowers(prev => prev ? prev.filter(f => f.username !== currentUser?.username) : []);
                toast.current?.show({ severity: 'info', summary: 'Info', detail: `Vous ne suivez plus ${user.name}` });
            } else {
                await followUser(user.userId);
                setFollowing(true);
                if (currentUser) {
                    setFollowers(prev => prev ? [...prev, currentUser] : [currentUser]);
                }
                toast.current?.show({ severity: 'success', summary: 'Succès', detail: `Vous suivez maintenant ${user.name}` });
            }
        } catch (error) {
            console.error(error);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: "Action impossible" });
        } finally {
            setFollowLoading(false);
        }
    }

    /**
     * Confirms the ban
     */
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

            if (user) setUser({ ...user, banned: true });
        } catch (e) {
            const error = e as Error;
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: error.message || "Impossible de bannir." });
        } finally {
            setBanLoading(false);
        }
    };

    /**
     * Unbans the user
     */
    const handleUnban = () => {
        if (!user || !user.userId) return;

        confirmDialog({
            message: `Voulez-vous vraiment débannir ${user.name} ?`,
            header: 'Débannir',
            icon: 'pi pi-refresh',
            acceptLabel: 'Oui, débannir',
            rejectLabel: 'Annuler',
            acceptClassName: 'p-button-success',
            accept: async () => {
                try {
                    await unbanUser(user.userId);

                    toast.current?.show({ severity: 'success', summary: 'Succès', detail: 'Utilisateur débanni.' });

                    setUser({ ...user, banned: false });

                } catch (e) {
                    const error = e as Error;
                    toast.current?.show({ severity: 'error', summary: 'Erreur', detail: "Impossible de débannir." });
                    console.error("Erreur débannissement :", error);
                }
            }
        });
    };

    /**
     * Blocks the user
     */
    const handleBlock = async () => {
        if (!id) return;

        try {
            await blockUser(id);

            toast.current?.show({ severity: 'success', summary: 'Bloqué', detail: 'L\'utilisateur a été bloqué.' });

            setTimeout(() => {
                navigate('/');
            }, 500);


        } catch (e) {
            const error = e as Error;
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: error.message || "Impossible de bloquer." });
        }
    }

    /**
     * Opens the blocked dialog
     */
    const openBlockedDialog = async () => {
        setShowBlockedDialog(true);
        setLoadingBlocked(true);
        try {
            const users = await getBlockedUsers();
            setBlockedUsers(users);
        } catch (error) {
            console.error(error);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: "Impossible de charger les utilisateurs bloqués." });
        } finally {
            setLoadingBlocked(false);
        }
    }

    /**
     * Opens the edit dialog
     */
    const openEditDialog = () => {
        if (user) {
            setEditName(user.name || "");
            setEditBio(user.bio || "");
            setEditCity(user.address?.city || "");
            setEditCountry(user.address?.country || "");
            setEditZip(user.address?.zip || "");
            setEditAvatar(user.avatarUrl || "");
            setShowUpdateDialog(true);
        }
    };

    /**
     * Saves the profile
     */
    const handleSaveProfile = async () => {
        if (!user || !user.userId) return;

        const updatedData: Partial<UserData> = {
            userId: user.userId,
            username: user.username,
            mail: user.mail,
            name: editName,
            bio: editBio,
            birthDate: user.birthDate,
            address: {
                city: editCity,
                country: editCountry,
                zip: editZip
            },
            avatarUrl: editAvatar || user.avatarUrl
        };

        try {
            const newUser = await updateUser(user.userId, updatedData);
            setUser(newUser);
            toast.current?.show({ severity: 'success', summary: 'Succès', detail: 'Profil mis à jour !' });
            setShowUpdateDialog(false);

            window.dispatchEvent(new Event('userUpdated'));
        } catch (error) {
            console.error(error);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Impossible de modifier le profil.' });
        }
    };

    /**
     * Renders the edit footer
     */
    const renderEditFooter = () => (
        <div className="flex justify-end gap-2 dark:bg-gray-900">
            <Button
                label="Annuler"
                icon="pi pi-times"
                text
                onClick={() => setShowUpdateDialog(false)}
                className="!text-gray-600 dark:!text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
            />
            <Button
                label="Enregistrer"
                icon="pi pi-check"
                onClick={handleSaveProfile}
                autoFocus
                className="!border-none px-6 font-bold rounded-full hover:opacity-90 transition-opacity"
                style={{ background: 'linear-gradient(90deg, #e63946, #fca311)' }}
            />
        </div>
    );

    /**
     * Opens the ban dialog
     */
    const openBanDialog = () => {
        setBanReason("");
        setBanDuration(24);
        setShowBanDialog(true);
    };

    /**
     * Unblocks the user
     */
    const handleUnblock = async (userId: string) => {
        try {
            await unblockUser(userId);
            setBlockedUsers(prev => prev.filter(u => u.userId !== userId));
            toast.current?.show({ severity: 'success', summary: 'Succès', detail: 'Utilisateur débloqué.' });
        } catch (e) {
            const error = e as Error;
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: error.message || "Impossible de débloquer." });
        }
    }

    /**
     * Deletes the user
     */
    const handleDeleteUser = () => {
        if (!user || !user.userId) return;

        confirmDialog({
            message: isSelf
                ? 'Êtes-vous sûr de vouloir supprimer VOTRE compte ? Cette action est irréversible.'
                : `Êtes-vous sûr de vouloir supprimer le compte de ${user.name} ?`,
            header: 'Confirmation de suppression',
            icon: 'pi pi-exclamation-triangle',
            defaultFocus: 'reject',
            acceptClassName: 'p-button-danger',
            acceptLabel: 'Oui, supprimer',
            rejectLabel: 'Annuler',
            accept: async () => {
                try {
                    if (user.userId) {
                        try {
                            const userPosts = await getPostByUser(user.userId);
                            await Promise.all(userPosts.map(p => {
                                if (p.postId) return deletePost(p.postId);
                                return Promise.resolve();
                            }));
                        } catch (err) { console.error(err); }
                    }

                    await deleteUser(user.userId);

                    if (isSelf) {
                        localStorage.removeItem('authToken');
                        window.location.href = '/login';
                    } else {
                        toast.current?.show({ severity: 'success', summary: 'Succès', detail: 'Utilisateur supprimé.' });
                        setTimeout(() => navigate('/'), 1500);
                    }

                } catch (e) {
                    if (isSelf) {
                        localStorage.removeItem('authToken');
                        window.location.href = '/login';
                    } else {
                        const error = e as Error;
                        console.error(error);
                        toast.current?.show({ severity: 'error', summary: 'Erreur', detail: error.message || "Impossible de supprimer le compte." });
                    }
                }
            }
        });
    };

    /**
     * Template pour afficher les items "DANGER" en rouge (avec styles forcés)
     */
    const dangerItemRenderer = (item: MenuItem, options: MenuItemOptions) => {
        const handleClick = (e: React.MouseEvent) => {
            if (options.onClick) {
                options.onClick(e);
            }
        };

        return (
            <a
                className="p-menuitem-link flex align-items-center gap-2 !text-red-600 hover:!bg-red-50 dark:hover:!bg-red-900/20 cursor-pointer p-3 w-full no-underline"
                onClick={handleClick}
                style={{ color: '#dc2626' }}
            >
                <span className={`${item.icon} !text-red-600`} style={{ color: '#dc2626' }}></span>
                <span className="font-bold !text-red-600 mx-2" style={{ color: '#dc2626' }}>{item.label}</span>
            </a>
        );
    };

    const logout = () => {
        toast.current?.show({ severity: 'info', summary: 'Déconnexion', detail: 'À bientôt !', life: 1000 });
        setTimeout(() => {
            localStorage.removeItem("authToken");
            setToken(null);
            navigate("/login");
        }, 1000);
    };
    /**
     * The menu items
     */
    const menuItems: MenuItem[] = [
        {
            label: 'Options utilisateur',
            items: [
                {
                    label: "Bloquer",
                    icon: 'pi pi-ban',
                    visible: !isSelf,
                    command: handleBlock,
                    template: dangerItemRenderer
                },
                {
                    label: 'Sanctionner',
                    icon: 'pi pi-exclamation-circle',
                    visible: isAdmin && !isSelf && !user?.banned,
                    command: openBanDialog,
                    template: dangerItemRenderer
                },
                {
                    label: 'Débannir',
                    icon: 'pi pi-refresh',
                    className: 'text-green-600 font-bold',
                    visible: isAdmin && !isSelf && user?.banned === true,
                    command: handleUnban
                },
                {
                    label: isSelf ? 'Supprimer mon compte' : 'Supprimer',
                    icon: 'pi pi-trash',
                    visible: (isAdmin && !isSelf && user?.role!="ROLE_ADMIN") || (isSelf && !isAdmin),
                    command: handleDeleteUser,
                    template: dangerItemRenderer
                },
                {
                    label: 'Déconnexion',
                    icon: 'pi pi-sign-out',
                    visible: isSelf,
                    command: () => { logout() }
                },
            ] as MenuItem[]
        }
    ];

    const menuItemsAdmin: MenuItem[] = [
        {
            label: 'Options admin',
            items: [
                {
                    label: 'Déconnexion',
                    icon: 'pi pi-sign-out',
                    visible: isSelf,
                    command: () => { logout() }
                },
            ] as MenuItem[]
        }
    ];

    if (loading) {
        return <div className="flex justify-center items-center h-screen bg-white dark:bg-gray-900"><ProgressSpinner /></div>;
    }

    if (notFound || !user) {
        return <Page404 />;
    }

    return (
        <div className="max-w-[600px] w-full mx-auto border-x border-gray-200 dark:border-gray-800 min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white font-sans transition-colors duration-300">
            <Toast ref={toast} />
            <Menu model={menuItems} popup ref={menuRef} id="popup_menu_left" />
            <Menu model={menuItemsAdmin} popup ref={menuRefAdmin} id="popup_menu_admin" />
            <PageHeader>
                <div className="flex items-center gap-4">
                    <GoBack />
                    <div className="flex flex-col">
                        <h2 className="text-lg font-bold leading-tight m-0 text-black dark:text-white">{user.name}</h2>
                        <span className="text-xs text-gray-500 dark:text-gray-400">{post?.length || 0} posts</span>
                    </div>
                </div>

                <div className="flex gap-1">
                    {!(isSelf && isAdmin) && (
                        <Button
                            icon="pi pi-ellipsis-v"
                            rounded
                            text
                            className="!text-black dark:!text-white hover:!bg-gray-100 dark:hover:!bg-gray-800"
                            onClick={(event) => menuRef.current?.toggle(event)}
                        />
                    )}
                    {isSelf && isAdmin && (
                        <Button
                            icon="pi pi-ellipsis-v"
                            rounded
                            text
                            className="!text-black dark:!text-white hover:!bg-gray-100 dark:hover:!bg-gray-800"
                            onClick={(event) => menuRefAdmin.current?.toggle(event)}
                        />
                    )}
                </div>
            </PageHeader>

            {/* Banner */}
            <div className="h-48 bg-gray-200 dark:bg-gray-700 w-full relative transition-colors"></div>

            <div className="px-4 pb-4">
                <div className="flex justify-between items-start flex-wrap">
                    <div className="-mt-[15%] relative">
                        <div className="p-1 bg-white dark:bg-gray-900 rounded-full inline-block transition-colors">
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
                    {!isSelf && (
                        <div className="mt-4 flex gap-2">
                            {following ? (
                                <>
                                    <Button
                                        label="Se désabonner"
                                        icon="pi pi-times"
                                        loading={followLoading}
                                        onClick={handleFollow}
                                        className="p-button-outlined p-button-danger rounded-full font-bold px-4"
                                        size="small"
                                    />
                                </>
                            ) : (
                                <Button
                                    label="Suivre"
                                    icon="pi pi-plus"
                                    loading={followLoading}
                                    onClick={handleFollow}
                                    className="!bg-black dark:!bg-white !border-black dark:!border-white !text-white dark:!text-black hover:!bg-gray-800 dark:hover:!bg-gray-200 rounded-full font-bold px-6"
                                    size="small"
                                />
                            )}
                            {!isSelf && (
                                <Button
                                    label={conversation ? "Message" : "Créer conversation"}
                                    icon="pi pi-envelope"
                                    className="!bg-white dark:!bg-gray-800 !border !border-gray-300 dark:!border-gray-600 !text-gray-800 dark:!text-white !font-bold !rounded-full !px-5 hover:!bg-gray-50 dark:hover:!bg-gray-700 hover:!border-gray-400 hover:shadow-md transition-all duration-200"
                                    size="small"
                                    onClick={() => {
                                        if (conversation) {
                                            navigate(`/conv/${conversation.dmId}`);
                                        } else {
                                            createConversation(currentUser?.userId,id).then((conv)=>{navigate(`/conv/${conv.dmId}`)});
                                        }
                                    }}
                                />
                            )}
                            {isAdmin && (
                                <Button
                                    icon="pi pi-trash"
                                    className="!rounded-full !border-red-200 !text-red-500 hover:!bg-red-50 dark:hover:!bg-red-900/20 !bg-white dark:!bg-gray-800 !w-10 !h-10"
                                    outlined
                                    tooltip="Supprimer ce compte (Admin)"
                                    tooltipOptions={{ position: 'bottom' }}
                                    onClick={handleDeleteUser}
                                />
                            )}
                        </div>
                    )}

                    {isSelf && (
                        <div className="mt-3 flex gap-2">
                            <Button
                                label="Modifier profil"
                                className="!rounded-full !border-gray-300 dark:!border-gray-600 !text-black dark:!text-white !font-bold hover:!bg-gray-100 dark:hover:!bg-gray-700 !bg-white dark:!bg-gray-800 !px-4 !py-2"
                                outlined
                                onClick={() => {
                                    openEditDialog();
                                }}
                            />
                            <Button
                                icon="pi pi-ban"
                                className="!rounded-full !border-gray-300 dark:!border-gray-600 !text-black dark:!text-white hover:!bg-gray-100 dark:hover:!bg-gray-700 !bg-white dark:!bg-gray-800 !w-10 !h-10"
                                outlined
                                tooltip="Utilisateurs bloqués"
                                tooltipOptions={{ position: 'bottom' }}
                                onClick={openBlockedDialog}
                            />
                        </div>
                    )}
                </div>

                <div className="mt-3">
                    <div className="flex items-center gap-2">
                        <h1 className="text-xl font-extrabold m-0 leading-none text-black dark:text-white">{user.name}</h1>
                        {user.role === 'ROLE_ADMIN' ? (
                            <Tag severity="secondary" value="Admin" rounded></Tag>
                        ) : (
                            <Tag value="Utilisateur" rounded severity="danger" />
                        )}
                    </div>
                    <p className="text-gray-500 dark:text-gray-400 m-0">@{user.username}</p>

                    <p className="mt-3 whitespace-pre-line text-[15px] text-gray-900 dark:text-gray-200 leading-snug">
                        {user.bio || "Aucune biographie."}
                    </p>

                    <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-gray-500 dark:text-gray-400 text-[14px]">
                        {user.address?.country && (
                            <span className="flex items-center gap-1">
                                <i className="pi pi-map-marker text-gray-400 dark:text-gray-500"></i>
                                {user.address.city}, {user.address.zip}
                            </span>
                        )}
                        {user.birthDate && (
                            <span className="flex items-center gap-1">
                                <i className="pi pi-calendar text-gray-400 dark:text-gray-500"></i>
                                Né(e) le {new Date(user.birthDate).toLocaleDateString()}
                            </span>
                        )}
                    </div>

                    <div className="flex gap-4 mt-3 text-[14px]">
                        <Link to={`/following/${user.userId}`}>
                            <span className="hover:underline cursor-pointer">
                                <strong className="text-black dark:text-white">{followers == null ? 0 : followers.length}</strong> <span className="text-gray-500 dark:text-gray-400">abonnés</span>
                            </span>
                        </Link>
                    </div>
                </div>
            </div>

            <div className="mt-2 border-t border-gray-100 dark:border-gray-800">
                <TabView
                    pt={{
                        nav: { className: 'flex border-b border-gray-200 dark:border-gray-800 dark:bg-gray-900' },
                        inkbar: { className: 'bg-primary h-1' },
                        panelContainer: { className: '!bg-white dark:!bg-gray-900' }
                    }}
                >
                    <TabPanel
                        header="Posts"
                        headerClassName="flex-1"
                        pt={{
                            content: { className: 'dark:bg-gray-900 !p-0' },
                            header: { className: 'dark:bg-gray-900 !p-0 border-none' }
                        }}
                        headerTemplate={(options) => (
                            <div
                                onClick={options.onClick}
                                className={`w-full h-full flex justify-center items-center p-4 font-semibold text-[15px] cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${options.selected ? 'text-black dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}
                            >
                                Posts
                            </div>
                        )}
                    >
                        {loadingPost ? <div className="flex justify-center p-4"><ProgressSpinner style={{ width: '40px', height: '40px' }} /></div> : post?.length === 0 ? <div className="p-8 text-center text-gray-500 dark:text-gray-400">Aucun post pour le moment.</div> : ""}
                        <div>
                            {post?.map((post, index) => (
                                <Post
                                    key={post.postId || index}
                                    post={post}
                                />
                            ))}
                        </div>
                    </TabPanel>

                    {isSelf && (
                        <TabPanel
                            header="J'aime"
                            headerClassName="flex-1"
                            pt={{
                                content: { className: 'dark:bg-gray-900 !p-0' },
                                header: { className: 'dark:bg-gray-900 !p-0 border-none' }
                            }}
                            headerTemplate={(options) => (
                                <div
                                    onClick={options.onClick}
                                    className={`w-full h-full flex justify-center items-center p-4 font-semibold text-[15px] cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${options.selected ? 'text-black dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}
                                >
                                    J'aime
                                </div>
                            )}
                        >
                            {likedPosts === null ? (
                                <div className="flex justify-center p-4"><ProgressSpinner style={{ width: '40px', height: '40px' }} /></div>
                            ) : likedPosts.length === 0 ? (
                                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                                    Vous n'avez aimé aucun post.
                                </div>
                            ) : (
                                <div>
                                    {likedPosts.map((p, index) => (
                                        <Post
                                            key={p.postId || index}
                                            post={p}
                                        />
                                    ))}
                                </div>
                            )}
                        </TabPanel>
                    )}
                </TabView>
            </div>

            <Dialog
                header="Bannir l'utilisateur"
                visible={showBanDialog}
                style={{ width: '90%', maxWidth: '400px' }}
                onHide={() => setShowBanDialog(false)}
                contentClassName="dark:bg-gray-900"
                headerClassName="dark:bg-gray-900 dark:text-white"
                footer={
                    <div className="flex justify-end gap-2 dark:bg-gray-900">
                        <Button label="Annuler" icon="pi pi-times" onClick={() => setShowBanDialog(false)} className="p-button-text text-gray-600 dark:text-gray-400" />
                        <Button label="Confirmer" severity="danger" onClick={confirmBan} loading={banLoading} autoFocus />
                    </div>
                }
            >
                <div className="flex flex-col gap-4 pt-2">
                    <div className="flex flex-col gap-2">
                        <label htmlFor="reason" className="font-bold text-gray-700 dark:text-gray-300">Raison du bannissement</label>
                        <InputText
                            id="reason"
                            value={banReason}
                            onChange={(e) => setBanReason(e.target.value)}
                            placeholder="Ex: Spam, Comportement toxique..."
                            className="w-full dark:bg-gray-800 dark:text-white dark:border-gray-700"
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <label htmlFor="duration" className="font-bold text-gray-700 dark:text-gray-300">Durée (en heures)</label>
                        <InputNumber
                            id="duration"
                            value={banDuration}
                            onValueChange={(e) => setBanDuration(e.value || 0)}
                            showButtons
                            min={1}
                            max={8760}
                            suffix=" h"
                            className="w-full"
                            inputClassName="dark:bg-gray-800 dark:text-white dark:border-gray-700"
                        />
                        <small className="text-gray-500 dark:text-gray-400">Mettez 8760 pour 1 an.</small>
                    </div>
                </div>
            </Dialog>

            <Dialog
                header="Modifier le profil"
                visible={showUpdateDialog}
                style={{ width: '90%', maxWidth: '600px' }}
                onHide={() => setShowUpdateDialog(false)}
                footer={renderEditFooter()}
                className="p-fluid"
                contentClassName="dark:bg-gray-900"
                headerClassName="dark:bg-gray-900 dark:text-white"
            >
                <div className="flex flex-col gap-6 pt-2">

                    <div className="flex flex-col gap-2">
                        <div className="flex flex-col gap-2">
                            <label htmlFor="editName" className="font-bold text-gray-700 dark:text-gray-300">Avatar Url</label>
                            <InputText id="editName" value={editAvatar} onChange={(e) => setEditAvatar(e.target.value)} className="dark:bg-gray-800 dark:text-white dark:border-gray-700" />
                        </div>

                    </div>

                    <div className="flex flex-col gap-4">
                        <div className="flex flex-col gap-2">
                            <label htmlFor="editName" className="font-bold text-gray-700 dark:text-gray-300">Nom d'affichage</label>
                            <InputText id="editName" value={editName} onChange={(e) => setEditName(e.target.value)} className="dark:bg-gray-800 dark:text-white dark:border-gray-700" />
                        </div>
                        <div className="flex flex-col gap-2">
                            <label htmlFor="editBio" className="font-bold text-gray-700 dark:text-gray-300">Bio</label>
                            <InputTextarea id="editBio" value={editBio} onChange={(e) => setEditBio(e.target.value)} rows={3} autoResize className="dark:bg-gray-800 dark:text-white dark:border-gray-700" />
                        </div>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="font-bold text-gray-700 dark:text-gray-300">Localisation</label>
                        <div className="grid grid-cols-2 gap-3">
                            <InputText placeholder="Ville" value={editCity} onChange={(e) => setEditCity(e.target.value)} className="dark:bg-gray-800 dark:text-white dark:border-gray-700" />
                            <InputText placeholder="Code Postal" value={editZip} onChange={(e) => setEditZip(e.target.value)} className="dark:bg-gray-800 dark:text-white dark:border-gray-700" />
                            <InputText placeholder="Pays" className="col-span-2 dark:bg-gray-800 dark:text-white dark:border-gray-700" value={editCountry} onChange={(e) => setEditCountry(e.target.value)} />
                        </div>
                    </div>
                </div>
            </Dialog>

            <Dialog
                header="Utilisateurs bloqués"
                visible={showBlockedDialog}
                style={{ width: '90%', maxWidth: '500px' }}
                onHide={() => setShowBlockedDialog(false)}
                contentClassName="dark:bg-gray-900"
                headerClassName="dark:bg-gray-900 dark:text-white"
            >
                {loadingBlocked ? (
                    <div className="flex justify-center p-4">
                        <ProgressSpinner style={{ width: '40px', height: '40px' }} />
                    </div>
                ) : blockedUsers.length === 0 ? (
                    <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                        <i className="pi pi-check-circle text-green-500 text-2xl mb-2"></i>
                        <p>Vous n'avez bloqué aucun utilisateur.</p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-2">
                        {blockedUsers.map((blockedUser) => (
                            <div key={blockedUser.userId} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                                <div className="flex items-center gap-3">
                                    <Avatar
                                        image={blockedUser.avatarUrl}
                                        size="normal"
                                        shape="circle"
                                        className="flex-shrink-0"
                                        style={{ backgroundColor: !blockedUser.avatarUrl ? '#fc5522' : undefined, color: '#ffffff' }}
                                        label={!blockedUser.avatarUrl ? blockedUser.username?.charAt(0).toUpperCase() : undefined}
                                    />
                                    <div>
                                        <p className="font-semibold text-black dark:text-white m-0">{blockedUser.name}</p>
                                        <p className="text-gray-500 dark:text-gray-400 text-sm m-0">@{blockedUser.username}</p>
                                    </div>
                                </div>
                                <Button
                                    label="Débloquer"
                                    icon="pi pi-unlock"
                                    size="small"
                                    className="!rounded-full !bg-red-500 !border-red-500 !text-white hover:!bg-red-600"
                                    onClick={() => handleUnblock(blockedUser.userId!)}
                                />
                            </div>
                        ))}
                    </div>
                )}
            </Dialog>
        </div>
    );
}

export default UserProfil;