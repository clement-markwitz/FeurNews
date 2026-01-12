import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { Toast } from 'primereact/toast';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { getPage, joinPage, searchUsers, isUserMemberOfPage, getMe, getUser, getPageMembers } from '../services';
import type { PageData, UserData } from '../types';
import { ProgressSpinner } from "primereact/progressspinner";

/**
 * The page detail component
 * @returns {JSX.Element} The page detail component
 */
export default function PageDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const toast = useRef<Toast>(null);
    const [page, setPage] = useState<PageData | null>(null);
    const [loading, setLoading] = useState(true);
    const [isMember, setIsMember] = useState(false);

    const [currentUserId, setCurrentUserId] = useState<string | null>(null);

    const [showInviteDialog, setShowInviteDialog] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<UserData[]>([]);
    const [invitingUser, setInvitingUser] = useState<string | null>(null);

    const [showMembersDialog, setShowMembersDialog] = useState(false);
    const [members, setMembers] = useState<UserData[]>([]);
    const [loadingMembers, setLoadingMembers] = useState(false);

    useEffect(() => {
        const loadAllData = async () => {
            if (!id) return;
            setLoading(true);
            try {
                const pageData = await getPage(id);
                setPage(pageData);

                try {
                    const userData = await getMe();
                    const realUserId = userData.userId;
                    setCurrentUserId(realUserId);

                    if (realUserId) {
                        const memberStatus = await isUserMemberOfPage(id, realUserId);
                        setIsMember(memberStatus);
                    }
                } catch (e) {
                    console.log("Utilisateur non connecté ou erreur /me");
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

    /**
     * Handle the search input
     * @param query The search query
     */
    const handleSearch = async (query: string) => {
        setSearchQuery(query);
        if (query.length > 1) {
            try {
                const results = await searchUsers(query);
                setSearchResults(results.filter(u => u.userId !== currentUserId));
            } catch (e) {
                console.error(e);
            }
        } else {
            setSearchResults([]);
        }
    };

    /**
     * Handle the invite button
     * @param targetUserId The user id to invite
     */
    const handleInvite = async (targetUserId: string) => {
        if (!page) return;
        setInvitingUser(targetUserId);

        try {
            await joinPage(page.pageId, targetUserId);

            toast.current?.show({
                severity: 'success',
                summary: 'Invitation envoyée',
                detail: 'L\'utilisateur a été ajouté à la page.',
                life: 3000
            });

            setShowInviteDialog(false);
            setSearchQuery('');
            setSearchResults([]);
        } catch (error: any) {
            toast.current?.show({
                severity: 'error',
                summary: 'Erreur',
                detail: error.message || "Impossible d'ajouter cet utilisateur.",
                life: 3000
            });
        } finally {
            setInvitingUser(null);
        }
    }

    /**
     * Handle the view members button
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
        } finally {
            setLoadingMembers(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Chargement...</div>;
    if (!page) return <div className="p-8 text-center text-gray-500">Page introuvable</div>;

    const imageUrl = page.images && page.images.length > 0 ? page.images[0] : null;

    return (
        <div className="min-h-screen bg-white pb-20">
            <Toast ref={toast} />
            <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md p-4 flex items-center gap-4 border-b border-gray-100">
                <Button
                    icon="pi pi-arrow-left"
                    text
                    rounded
                    onClick={() => navigate('/pages')}
                    className="text-black"
                />
                <h1 className="text-xl font-bold capitalize">{page.theme}</h1>
            </div>

            <div className="relative h-48 bg-gradient-to-r from-indigo-100 to-purple-50">
                {imageUrl && (
                    <img
                        src={imageUrl}
                        alt={page.theme}
                        className="w-full h-full object-cover opacity-60"
                    />
                )}
                <div className="absolute -bottom-10 left-4">
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={page.theme}
                            className="w-24 h-24 rounded-full border-4 border-white object-cover shadow-md"
                        />
                    ) : (
                        <Avatar
                            label={page.theme.charAt(0).toUpperCase()}
                            size="xlarge"
                            shape="circle"
                            className="w-24 h-24 border-4 border-white bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-3xl"
                        />
                    )}
                </div>
            </div>

            <div className="mt-14 px-4">
                <div className="flex justify-between items-center mb-2">
                    <h2 className="text-2xl font-bold capitalize">{page.theme}</h2>
                    <div>
                        <Button
                            label="Membres"
                            icon="pi pi-users"
                            size="small"
                            outlined
                            severity="secondary"
                            className="bg-white text-gray-700 shadow-sm"
                            onClick={handleViewMembers}
                        />
                    </div>
                    {isMember ? (
                        <div className="flex gap-2">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-50 text-green-600 text-sm font-medium border border-green-100">
                                <i className="pi pi-check"></i>
                                Membre
                            </span>
                            <Button
                                label="Inviter"
                                icon="pi pi-user-plus"
                                size="small"
                                outlined
                                onClick={() => setShowInviteDialog(true)}
                            />
                        </div>
                    ) : (
                        <span className="text-gray-500 text-sm italic">
                            Invitation requise pour rejoindre
                        </span>
                    )}
                </div>

                <div className="mt-8 border-t border-gray-100 pt-8 text-center text-gray-400">
                    <i className="pi pi-comments text-3xl mb-2"></i>
                    <p>Le fil d'actualité de ce thème arrivera bientôt.</p>
                </div>
            </div>

            <Dialog
                header="Inviter un membre"
                visible={showInviteDialog}
                style={{ width: '90%', maxWidth: '500px' }}
                onHide={() => setShowInviteDialog(false)}
            >
                <div className="flex flex-col gap-4 pt-4">
                    <InputText
                        value={searchQuery}
                        onChange={(e) => handleSearch(e.target.value)}
                        placeholder="Rechercher un utilisateur..."
                        className="w-full"
                        autoFocus
                    />

                    <div className="flex flex-col gap-2 mt-2 max-h-60 overflow-y-auto">
                        {searchResults.map(user => (
                            <div key={user.userId} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded border border-gray-100">
                                <div className="flex items-center gap-2">
                                    {user.avatarUrl ? (
                                        <img src={user.avatarUrl} alt={user.username} className="w-8 h-8 rounded-full object-cover" />
                                    ) : (
                                        <Avatar
                                            label={user.username.charAt(0).toUpperCase()}
                                            shape="circle"
                                        />
                                    )}
                                    <span className="font-medium">{user.username}</span>
                                </div>
                                <Button
                                    icon="pi pi-plus"
                                    rounded
                                    text
                                    size="small"
                                    loading={invitingUser === user.userId}
                                    onClick={() => handleInvite(user.userId)}
                                    tooltip="Ajouter à la page"
                                />
                            </div>
                        ))}
                        {searchQuery.length > 1 && searchResults.length === 0 && (
                            <p className="text-center text-gray-500 text-sm py-4">Aucun utilisateur trouvé</p>
                        )}
                        {searchQuery.length <= 1 && (
                            <p className="text-center text-gray-400 text-sm py-4">Tapez un nom pour chercher</p>
                        )}
                    </div>
                </div>
            </Dialog>
            <Dialog
                header={`Membres (${members.length})`}
                visible={showMembersDialog}
                style={{ width: '90%', maxWidth: '500px' }}
                onHide={() => setShowMembersDialog(false)}
            >
                {loadingMembers ? (
                    <div className="flex justify-center p-8">
                        <ProgressSpinner style={{ width: '50px', height: '50px' }} />
                    </div>
                ) : (
                    <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pt-2">
                        {members.length > 0 ? members.map(user => (
                            <div key={user.userId} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer transition-colors hover:shadow-sm"
                                onClick={() => {
                                    setShowMembersDialog(false);
                                    navigate(`/${user.userId}`);
                                }}
                            >
                                <Avatar
                                    image={user.avatarUrl}
                                    label={user.username?.charAt(0).toUpperCase()}
                                    shape="circle"
                                    size="large"
                                />
                                <div className="flex flex-col">
                                    <span className="font-bold">{user.username}</span>
                                    {user.bio && <span className="text-sm text-gray-500 truncate w-48">{user.bio}</span>}
                                </div>
                            </div>
                        )) : (
                            <div className="text-center text-gray-500">Aucun membre trouvé</div>
                        )}
                    </div>
                )}
            </Dialog>
        </div>
    );
}