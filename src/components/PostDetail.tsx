import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { InputTextarea } from 'primereact/inputtextarea';
import { Toast } from 'primereact/toast';

import { getPostWithNotes, createNote, getMe, deleteNote, getUserNote } from '../services';
import type { PostWithNotes, UserData, NoteDTO } from '../types';

const PostDetail: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const toast = useRef<Toast>(null);
    const [post, setPost] = useState<PostWithNotes | null>(null);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState<UserData | null>(null);
    const [newComment, setNewComment] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [userNote, setUserNote] = useState<NoteDTO | null>(null);

    useEffect(() => {
        if (id) {
            loadPostData(id);
            getMe().then(setCurrentUser).catch(console.error);
        }
    }, [id]);

    // Fetch the user's own note for this post (to get the note ID for deletion)
    useEffect(() => {
        if (id && currentUser?.userId) {
            getUserNote(id, currentUser.userId).then(setUserNote).catch(console.error);
        }
    }, [id, currentUser]);

    const loadPostData = (postId: string) => {
        getPostWithNotes(postId)
            .then(data => {
                setPost(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    };

    const handleSendComment = async () => {
        if (!newComment.trim() || !id) return;
        setSubmitting(true);

        try {
            const createdNote = await createNote(id, newComment, 5);
            if (post) {
                // Add the current user ID to the created note to ensure we can delete it immediately
                const noteWithUser = { ...createdNote, userId: currentUser?.userId };
                const updatedNotes = [...(post.notes || []), noteWithUser];
                setPost({ ...post, notes: updatedNotes });
            }
            // Refresh userNote to get the ID of the newly created note
            if (currentUser?.userId) {
                getUserNote(id, currentUser.userId).then(setUserNote).catch(console.error);
            }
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
        if (!id) return;
        try {
            await deleteNote(id, noteId);
            if (post && userNote) {
                // Filter out the deleted note by matching the comment text
                const updatedNotes = (post.notes || []).filter(n => n.comment !== userNote.comment);
                setPost({ ...post, notes: updatedNotes });
            }
            setUserNote(null); // Clear the userNote since we just deleted it
            toast.current?.show({ severity: 'success', summary: 'Supprimé', detail: 'Commentaire supprimé' });
        } catch (error) {
            console.error(error);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: "Impossible de supprimer le commentaire" });
        }
    };

    if (loading) return <div className="flex justify-center p-8"><i className="pi pi-spin pi-spinner text-2xl"></i></div>;
    if (!post) return <div className="text-center p-8">Post introuvable</div>;

    const commentsToDisplay = (post.notes || []).filter(note => note.comment && note.comment.trim() !== "");

    return (
        <div className="bg-white min-h-screen pb-20">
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
                    <Avatar icon="pi pi-user" size="large" shape="circle" className="bg-gray-200 text-gray-500" />
                    <div className="flex flex-col justify-center">
                        <span className="font-bold text-black">Utilisateur</span>
                        <span className="text-gray-500 text-sm">@{post.theme || 'Général'}</span>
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

                <div className="text-gray-500 text-sm py-3 border-t border-gray-100 mt-2">
                    {commentsToDisplay.length} commentaire{commentsToDisplay.length > 1 ? 's' : ''}
                </div>
            </div>

            <div className="p-4 border-b border-gray-100 bg-gray-50/30">
                <div className="flex gap-3">
                    <Avatar icon="pi pi-user" shape="circle" className="bg-gray-200 text-gray-500 mt-1" />
                    <div className="flex-1">
                        <InputTextarea
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Commenter ce post..."
                            className="w-full border-none shadow-none bg-transparent text-lg p-0 focus:ring-0 mb-2"
                            autoResize
                            rows={1}
                        />
                        <div className="flex justify-end gap-2">
                            <Button
                                label="Répondre"
                                className="bg-[#1da1f2] border-none px-4 py-1.5 font-bold rounded-full text-sm hover:bg-[#1a91da]"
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
                        // Check if this note belongs to current user (match by comment text since backend doesn't return userId in all-notes)
                        const isOwnNote = userNote && userNote.comment === note.comment;
                        // Use the ID from userNote since all-notes doesn't return the id
                        const noteIdForDelete = isOwnNote ? userNote.id : note.id;

                        return (
                            <div key={note.id || idx} className="p-4 border-b border-gray-100 hover:bg-gray-50 transition">
                                <div className="flex gap-3">
                                    <Avatar icon="pi pi-user" shape="circle" className="bg-gray-100 text-gray-400" />
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <span className="font-bold text-sm">
                                                {isOwnNote && currentUser?.username ? currentUser.username : 'Anonyme'}
                                            </span>
                                            {isOwnNote && noteIdForDelete && (
                                                <Button
                                                    icon="pi pi-trash"
                                                    rounded
                                                    text
                                                    severity="danger"
                                                    className="h-8 w-8"
                                                    onClick={() => handleDeleteComment(noteIdForDelete)}
                                                />
                                            )}
                                        </div>
                                        <div className="text-gray-800 mt-1 whitespace-pre-wrap">{note.comment}</div>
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