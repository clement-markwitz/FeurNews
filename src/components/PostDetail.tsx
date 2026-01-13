import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { InputTextarea } from 'primereact/inputtextarea';
import { Toast } from 'primereact/toast';
import { Rating } from "primereact/rating";

import { getPostWithNotes, createNote, getMe, deleteNote, updateNote,
    likePost,
    unlikePost,
    getAverageRating,
    getCurrentUserId, checkUserLiked, getCountPost, getUserNote, getUser } from '../services';
import type { PostWithNotes, UserData, NoteDTO } from '../types';

// Star Rating Component
const StarRating: React.FC<{ value: number; onChange: (value: number) => void; readonly?: boolean }> = ({ value, onChange, readonly = false }) => {
    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    disabled={readonly}
                    onClick={() => !readonly && onChange(star)}
                    className={`text-xl ${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-110'} transition-transform`}
                >
                    <i className={`pi ${star <= value ? 'pi-star-fill text-yellow-400' : 'pi-star text-gray-300'}`} />
                </button>
            ))}
        </div>
    );
};

const PostDetail: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const toast = useRef<Toast>(null);
    const [post, setPost] = useState<PostWithNotes | null>(null);
    const [author, setAuthor] = useState<UserData | null>(null);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<UserData | null>(null);
    const [newComment, setNewComment] = useState('');
    const [submitting, setSubmitting] = useState(false);

    // Stockage des infos utilisateurs pour les commentaires (id -> UserData)
    const [commentUsers, setCommentUsers] = useState<Record<string, UserData>>({});

    const [countLikePost, setCountLikePost] = useState(0);
    const [isLikedByMe, setIsLikedByMe] = useState(false);
    const [averageRating, setAverageRating] = useState<number | null>(null);
    const [hasRated, setHasRated] = useState(false);
    const [showRateInput, setShowRateInput] = useState(false);

    // Edit state
    const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
    const [editComment, setEditComment] = useState('');
    const [editScore, setEditScore] = useState(5);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (id) {
            loadPostData(id);
            loadStatsData(id);
            getMe().then(setCurrentUser).catch(console.error);
        }
    }, [id]);

    // Effet pour charger les infos des utilisateurs des commentaires
    useEffect(() => {
        if (post && post.notes) {
            const fetchCommentAuthors = async () => {
                // Identifier les ID uniques qui ne sont pas encore chargés
                const userIdsToFetch = Array.from(new Set(
                    post.notes
                        .map(n => n.userId)
                        .filter(uid => uid && !commentUsers[uid])
                )) as string[];

                if (userIdsToFetch.length === 0) return;

                const newUsersMap: Record<string, UserData> = {};

                // Récupérer les infos en parallèle
                await Promise.all(userIdsToFetch.map(async (uid) => {
                    try {
                        const userData = await getUser(uid);
                        if (userData) {
                            newUsersMap[uid] = userData;
                        }
                    } catch (err) {
                        console.error(`Impossible de charger l'user ${uid}`, err);
                    }
                }));

                // Mettre à jour le state seulement si on a récupéré de nouvelles données
                if (Object.keys(newUsersMap).length > 0) {
                    setCommentUsers(prev => ({ ...prev, ...newUsersMap }));
                }
            };

            fetchCommentAuthors();
        }
    }, [post?.notes]); // Se déclenche quand les notes changent

    const loadPostData = (postId: string) => {
        getPostWithNotes(postId)
            .then(async (data) => {
                setPost(data);

                if (data.userId) {
                    try {
                        const authorData = await getUser(data.userId);
                        setAuthor(authorData);
                    } catch (err) {
                        console.error("Impossible de charger l'auteur", err);
                    }
                }

                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    };

    const loadStatsData = async (postId: string) => {
        try {
            const [likesCount, liked, avgRating] = await Promise.all([
                getCountPost(postId),
                checkUserLiked(postId),
                getAverageRating(postId)
            ]);

            setCountLikePost(likesCount);
            setIsLikedByMe(liked);
            setAverageRating(avgRating);

            let myUserId = getCurrentUserId();
            if (!myUserId || !myUserId.includes('-')) {
                try {
                    const me = await getMe();
                    if (me && me.userId) {
                        myUserId = me.userId;
                    }
                } catch (e) {  }
            }

            if (myUserId) {
                const myNote = await getUserNote(postId, myUserId);
                if (myNote) setHasRated(true);
            }

        } catch (e) {
            console.error("Erreur chargement stats post", e);
        }
    };

    const handleUserClick = (targetUserId?: string) => {
        const uid = targetUserId || author?.userId;
        if (uid) {
            navigate(`/${uid}`);
        }
    };

    const handleLike = async () => {
        if (!id) return;
        const previousLikedState = isLikedByMe;
        const previousCount = countLikePost;

        const newLikedState = !isLikedByMe;
        setIsLikedByMe(newLikedState);
        setCountLikePost(prev => newLikedState ? prev + 1 : prev - 1);

        try {
            if (previousLikedState) {
                await unlikePost(id);
            } else {
                await likePost(id);
            }
        } catch (error) {
            console.error("Erreur like/unlike", error);
            setIsLikedByMe(previousLikedState);
            setCountLikePost(previousCount);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: "Action impossible" });
        }
    };

    const handleRate = async (e: any) => {
        const value = e.value;
        if (!value || !id) return;

        try {
            await createNote(id, "", value);
            setHasRated(true);
            setShowRateInput(false);
            const newAvg = await getAverageRating(id);
            setAverageRating(newAvg);
            toast.current?.show({ severity: 'success', summary: 'Succès', detail: 'Note enregistrée' });
        } catch (error) {
            console.error("Erreur lors de la notation", error);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: "Impossible de noter" });
        }
    };

    const handleSendComment = async () => {
        if (!newComment.trim() || !id) return;
        setSubmitting(true);

        try {
            // Note: createNote returns NoteDTO usually without user details populated yet
            const createdNote = await createNote(id, newComment, 5);

            // Recharger tout le post est le plus sûr pour avoir l'état cohérent
            loadPostData(id);

            setNewComment('');
            toast.current?.show({ severity: 'success', summary: 'Envoyé', detail: 'Votre réponse a été publiée' });
        } catch (error) {
            console.error(error);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: "Impossible d'envoyer la réponse" });
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteComment = async (noteId: string) => {
        if (!id || !noteId) return;

        try {
            await deleteNote(id, noteId);
            loadPostData(id);
            toast.current?.show({ severity: 'success', summary: 'Supprimé', detail: 'Commentaire supprimé' });
        } catch (error) {
            console.error(error);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: "Impossible de supprimer le commentaire" });
        }
    };

    const handleStartEdit = (note: NoteDTO) => {
        setEditingNoteId(note.id || null);
        setEditComment(note.comment);
        setEditScore(note.score || 5);
    };

    const handleCancelEdit = () => {
        setEditingNoteId(null);
        setEditComment('');
        setEditScore(5);
    };

    const handleSaveEdit = async () => {
        if (!id || !editingNoteId || !editComment.trim()) return;
        setSaving(true);

        try {
            await updateNote(id, editingNoteId, editComment, editScore);
            loadPostData(id);
            setEditingNoteId(null);
            setEditComment('');
            setEditScore(5);
            toast.current?.show({ severity: 'success', summary: 'Modifié', detail: 'Commentaire mis à jour' });
        } catch (error) {
            console.error(error);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: "Impossible de modifier le commentaire" });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="flex justify-center p-8"><i className="pi pi-spin pi-spinner text-2xl"></i></div>;
    if (!post) return <div className="text-center p-8">Post introuvable</div>;

    const commentsToDisplay = (post.notes || []).filter(note => note.comment && note.comment.trim() !== "");

    return (
        <div className="bg-white min-h-screen pb-20">
            <style>{`
                .custom-yellow-rating .p-rating-item.p-rating-item-active .p-rating-icon {
                    color: #eab308 !important; 
                }
                .custom-yellow-rating .p-rating-item .p-rating-icon:hover {
                    color: #eab308 !important;
                }
            `}</style>
            <Toast ref={toast} />
            <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-md border-b border-gray-100 p-3 flex items-center gap-4">
                <Button
                    icon="pi pi-arrow-left"
                    rounded text severity="secondary"
                    onClick={() => navigate(-1)}
                    aria-label="Retour"
                />
                <h2 className="text-xl font-bold">Post</h2>
            </div>
            <div className="p-4 border-b border-gray-100">
                <div className="flex gap-3 mb-3">
                    <Avatar
                        image={author?.avatarUrl}
                        icon="pi pi-user"
                        size="large"
                        shape="circle"
                        className="bg-gray-200 text-gray-500 flex-shrink-0 cursor-pointer hover:brightness-90 transition"
                        label={!author?.avatarUrl && author?.username ? author.username.charAt(0).toUpperCase() : undefined}
                        onClick={() => handleUserClick(author?.userId)}
                    />

                    <div className="flex flex-col justify-center">
                        <div className="flex items-center gap-2">
                            <span
                                className="font-bold text-black hover:underline cursor-pointer"
                                onClick={() => handleUserClick(author?.userId)}
                            >
                                {author?.name || author?.username || 'Utilisateur'}
                            </span>

                            {post.theme && post.theme !== 'Général' && (
                                <span className="bg-gray-100 text-gray-500 text-xs px-2 py-0.5 rounded-full">
                                    {post.theme}
                                </span>
                            )}
                        </div>

                        <span className="text-gray-500 text-sm">
                            @{author?.username || '...'}
                        </span>
                    </div>
                </div>

                <div className="text-xl text-gray-900 leading-normal whitespace-pre-wrap mb-4">
                    {post.text}
                </div>

                {post.images && post.images.length > 0 && (
                    <div className="flex flex-col gap-2 mb-4">
                        {post.images.map((img, idx) => (
                            <img key={idx} src={img} alt="Post content" className="w-full rounded-xl border border-gray-100" />
                        ))}
                    </div>
                )}

                <div className="flex items-center gap-8 mt-4 mb-2 pt-2 text-gray-500">
                    <div
                        className={`flex items-center gap-2 transition group cursor-pointer ${isLikedByMe ? 'text-[#fd5523]' : 'hover:text-[#fd5523]'}`}
                        onClick={handleLike}
                    >
                        <div className={`p-2 rounded-full group-hover:bg-[#f91880]/10 transition`}>
                            <i className={`pi ${isLikedByMe ? 'pi-heart-fill' : 'pi-heart'} text-xl`}></i>
                        </div>
                        <span className="text-lg">{countLikePost}</span>
                    </div>

                    <div className="flex items-center gap-2">
                        {hasRated ? (
                            <div className="flex items-center gap-1 text-[#eab308] font-semibold" title="Note moyenne">
                                <i className="pi pi-star-fill text-xl"></i>
                                <span className="text-lg">{averageRating !== null ? averageRating.toFixed(1) : "-"}</span>
                                <span className="text-gray-400 text-sm font-normal">/5</span>
                            </div>
                        ) : showRateInput ? (
                            <Rating
                                value={0}
                                onChange={handleRate}
                                cancel={false}
                                stars={5}
                                className="custom-yellow-rating"
                            />
                        ) : (
                            <div
                                onClick={() => setShowRateInput(true)}
                                className="flex items-center gap-2 transition group cursor-pointer hover:text-[#eab308]"
                            >
                                <div className="p-2 rounded-full group-hover:bg-[#eab308]/10 transition">
                                    <i className="pi pi-star text-xl"></i>
                                </div>
                                <span className="text-sm font-medium">Noter</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="text-gray-500 text-sm py-3 border-t border-gray-100 mt-2">
                    {commentsToDisplay.length} commentaire{commentsToDisplay.length > 1 ? 's' : ''}
                </div>
            </div>

            <div className="p-4 border-b border-gray-100 bg-gray-50/30">
                <div className="flex gap-3">
                    <Avatar
                        image={currentUser?.avatarUrl}
                        icon="pi pi-user"
                        shape="circle"
                        className="bg-gray-200 text-gray-500 mt-1"
                    />
                    <div className="flex-1">
                        <InputTextarea
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Commenter ce post..."
                            className="w-full !border-none !shadow-none bg-transparent text-lg p-0 focus:!ring-0 focus:!shadow-none focus:!outline-none focus:!border-none mb-2"
                            autoResize
                            rows={1}
                        />
                        <div className="flex justify-end gap-2">
                            <Button
                                label="Répondre"
                                className="!border-none !outline-none px-5 py-2 font-bold rounded-full text-sm shadow-md focus:!shadow-md focus:!outline-none focus:!ring-0 focus:!border-none transition-all hover:opacity-90 disabled:opacity-50"
                                style={{ background: 'linear-gradient(90deg, #e63946, #fca311)' }}
                                onClick={handleSendComment}
                                disabled={!newComment.trim() || submitting}
                                loading={submitting}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div>
                {commentsToDisplay.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                        Aucun commentaire pour le moment.
                    </div>
                ) : (
                    [...commentsToDisplay].reverse().map((note, idx) => {
                        // Check if this note belongs to the current user
                        const isOwnNote = note.userId && currentUser?.userId && note.userId === currentUser.userId;
                        const isEditing = editingNoteId === note.id;

                        // Récupérer les infos de l'utilisateur qui a commenté
                        const commentAuthor = note.userId ? commentUsers[note.userId] : null;

                        return (
                            <div key={note.id || idx} className="p-4 border-b border-gray-100 hover:bg-gray-50 transition">
                                <div className="flex gap-3">
                                    <Avatar
                                        image={commentAuthor?.avatarUrl}
                                        icon={!commentAuthor?.avatarUrl ? "pi pi-user" : undefined}
                                        label={!commentAuthor?.avatarUrl && commentAuthor?.username ? commentAuthor.username.charAt(0).toUpperCase() : undefined}
                                        shape="circle"
                                        className="bg-gray-100 text-gray-400 flex-shrink-0 cursor-pointer"
                                        onClick={() => handleUserClick(note.userId)}
                                    />
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <div className="flex flex-col">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className="font-bold text-sm cursor-pointer hover:underline"
                                                        onClick={() => handleUserClick(note.userId)}
                                                    >
                                                        {commentAuthor?.username || (isOwnNote && currentUser?.username ? currentUser.username : 'Utilisateur')}
                                                    </span>
                                                    {!isEditing && note.score && (
                                                        <StarRating value={note.score} onChange={() => { }} readonly />
                                                    )}
                                                </div>
                                                <span className="text-gray-500 text-xs">
                                                    @{commentAuthor?.username || (isOwnNote && currentUser?.username ? currentUser.username : '...')}
                                                </span>
                                            </div>

                                            {isOwnNote && note.id && !isEditing && (
                                                <div className="flex gap-1">

                                                    <Button
                                                        icon="pi pi-pencil"
                                                        rounded
                                                        text
                                                        severity="secondary"
                                                        className="h-8 w-8"
                                                        onClick={() => handleStartEdit(note)}
                                                    />
                                                    <Button
                                                        icon="pi pi-trash"
                                                        rounded
                                                        text
                                                        severity="danger"
                                                        className="h-8 w-8"
                                                        onClick={() => handleDeleteComment(note.id!)}
                                                    />
                                                </div>
                                            )}
                                        </div>

                                        {isEditing ? (
                                            <div className="mt-2">
                                                <InputTextarea
                                                    value={editComment}
                                                    onChange={(e) => setEditComment(e.target.value)}
                                                    className="w-full mb-2"
                                                    autoResize
                                                    rows={2}
                                                />
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm text-gray-600">Note :</span>
                                                        <StarRating value={editScore} onChange={setEditScore} />
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Button
                                                            label="Annuler"
                                                            text
                                                            severity="secondary"
                                                            size="small"
                                                            onClick={handleCancelEdit}
                                                        />
                                                        <Button
                                                            label="Enregistrer"
                                                            size="small"
                                                            className="bg-[#1da1f2] border-none"
                                                            onClick={handleSaveEdit}
                                                            disabled={!editComment.trim() || saving}
                                                            loading={saving}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="text-gray-800 mt-1 whitespace-pre-wrap">{note.comment}</div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

        </div>
    );
};

export default PostDetail;