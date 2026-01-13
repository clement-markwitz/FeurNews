// src/components/Post.tsx
import React, { useEffect, useRef, useState } from "react";
import { Avatar } from "primereact/avatar";
import { useNavigate } from "react-router";
import { Rating } from "primereact/rating";
import { Menu } from 'primereact/menu';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { InputTextarea } from 'primereact/inputtextarea';
import { InputText } from 'primereact/inputtext';
import { FileUpload, type FileUploadSelectEvent } from 'primereact/fileupload';
import { Toast } from 'primereact/toast';

import { confirmDialog } from 'primereact/confirmdialog';
import { ProgressSpinner } from "primereact/progressspinner";

import type { PostData, UserData } from "../types";
import {
    getMe,
    getUser,
    checkUserLiked,
    getCountPost,
    likePost,
    unlikePost,
    createNote,
    getAverageRating,
    getUserNote,
    getCurrentUserId,
    getCommentCount,
    updatePost,
    deletePost
} from "../services";
import PostImages from "./PostImages.tsx";

interface PostParams {
    post: PostData;
    onPostUpdated?: (updatedPost: PostData) => void;
    onPostDeleted?: (postId: string) => void;
}

const Post: React.FC<PostParams> = ({ post, onPostUpdated, onPostDeleted }) => {
    const navigate = useNavigate();
    const menuRef = useRef<Menu>(null);
    const toast = useRef<Toast>(null);

    const [user, setUser] = useState<UserData | null>(null);
    const [currentUser, setCurrentUser] = useState<UserData | null>(null);
    const [localPost, setLocalPost] = useState<PostData>(post);

    const [countLikePost, setCountLikePost] = useState(0);
    const [isLikedByMe, setIsLikedByMe] = useState(false);
    const [commentCount, setCommentCount] = useState(0);

    const [averageRating, setAverageRating] = useState<number | null>(null);
    const [hasRated, setHasRated] = useState(false);
    const [showRateInput, setShowRateInput] = useState(false);

    // Edit Logic
    const [showEditDialog, setShowEditDialog] = useState(false);
    const [editedText, setEditedText] = useState("");
    const [editedTheme, setEditedTheme] = useState("");
    const [editedImages, setEditedImages] = useState<string[]>([]);
    const [saving, setSaving] = useState(false);
    const fileUploadRef = useRef<FileUpload>(null);

    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        setLocalPost(post);
        setEditedText(post.text);
        setEditedTheme(post.theme || "");
        setEditedImages(post.images || []);
    }, [post]);

    // Chargement initial
    useEffect(() => {
        const init = async () => {
            setLoading(true);
            try {
                // 1. Récupérer l'auteur
                const author = await getUser(post.userId);
                setUser(author);

                // 2. Récupérer l'utilisateur courant
                try {
                    const me = await getMe();
                    setCurrentUser(me);
                } catch (e) { /* Non connecté */ }

                // 3. Stats
                if (post.postId) {
                    const [likesCount, liked, avgRating, commentsNb] = await Promise.all([
                        getCountPost(post.postId),
                        checkUserLiked(post.postId),
                        getAverageRating(post.postId),
                        getCommentCount(post.postId)
                    ]);

                    setCountLikePost(likesCount);
                    setIsLikedByMe(liked);
                    setAverageRating(avgRating);
                    setCommentCount(commentsNb);

                    const myId = getCurrentUserId();
                    if (myId) {
                        const myNote = await getUserNote(post.postId, myId);
                        if (myNote) setHasRated(true);
                    }
                }
            } catch (e) {
                console.error("Erreur chargement post", e);
            } finally {
                setLoading(false);
            }
        };
        init();
    }, [post.postId, post.userId]);


    const canEdit = currentUser && (currentUser.userId === post.userId || currentUser.role === 'ROLE_ADMIN');


    const normalItemTemplate = (item: MenuItem, options: any) => {
        const handleClick = (e: React.MouseEvent) => {
            if (options.onClick) {
                options.onClick(e);
            }
        };

        return (
            <a
                className="p-menuitem-link flex align-items-center gap-2 text-gray-700 hover:bg-gray-100 cursor-pointer p-3 w-full no-underline rounded-t-xl transition-all"
                onClick={handleClick}
            >
                <span className={`${item.icon} text-gray-600`}></span>
                <span className="text-gray-700 font-medium">{item.label}</span>
            </a>
        );
    };


    const redItemTemplate = (item: MenuItem, options: any) => {
        const handleClick = (e: React.MouseEvent) => {
            if (options.onClick) {
                options.onClick(e);
            }
        };

        return (
            <a
                className="p-menuitem-link flex align-items-center gap-2 !text-red-600 hover:!bg-red-50 cursor-pointer p-3 w-full no-underline rounded-b-xl transition-all"
                onClick={handleClick}
                style={{ color: '#dc2626' }}
            >
                <span className={`${item.icon} !text-red-600`} style={{ color: '#dc2626' }}></span>
                <span className="!text-red-600" style={{ color: '#dc2626' }}>{item.label}</span>
            </a>
        );
    };
    const menuItems = [
        {
            label: 'Modifier',
            icon: 'pi pi-pencil',
            command: () => {
                setEditedText(localPost.text);
                setEditedTheme(localPost.theme || "");
                setEditedImages(localPost.images || []);
                setShowEditDialog(true);
            },
            template: normalItemTemplate
        },
        {
            label: 'Supprimer',
            icon: 'pi pi-trash',
            className: 'text-red-600',
            command: () => confirmDelete(),
            template: redItemTemplate
        }
    ];

    // Helper pour convertir file en base64
    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = (error) => reject(error);
        });
    };

    const onEditImageSelect = async (e: FileUploadSelectEvent) => {
        if (!e.files?.length) return;
        try {
            const newImages = await Promise.all(e.files.map(fileToBase64));
            setEditedImages(prev => [...prev, ...newImages]);
        } catch (err) {
            console.error(err);
        } finally {
            fileUploadRef.current?.clear();
        }
    };

    const removeEditImage = (index: number) => {
        setEditedImages(prev => prev.filter((_, i) => i !== index));
    };

    const handleUpdate = async () => {
        if (!localPost.postId) return;
        setSaving(true);
        try {
            const updatedData = {
                text: editedText,
                theme: editedTheme || "Général",
                images: editedImages
            };
            const updated = await updatePost(localPost.postId, updatedData);
            setLocalPost({ ...localPost, ...updatedData });
            toast.current?.show({ severity: 'success', summary: 'Post mis à jour' });
            setShowEditDialog(false);
            if (onPostUpdated) onPostUpdated(updated);
        } catch (error) {
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Impossible de modifier' });
        } finally {
            setSaving(false);
        }
    };

    const confirmDelete = () => {
        // Cette fonction marche tant que <ConfirmDialog /> est dans App.tsx
        confirmDialog({
            message: 'Voulez-vous vraiment supprimer ce post ?',
            header: 'Confirmation',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            accept: async () => {
                try {
                    if (localPost.postId) {
                        await deletePost(localPost.postId);
                        // On n'affiche pas de toast ici si le composant est démonté juste après
                        if (onPostDeleted) onPostDeleted(localPost.postId);
                    }
                } catch (e) {
                    toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Suppression impossible' });
                }
            }
        });
    };

    // --- EVENEMENTS ---
    const handlePostClick = (p: PostData) => {
        if (p.postId) navigate(`/posts/${p.postId}`);
    };

    const handleUserClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (user?.userId) navigate(`/${user.userId}`);
    };

    const handleLike = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!localPost.postId) return;

        const oldLiked = isLikedByMe;
        const oldCount = countLikePost;

        setIsLikedByMe(!oldLiked);
        setCountLikePost(prev => !oldLiked ? prev + 1 : prev - 1);

        try {
            if (oldLiked) await unlikePost(localPost.postId);
            else await likePost(localPost.postId);
        } catch (error) {
            setIsLikedByMe(oldLiked);
            setCountLikePost(oldCount);
        }
    };

    const handleRate = async (e: any) => {
        e.originalEvent?.stopPropagation();
        const value = e.value;
        if (!value || !localPost.postId) return;

        try {
            await createNote(localPost.postId, "", value);
            setHasRated(true);
            setShowRateInput(false);
            const newAvg = await getAverageRating(localPost.postId);
            setAverageRating(newAvg);
        } catch (error) {
            console.error(error);
        }
    };



    // Gestion de la date sécurisée (Correction du bug createdAt)
    // On force le type 'any' si la propriété n'est pas dans l'interface, ou on utilise une date par défaut
    const postDate = (localPost as any).createdAt
        ? new Date((localPost as any).createdAt)
        : new Date();

    if (loading || !user) {
        return <div className="flex justify-center p-4"><ProgressSpinner style={{ width: '40px' }} /></div>;
    }

    return (
        <div className="p-4 border-b border-gray-100 hover:bg-gray-50 transition bg-white cursor-pointer" onClick={() => handlePostClick(localPost)}>
            <Toast ref={toast} />

            <Menu model={menuItems} popup ref={menuRef} id={`popup_menu_${localPost.postId}`} style={{ borderRadius: '30px', padding: 0, overflow: 'hidden' }}/>

            <style>{`
                .custom-yellow-rating .p-rating-item.p-rating-item-active .p-rating-icon { color: #eab308 !important; }
                .custom-yellow-rating .p-rating-item .p-rating-icon:hover { color: #eab308 !important; }
            `}</style>

            <div className="flex gap-4">
                <Avatar
                    image={user.avatarUrl}
                    icon="pi pi-user"
                    size="large"
                    shape="circle"
                    className="flex-shrink-0 bg-gray-200 text-gray-500 hover:brightness-90 transition"
                    label={!user.avatarUrl ? user.username?.charAt(0).toUpperCase() : undefined}
                    onClick={handleUserClick}
                />

                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                        <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-black hover:underline" onClick={handleUserClick}>
                                    {user.username}
                                </span>
                                <span className="text-gray-500 text-sm">
                                    · {postDate.toLocaleDateString()}
                                </span>
                                {localPost.theme && localPost.theme !== "Général" && (
                                    <span className="text-gray-500 bg-gray-100 rounded-full text-xs px-2 py-0.5">
                                        {localPost.theme}
                                    </span>
                                )}
                            </div>
                            <span className="text-gray-500 text-sm">@{user.username}</span>
                        </div>


                        {canEdit && (
                            <Button
                                icon="pi pi-ellipsis-h"
                                rounded
                                text
                                severity="secondary"
                                className="!w-8 !h-8"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    menuRef.current?.toggle(e);
                                }}
                            />
                        )}
                    </div>

                    <p className="text-gray-900 leading-normal my-2 whitespace-pre-wrap break-words">
                        {localPost.text}
                    </p>
                    <PostImages images={localPost.images || []} />

                    <div className="flex items-center gap-8 mt-3 text-gray-500">
                        {/* Commentaires */}
                        <div className="flex items-center gap-2 hover:text-[#1da1f2] transition group">
                            <div className="p-2 rounded-full group-hover:bg-[#1da1f2]/10 transition">
                                <i className="pi pi-comment"></i>
                            </div>
                            <span className="text-sm">{commentCount > 0 ? commentCount : ""}</span>
                        </div>

                        {/* Likes */}
                        <div
                            className={`flex items-center gap-2 transition group ${isLikedByMe ? 'text-[#fd5523]' : 'hover:text-[#fd5523]'}`}
                            onClick={handleLike}
                        >
                            <div className="p-2 rounded-full group-hover:bg-[#f91880]/10 transition">
                                <i className={`pi ${isLikedByMe ? 'pi-heart-fill' : 'pi-heart'}`}></i>
                            </div>
                            <span className="text-sm">{countLikePost}</span>
                        </div>

                        {/* Rating */}
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                            {hasRated ? (
                                <div className="flex items-center gap-1 text-[#eab308] font-semibold">
                                    <i className="pi pi-star-fill"></i>
                                    <span>{averageRating !== null ? averageRating.toFixed(1) : "-"}</span>
                                    <span className="text-gray-400 text-xs font-normal">/5</span>
                                </div>
                            ) : showRateInput ? (
                                <Rating value={0} onChange={handleRate} cancel={false} stars={5} className="scale-75 origin-left custom-yellow-rating" />
                            ) : (
                                <div
                                    onClick={() => setShowRateInput(true)}
                                    className="flex items-center gap-2 transition group hover:text-[#eab308]"
                                >
                                    <div className="p-2 rounded-full group-hover:bg-[#eab308]/10 transition">
                                        <i className="pi pi-star"></i>
                                    </div>
                                    <span className="text-sm font-medium">Noter</span>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <Dialog
                header="Modifier la publication"
                visible={showEditDialog}
                style={{ width: '90%', maxWidth: '600px' }}
                onHide={() => setShowEditDialog(false)}
                onClick={(e) => e.stopPropagation()}
                footer={
                    <div>
                        <Button label="Annuler" icon="pi pi-times" onClick={() => setShowEditDialog(false)} className="p-button-text" />
                        <Button label="Enregistrer" icon="pi pi-check" onClick={handleUpdate} loading={saving} autoFocus />
                    </div>
                }
            >
                <div className="flex flex-col gap-4 pt-2">
                    {/* Thème */}
                    <div className="flex items-center gap-2">
                        <i className="pi pi-tag text-gray-400"></i>
                        <InputText
                            value={editedTheme}
                            onChange={(e) => setEditedTheme(e.target.value)}
                            placeholder="Thème"
                            className="flex-1"
                        />
                    </div>

                    {/* Texte */}
                    <InputTextarea
                        value={editedText}
                        onChange={(e) => setEditedText(e.target.value)}
                        rows={5}
                        autoResize
                        placeholder="Contenu du post..."
                        className="w-full"
                    />

                    {/* Images existantes */}
                    {editedImages.length > 0 && (
                        <div className="flex gap-2 flex-wrap">
                            {editedImages.map((img, i) => (
                                <div key={i} className="relative w-20 h-20">
                                    <img src={img} className="w-full h-full object-cover rounded-lg border border-gray-200" alt="" />
                                    <button
                                        type="button"
                                        onClick={() => removeEditImage(i)}
                                        className="absolute -top-1 -right-1 bg-black/70 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600 transition"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Ajouter des images */}
                    <FileUpload
                        mode="basic"
                        ref={fileUploadRef}
                        name="images[]"
                        accept="image/*"
                        maxFileSize={2000000}
                        multiple
                        auto={false}
                        onSelect={onEditImageSelect}
                        chooseLabel="Ajouter des images"
                        chooseOptions={{ icon: 'pi pi-image', className: 'p-button-outlined p-button-secondary' }}
                    />
                </div>
            </Dialog>
        </div>
    );
};

export default Post;
