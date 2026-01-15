import React, {type JSX, useEffect, useRef, useState} from "react";
import { Avatar } from "primereact/avatar";
import { useNavigate } from "react-router";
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
    getAverageRating,
    getCommentCount,
    updatePost,
    deletePost
} from "../services";
import PostImages from "./PostImages.tsx";
import type {MenuItem, MenuItemOptions} from "primereact/menuitem";

/**
 * Props for the Post component.
 */
interface PostParams {
    /**
     * The post data to display.
     */
    post: PostData;
    /**
     * Callback function invoked when the post is updated.
     *
     * @param updatedPost - The updated post data.
     */
    onPostUpdated?: (updatedPost: PostData) => void;
    /**
     * Callback function invoked when the post is deleted.
     *
     * @param postId - The ID of the deleted post.
     */
    onPostDeleted?: (postId: string) => void;
}

/**
 * A component that displays a social media post with user information, likes, comments, and editing capabilities.
 *
 * @param post - The post data to display.
 * @param onPostUpdated - Callback function invoked when the post is updated.
 * @param onPostDeleted - Callback function invoked when the post is deleted.
 * @returns {JSX.Element} The Post component.
 */
const Post: React.FC<PostParams> = ({ post, onPostUpdated, onPostDeleted }): JSX.Element | null => {
    // Prime / Router Hooks
    const navigate = useNavigate();
    const menuRef = useRef<Menu>(null);
    const toast = useRef<Toast>(null);

    // Data States
    const [user, setUser] = useState<UserData | null>(null);
    const [currentUser, setCurrentUser] = useState<UserData | null>(null);
    const [localPost, setLocalPost] = useState<PostData>(post);

    // Like & Comment States
    const [countLikePost, setCountLikePost] = useState(0);
    const [isLikedByMe, setIsLikedByMe] = useState(false);
    const [commentCount, setCommentCount] = useState(0);

    // Rating State
    const [averageRating, setAverageRating] = useState<number | null>(null);

    // Edit Logic
    const [showEditDialog, setShowEditDialog] = useState(false);
    const [editedText, setEditedText] = useState("");
    const [editedTheme, setEditedTheme] = useState("");
    const [editedImages, setEditedImages] = useState<string[]>([]);
    const [saving, setSaving] = useState(false);
    const fileUploadRef = useRef<FileUpload>(null);

    // Loading state
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        setLocalPost(post);
        setEditedText(post.text);
        setEditedTheme(post.theme || "");
        setEditedImages(post.images || []);
    }, [post]);

    // Intial data fetch
    useEffect(() => {
        const init = async () => {
            setLoading(true);
            try {
                const author = await getUser(post.userId);
                setUser(author);

                try {
                    const me = await getMe();
                    setCurrentUser(me);
                } catch (e) {
                    const error = e as Error;
                    console.error(error);
                }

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
                }
            } catch (e) {
                console.error("Erreur chargement post", e);
            } finally {
                setLoading(false);
            }
        };
        init();
    }, [post.postId, post.userId]);

    const canEdit: boolean | null = currentUser && (currentUser.userId === post.userId || currentUser.role === 'ROLE_ADMIN');

    const normalItemTemplate = (item: MenuItem, options: MenuItemOptions) => {
        const handleClick = (e: React.MouseEvent) => {
            if (options.onClick) {
                options.onClick(e);
            }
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
            if (options.onClick) {
                options.onClick(e);
            }
        };
        return (
            <a
                className="p-menuitem-link flex align-items-center gap-2 !text-red-600 hover:!bg-red-50 dark:hover:!bg-red-900/20 cursor-pointer p-3 w-full no-underline rounded-b-xl transition-all"
                onClick={handleClick}
                style={{ color: '#dc2626' }}
            >
                <span className={`${item.icon} !text-red-600`} style={{ color: '#dc2626' }}></span>
                <span className="!text-red-600" style={{ color: '#dc2626' }}>{item.label}</span>
            </a>
        );
    }

    const menuItems: MenuItem[] = [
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
            command: () => confirmDelete(),
            template: redItemTemplate
        }
    ];

    /**
     * Converts an uploaded File object to a Base64 string for API transmission.
     *
     * @param {File} file - The file object from the input.
     * @returns {Promise<string>} A promise resolving to the Base64 string representation of the file.
     */
    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = (error) => reject(error);
        });
    };

    /**
     * Handle the selection of images in the edit dialog
     *
     * @param {FileUploadSelectEvent} e The file upload select event
     * @return {Promise<void>}
     */
    const onEditImageSelect = async (e: FileUploadSelectEvent): Promise<void> => {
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

    /**
     * Remove an image from the edited images list
     *
     * @param index The index of the image to remove
     * @return {void}
     */
    const removeEditImage = (index: number): void => {
        setEditedImages(prev => prev.filter((_, i) => i !== index));
    };

    /**
     * Handle the update of the post
     *
     * @return {Promise<void>}
     */
    const handleUpdate = async (): Promise<void> => {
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
        } catch (e) {
            console.error(e);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Impossible de modifier' });
        } finally {
            setSaving(false);
        }
    };

    /**
     * Show confirmation dialog before deleting a post
     *
     * @return {void}
     */
    const confirmDelete = (): void => {
        confirmDialog({
            message: 'Voulez-vous vraiment supprimer ce post ?',
            header: 'Confirmation',
            icon: 'pi pi-exclamation-triangle',
            acceptClassName: 'p-button-danger',
            accept: async () => {
                try {
                    if (localPost.postId) {
                        await deletePost(localPost.postId);
                        if (onPostDeleted) onPostDeleted(localPost.postId);
                    }
                } catch (e) {
                    console.error(e);
                    toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Suppression impossible' });
                }
            }
        });
    };

    /**
     * Handle click on the post to navigate to its detail page
     *
     * @return {void}
     * @param p The post data
     */
    const handlePostClick = (p: PostData): void => {
        if (p.postId) navigate(`/posts/${p.postId}`);
    };

    /**
     * Handle click on the user avatar or name to navigate to their profile
     *
     * @param e The mouse event
     */
    const handleUserClick = (e: React.MouseEvent): void => {
        e.stopPropagation();
        if (user?.userId) navigate(`/${user.userId}`);
    };

    /**
     * Handle like/unlike action
     *
     * @param e The mouse event
     */
    const handleLike = async (e: React.MouseEvent): Promise<void> => {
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
            console.error(error);
            setIsLikedByMe(oldLiked);
            setCountLikePost(oldCount);
        }
    };

    const postDate: Date = localPost.createdAt ? new Date(localPost.createdAt) : new Date();

    // Show spinner while loading
    if (loading) {
        return <div className="flex justify-center p-4"><ProgressSpinner style={{ width: '40px' }} /></div>;
    }

    // Don't render if author couldn't be loaded (blocked user, etc.)
    if (!user) {
        return null;
    }

    return (
        <div
            className="p-4 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition bg-white dark:bg-gray-900 cursor-pointer"
            onClick={() => handlePostClick(localPost)}
        >
            <Toast ref={toast} />
            <Menu
                model={menuItems}
                popup
                ref={menuRef}
                id={`popup_menu_${localPost.postId}`}
                style={{ borderRadius: '15px', padding: 0, overflow: 'hidden', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                pt={{
                    menu: { className: 'dark:bg-gray-900 border dark:border-gray-800' }
                }}
            />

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
                    className="flex-shrink-0 bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-300 hover:brightness-90 transition"
                    label={!user.avatarUrl ? user.username?.charAt(0).toUpperCase() : undefined}
                    onClick={handleUserClick}
                />

                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                        <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-black dark:text-white hover:underline" onClick={handleUserClick}>
                                    {user.username}
                                </span>
                                <span className="text-gray-500 dark:text-gray-400 text-sm">
                                    · {postDate.toLocaleDateString()}
                                </span>
                                {localPost.theme && localPost.theme !== "Général" && (
                                    <span className="text-gray-500 bg-gray-100 dark:bg-gray-800 dark:text-gray-300 rounded-full text-xs px-2 py-0.5">
                                        {localPost.theme}
                                    </span>
                                )}
                            </div>
                            <span className="text-gray-500 dark:text-gray-400 text-sm">@{user.username}</span>
                        </div>

                        {canEdit && (
                            <Button
                                icon="pi pi-ellipsis-h"
                                rounded
                                text
                                severity="secondary"
                                className="!w-8 !h-8 dark:text-white"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    menuRef.current?.toggle(e);
                                }}
                            />
                        )}
                    </div>

                    <p className="text-gray-900 dark:text-gray-200 leading-normal my-2 whitespace-pre-wrap break-words">
                        {localPost.text}
                    </p>
                    <PostImages images={localPost.images || []} />

                    <div className="flex items-center justify-between sm:justify-start gap-2 sm:gap-8 mt-3 text-gray-500 dark:text-gray-400">
                        {/* Comments */}
                        <div className="flex items-center gap-2 hover:text-[#1da1f2] transition group">
                            <div className="p-2 rounded-full group-hover:bg-[#1da1f2]/10 dark:group-hover:bg-[#1da1f2]/20 transition">
                                <i className="pi pi-comment"></i>
                            </div>
                            <span className="text-sm">{commentCount > 0 ? commentCount : ""}</span>
                        </div>

                        {/* Likes */}
                        <div
                            className={`flex items-center gap-2 transition group ${isLikedByMe ? 'text-[#fd5523]' : 'hover:text-[#fd5523]'}`}
                            onClick={handleLike}
                        >
                            <div className="p-2 rounded-full group-hover:bg-[#f91880]/10 dark:group-hover:bg-[#f91880]/20 transition">
                                <i className={`pi ${isLikedByMe ? 'pi-heart-fill' : 'pi-heart'}`}></i>
                            </div>
                            <span className="text-sm">{countLikePost}</span>
                        </div>

                        {/* Rating */}
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>

                            <div className="flex items-center gap-1 text-[#eab308] font-semibold">
                                <i className="pi pi-star-fill"></i>
                                <span>{averageRating !== null && averageRating > 0 ? averageRating.toFixed(1) : "-"}</span>
                                <span className="text-gray-400 dark:text-gray-500 text-xs font-normal">/5</span>
                            </div>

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
                contentClassName="dark:bg-gray-900"
                headerClassName="dark:bg-gray-900 dark:text-white"
                footer={
                    <div className="dark:bg-gray-900">
                        <Button label="Annuler" icon="pi pi-times" onClick={() => setShowEditDialog(false)} className="p-button-text dark:text-white" />
                        <Button label="Enregistrer" icon="pi pi-check" onClick={handleUpdate} loading={saving} autoFocus />
                    </div>
                }
            >
                <div className="flex flex-col gap-4 pt-2">
                    <div className="flex items-center gap-2">
                        <i className="pi pi-tag text-gray-400"></i>
                        <InputText
                            value={editedTheme}
                            onChange={(e) => setEditedTheme(e.target.value)}
                            placeholder="Thème"
                            className="flex-1 dark:bg-gray-800 dark:text-white dark:border-gray-700"
                        />
                    </div>

                    <InputTextarea
                        value={editedText}
                        onChange={(e) => setEditedText(e.target.value)}
                        rows={5}
                        autoResize
                        placeholder="Contenu du post..."
                        className="w-full dark:bg-gray-800 dark:text-white dark:border-gray-700"
                    />

                    {editedImages.length > 0 && (
                        <div className="flex gap-2 flex-wrap">
                            {editedImages.map((img, i) => (
                                <div key={i} className="relative w-20 h-20">
                                    <img src={img} className="w-full h-full object-cover rounded-lg border border-gray-200 dark:border-gray-700" alt="" />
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
                        chooseOptions={{ icon: 'pi pi-image', className: 'p-button-outlined p-button-secondary dark:text-white' }}
                    />
                </div>
            </Dialog>
        </div>
    );
};

export default Post;