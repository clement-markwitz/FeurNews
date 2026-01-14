import React, {useEffect, useState, useRef, type JSX} from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { Toast } from 'primereact/toast';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Menu } from 'primereact/menu';
import type {MenuItem, MenuItemOptions} from 'primereact/menuitem';
import {
    getPage, joinPage, searchUsers, isUserMemberOfPage, getMe, getUser, getPageMembers, updatePage, getPosts,
    deletePage, kickMemberFromPage
} from '../../services';
import type { PageData, PostsData, UserData } from '../../types';
import { ProgressSpinner } from "primereact/progressspinner";
import { confirmDialog } from "primereact/confirmdialog";

import Post from '../../components/Post.tsx';
import GoBack from "../../components/GoBack.tsx";
import PageHeader from '../../components/PageHeader.tsx';

/**
 * PageDetail component displays the details of a community page, including posts and member management.
 *
 * @returns {JSX.Element} The PageDetail component.
 */
const PageDetail = (): JSX.Element => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const toast = useRef<Toast>(null);
    const menuRef = useRef<Menu>(null);

    const [page, setPage] = useState<PageData | null>(null);
    const [loading, setLoading] = useState(true);
    const [isMember, setIsMember] = useState(false);

    const [posts, setPosts] = useState<PostsData>([]);

    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [currentUser, setCurrentUser] = useState<UserData | null>(null);

    const [showInviteDialog, setShowInviteDialog] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<UserData[]>([]);
    const [invitingUser, setInvitingUser] = useState<string | null>(null);

    const [showMembersDialog, setShowMembersDialog] = useState(false);
    const [members, setMembers] = useState<UserData[]>([]);
    const [loadingMembers, setLoadingMembers] = useState(false);

    const [showUpdateDialog, setShowUpdateDialog] = useState(false);
    const [editTheme, setEditTheme] = useState("");
    const [editImage, setEditImage] = useState("");
    const [updating, setUpdating] = useState(false);
    const [imageError, setImageError] = useState(false);

    /**
     * Effect to load page data, posts, and user membership status on component mount or when the page ID changes.
     */
    useEffect(() => {
        const loadAllData = async () => {
            if (!id) return;
            setLoading(true);
            setImageError(false);
            try {
                const pageData = await getPage(id);
                setPage(pageData);

                try {
                    const pagePosts = await getPosts(id);
                    setPosts(Array.isArray(pagePosts) ? [...pagePosts].reverse() : []);
                } catch (e) {
                    console.error("Erreur chargement posts page", e);
                }

                try {
                    const userData = await getMe();
                    const realUserId = userData.userId;
                    setCurrentUserId(realUserId);
                    setCurrentUser(userData);

                    if (realUserId) {
                        const memberStatus = await isUserMemberOfPage(id, realUserId);
                        setIsMember(memberStatus);
                    }
                } catch (e) {
                    console.log("Utilisateur non connecté ou erreur /me", e);
                }
            } catch (err) {
                console.error(err);
                toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Impossible de charger la page' });
            } finally {
                setLoading(false);
            }
        };

        loadAllData();
    }, [id]);

    const isCreator = page?.userId && currentUser?.userId && page.userId === currentUser.userId;
    const isAdmin = currentUser?.role === 'ROLE_ADMIN';
    const canEdit = isCreator || isAdmin;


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
                <span className="font-bold !text-red-600" style={{ color: '#dc2626' }}>{item.label}</span>
            </a>
        );
    };

    /**
     * Handles the deletion of the page after confirmation.
     */
    const handleDeletePage = async () => {
        if (!page) return;

        try {
            await deletePage(page.pageId);
            toast.current?.show({ severity: 'success', summary: 'Succès', detail: 'Page supprimée' });
            setTimeout(() => {
                navigate('/pages');
            }, 1000);
        } catch (error) {
            console.error(error);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Impossible de supprimer la page.' });
        }
    }

    /**
     * Shows a confirmation dialog before deleting the page.
     */
    const confirmDelete = () => {
        confirmDialog({
            message: 'Êtes-vous sûr de vouloir supprimer cette page ? Cette action est irréversible.',
            header: 'Confirmation de suppression',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Oui, supprimer',
            rejectLabel: 'Annuler',
            acceptClassName: 'p-button-danger',
            accept: handleDeletePage
        });
    };

    /**
     * Handles kicking a member from the page after confirmation.
     *
     * @param userId - The ID of the user to be kicked.
     */
    const handleKickMember = (userId: string): void => {
        confirmDialog({
            message: 'Êtes-vous sûr de vouloir expulser ce membre de la page ?',
            header: 'Confirmation d\'expulsion',
            icon: 'pi pi-exclamation-triangle',
            acceptLabel: 'Oui, expulser',
            rejectLabel: 'Annuler',
            acceptClassName: 'p-button-danger',
            accept: async () => {
                if (!page) return;
                try {
                    await kickMemberFromPage(page.pageId, userId);
                    toast.current?.show({ severity: 'success', summary: 'Succès', detail: 'Membre expulsé.' });
                    setMembers(prevMembers => prevMembers.filter(member => member.userId !== userId));
                } catch (error) {
                    console.error(error);
                    toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Impossible d\'expulser le membre.' });
                }
            }
        });
    }

    const menuItems: MenuItem[] = [
        {
            label: 'Modifier',
            icon: 'pi pi-pencil',
            command: () => openEditDialog(),
            template: normalItemTemplate
        },
        {
            label: 'Supprimer',
            icon: 'pi pi-trash',
            command: confirmDelete,
            template: redItemTemplate
        }
    ];

    /**
     * Handles user search for invitations.
     *
     * @param query - The search query string.
     */
    const handleSearch = async (query: string) => {
        setSearchQuery(query);
        if (query.length > 1) {
            try {
                const results = await searchUsers(query);
                setSearchResults(results.filter(u => u.userId !== currentUserId));
            } catch (e) { console.error(e); }
        } else { setSearchResults([]); }
    };

    /**
     * Handles inviting a user to the page.
     *
     * @param targetUserId - The ID of the user to invite.
     */
    const handleInvite = async (targetUserId: string) => {
        if (!page) return;
        setInvitingUser(targetUserId);
        try {
            await joinPage(page.pageId, targetUserId);
            toast.current?.show({ severity: 'success', summary: 'Invitation envoyée', detail: 'Utilisateur ajouté.', life: 3000 });
            setShowInviteDialog(false);
            setSearchQuery('');
            setSearchResults([]);
        } catch (e :any) {
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: e.message || "Impossible d'ajouter.", life: 3000 });
            console.log(e);
        } finally { setInvitingUser(null); }
    }

    /**
     * Handles viewing members of the page.
     */
    const handleViewMembers = async () => {
        if (!page) return;
        setShowMembersDialog(true);
        setLoadingMembers(true);
        try {
            const memberIds = await getPageMembers(page.pageId);
            const memberPromises = memberIds.map(userId => getUser(userId).catch(() => null));
            const membersData = await Promise.all(memberPromises);
            setMembers(membersData.filter((u): u is UserData => u !== null));
        } catch (e) {
            console.error(e);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Impossible de charger les membres' });
        } finally { setLoadingMembers(false); }
    };

    /**
     * Opens the edit dialog with current page data.
     */
    const openEditDialog = () => {
        if (page) {
            setEditTheme(page.theme || "");
            setEditImage(page.images && page.images.length > 0 ? page.images[0] : "");
            setShowUpdateDialog(true);
        }
    };

    /**
     * Handles saving the updated page data.
     */
    const handleSavePage = async () => {
        if (!page) return;
        setUpdating(true);
        try {
            const updatedData: Partial<PageData> = {
                theme: editTheme,
                images: editImage ? [editImage] : []
            };

            const newPage = await updatePage(page.pageId, updatedData);
            setPage(newPage);
            setImageError(false);
            toast.current?.show({ severity: 'success', summary: 'Succès', detail: 'Page mise à jour !' });
            setShowUpdateDialog(false);
        } catch (e) {
            console.error(e);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Impossible de modifier la page.' });
        } finally {
            setUpdating(false);
        }
    };

    /**
     * Renders the footer for the edit dialog.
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
                onClick={handleSavePage}
                loading={updating}
                autoFocus
                className="!border-none px-6 font-bold rounded-full hover:opacity-90 transition-opacity"
                style={{ background: 'linear-gradient(90deg, #e63946, #fca311)' }}
            />
        </div>
    );

    if (loading) return <div className="p-8 text-center dark:bg-gray-900 dark:text-white h-screen">Chargement...</div>;
    if (!page) return <div className="p-8 text-center text-gray-500 dark:bg-gray-900 dark:text-gray-400 h-screen">Page introuvable</div>;

    const imageUrl = page.images && page.images.length > 0 ? page.images[0] : null;
    const showImage = imageUrl && !imageError;

    return (
        <div className="min-h-screen bg-white dark:bg-gray-900 pb-20 transition-colors duration-300">
            <Toast ref={toast} />

            <Menu
                model={menuItems}
                popup
                ref={menuRef}
                id="popup_menu_page"
                style={{ borderRadius: '15px', padding: 0, overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                pt={{
                    menu: { className: 'dark:bg-gray-900 border dark:border-gray-800' }
                }}
            />

            <PageHeader>
                {/* Left */}
                <div className="flex items-center gap-4 min-w-0">
                    <GoBack />
                    <h1 className="text-xl font-bold capitalize truncate text-black dark:text-white">{page.theme}</h1>
                </div>

                {/* Right */}
                {canEdit && (
                    <Button
                        icon="pi pi-ellipsis-v"
                        rounded
                        text
                        className="!text-black dark:!text-white hover:!bg-gray-100 dark:hover:!bg-gray-800"
                        onClick={(event) => menuRef.current?.toggle(event)}
                    />
                )}
            </PageHeader>

            {/* Banner */}
            <div className="relative h-48 bg-gradient-to-r from-indigo-100 to-purple-50 dark:from-gray-800 dark:to-gray-700">
                {showImage && (
                    <img
                        key={imageUrl}
                        src={imageUrl}
                        alt={page.theme}
                        className="w-full h-full object-cover opacity-60"
                        onError={() => setImageError(true)}
                    />
                )}
                <div className="absolute -bottom-10 left-4">
                    {showImage ? (
                        <img
                            key={`avatar-${imageUrl}`}
                            src={imageUrl}
                            alt={page.theme}
                            className="w-24 h-24 rounded-full border-4 border-white dark:border-gray-900 object-cover shadow-md bg-white"
                            onError={() => setImageError(true)}
                        />
                    ) : (
                        <Avatar
                            label={page.theme.charAt(0).toUpperCase()}
                            size="xlarge"
                            shape="circle"
                            className="w-24 h-24 border-4 border-white dark:border-gray-900 bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-3xl"
                        />
                    )}
                </div>
            </div>

            <div className="mt-14 px-4">
                <div className="flex justify-between items-center mb-2">
                    <h2 className="text-2xl font-bold capitalize text-black dark:text-white">{page.theme}</h2>
                    <div>
                        <Button
                            label="Membres"
                            icon="pi pi-users"
                            size="small"
                            outlined
                            severity="secondary"
                            className="bg-white dark:bg-gray-800 text-gray-700 dark:text-white border-gray-300 dark:border-gray-600 shadow-sm mr-2"
                            onClick={handleViewMembers}
                        />
                    </div>
                    {isMember ? (
                        <div className="flex gap-2">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-sm font-medium border border-green-100 dark:border-green-800"><i className="pi pi-check"></i> Membre</span>
                            <Button label="Ajouter" icon="pi pi-user-plus" size="small" outlined onClick={() => setShowInviteDialog(true)} />
                        </div>
                    ) : (
                        <span className="text-gray-500 dark:text-gray-400 text-sm italic">Invitation requise pour rejoindre</span>
                    )}
                </div>

                <div className="mt-8 border-t border-gray-100 dark:border-gray-800 pt-8">
                    {posts.length === 0 ? (
                        <div className="text-center text-gray-400 dark:text-gray-500">
                            <i className="pi pi-comments text-3xl mb-2"></i>
                            <p>Aucun post dans cette communauté pour le moment.</p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-4">
                            {posts.map((post) => (
                                <Post key={post.postId} post={post} />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <Dialog
                header="Inviter un membre"
                visible={showInviteDialog}
                style={{ width: '90%', maxWidth: '500px' }}
                onHide={() => setShowInviteDialog(false)}
                contentClassName="dark:bg-gray-900"
                headerClassName="dark:bg-gray-900 dark:text-white"
            >
                <div className="flex flex-col gap-4 pt-4">
                    <InputText
                        value={searchQuery}
                        onChange={(e) => handleSearch(e.target.value)}
                        placeholder="Rechercher un utilisateur..."
                        className="w-full dark:bg-gray-800 dark:text-white dark:border-gray-700"
                        autoFocus
                    />
                    <div className="flex flex-col gap-2 mt-2 max-h-60 overflow-y-auto">
                        {searchResults.map(user => (
                            <div key={user.userId} className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded border border-gray-100 dark:border-gray-700 transition-colors">
                                <div className="flex items-center gap-2">
                                    <Avatar image={user.avatarUrl} label={!user.avatarUrl ? user.username.charAt(0).toUpperCase() : undefined} shape="circle" />
                                    <span className="font-medium dark:text-white">{user.username}</span>
                                </div>
                                <Button icon="pi pi-plus" rounded text size="small" loading={invitingUser === user.userId} onClick={() => handleInvite(user.userId)} />
                            </div>
                        ))}
                    </div>
                </div>
            </Dialog>

            <Dialog
                header={`Membres (${members.length})`}
                visible={showMembersDialog}
                style={{ width: '90%', maxWidth: '500px' }}
                onHide={() => setShowMembersDialog(false)}
                contentClassName="dark:bg-gray-900"
                headerClassName="dark:bg-gray-900 dark:text-white"
            >
                {loadingMembers ? (<div className="flex justify-center p-8"><ProgressSpinner style={{ width: '50px', height: '50px' }} /></div>) : (
                    <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pt-2">
                        {members.length > 0 ? members.map(user => (
                            <div key={user.userId} className="flex items-center gap-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded cursor-pointer transition-colors hover:shadow-sm" onClick={() => { setShowMembersDialog(false); navigate(`/${user.userId}`); }}>
                                <Avatar image={user.avatarUrl} label={user.username?.charAt(0).toUpperCase()} shape="circle" size="large" />
                                <div className="flex flex-col">
                                    <span className="font-bold dark:text-white">{user.username}</span>
                                    {user.bio && <span className="text-sm text-gray-500 dark:text-gray-400 truncate w-48">{user.bio}</span>}
                                </div>
                                {(canEdit && user.userId !== currentUserId) && (
                                    <Button icon="pi pi-times" rounded text size="small" className="ml-auto !text-red-600 hover:!bg-red-50" onClick={(e) => { e.stopPropagation(); handleKickMember(user.userId); }} />
                                )}
                            </div>
                        )) : (<div className="text-center text-gray-500">Aucun membre trouvé</div>)}
                    </div>
                )}
            </Dialog>

            <Dialog
                header="Modifier la page"
                visible={showUpdateDialog}
                style={{ width: '90%', maxWidth: '500px' }}
                onHide={() => setShowUpdateDialog(false)}
                footer={renderEditFooter()}
                className="p-fluid"
                contentClassName="dark:bg-gray-900"
                headerClassName="dark:bg-gray-900 dark:text-white"
            >
                <div className="flex flex-col gap-6 pt-2">
                    <div className="flex flex-col gap-2">
                        <label htmlFor="editTheme" className="font-bold text-gray-700 dark:text-gray-300">Nom du thème</label>
                        <InputText id="editTheme" value={editTheme} onChange={(e) => setEditTheme(e.target.value)} placeholder="Ex: Cuisine, Sport..." className="dark:bg-gray-800 dark:text-white dark:border-gray-700" />
                    </div>
                    <div className="flex flex-col gap-2">
                        <label htmlFor="editImage" className="font-bold text-gray-700 dark:text-gray-300">URL de l'image</label>
                        <InputText id="editImage" value={editImage} onChange={(e) => setEditImage(e.target.value)} placeholder="https://..." className="dark:bg-gray-800 dark:text-white dark:border-gray-700" />
                        {editImage && (
                            <div className="mt-2 text-center">
                                <img src={editImage} alt="Aperçu" className="max-h-32 object-contain mx-auto border rounded dark:border-gray-700" onError={(e) => (e.target as HTMLImageElement).style.display = 'none'} />
                            </div>
                        )}
                    </div>
                </div>
            </Dialog>
        </div>
    );
}

export default PageDetail;