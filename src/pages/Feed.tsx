import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router'; // Nécessaire pour la navigation
import { Avatar } from "primereact/avatar";
import { InputTextarea } from 'primereact/inputtextarea';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { FileUpload, type FileUploadSelectEvent } from 'primereact/fileupload';
import { Toast } from 'primereact/toast';
import { Dialog } from 'primereact/dialog';
import { Rating } from 'primereact/rating';

import type { PostsData, PostData } from "../types/api.ts";
import { getPosts, createPost, createNote, likePost, getCurrentUserId } from "../services/api.ts";

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });
};

// Rendering images
const PostImages = ({ images }: { images: string[] }) => {
    const count = images.length;
    if (count === 0) return null;

    const imgClass = "absolute inset-0 w-full h-full object-cover hover:opacity-95 cursor-pointer transition-opacity";

    // 1 image
    if (count === 1) {
        return (
            <div className="mt-3 rounded-xl overflow-hidden border border-gray-100 bg-gray-50">
                <img src={images[0]} alt="Post" className="w-full h-auto max-h-[400px] object-cover hover:opacity-95 cursor-pointer" />
            </div>
        );
    }

    // 2 images
    if (count === 2) {
        return (
            <div className="mt-3 flex gap-0.5 h-64 rounded-xl overflow-hidden border border-gray-100">
                {images.map((src, i) => (
                    <div key={i} className="w-1/2 relative h-full"><img src={src} className={imgClass} alt={`Post img ${i}`} /></div>
                ))}
            </div>
        );
    }

    // 3 images
    if (count === 3) {
        return (
            <div className="mt-3 flex gap-0.5 h-64 rounded-xl overflow-hidden border border-gray-100">
                <div className="w-1/2 relative h-full"><img src={images[0]} className={imgClass} alt="Post img 0" /></div>
                <div className="w-1/2 flex flex-col gap-0.5 h-full">
                    <div className="relative h-1/2 w-full"><img src={images[1]} className={imgClass} alt="Post img 1" /></div>
                    <div className="relative h-1/2 w-full"><img src={images[2]} className={imgClass} alt="Post img 2" /></div>
                </div>
            </div>
        );
    }

    // 4+ images
    return (
        <div className="mt-3 grid grid-cols-2 gap-0.5 rounded-xl overflow-hidden border border-gray-100">
            {images.slice(0, 4).map((src, i) => (
                <div key={i} className="relative w-full h-36">
                    <img src={src} className={imgClass} alt={`Post img ${i}`} />
                    {i === 3 && count > 4 && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-xl pointer-events-none">+{count - 4}</div>
                    )}
                </div>
            ))}
        </div>
    );
};

const Feed: React.FC = () => {
    const navigate = useNavigate();
    const currentUserId = getCurrentUserId();

    const [posts, setPosts] = useState<PostsData>([]);
    const [text, setText] = useState('');
    const [theme, setTheme] = useState('');
    const [selectedImages, setSelectedImages] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    // États pour la notation
    const [rateDialogVisible, setRateDialogVisible] = useState(false);
    const [ratingScore, setRatingScore] = useState<number | null>(5);
    const [ratingComment, setRatingComment] = useState('');
    const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

    const toast = useRef<Toast>(null);
    const fileUploadRef = useRef<FileUpload>(null);
    const token = localStorage.getItem('authToken');

    useEffect(() => {
        (async () => {
            try {
                const data = await getPosts();
                setPosts(Array.isArray(data) ? [...data].reverse() : data);
            } catch (error) {
                console.error("Erreur feed :", error);
            }
        })();
    }, []);

    // Add images
    const onImageSelect = async (e: FileUploadSelectEvent) => {
        if (!e.files?.length) return;
        try {
            const newImages = await Promise.all(e.files.map(fileToBase64));
            setSelectedImages(prev => [...prev, ...newImages]);
            toast.current?.show({ severity: 'info', summary: 'Images ajoutées' });
        } catch {
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Impossible de lire les images' });
        } finally {
            fileUploadRef.current?.clear();
        }
    };

    // Remove visualization image
    const removeImage = (index: number) => {
        setSelectedImages(prev => prev.filter((_, i) => i !== index));
    };

    const handlePostSubmit = async () => {
        if (!text.trim() && selectedImages.length === 0) return;
        setLoading(true);

        const newPost: PostData = {
            postId: "",
            text,
            theme: theme || "Général",
            images: selectedImages,
            likedBy: [],
            userId: ""
        };

        try {
            await createPost(newPost, token);
            // Recharger pour avoir les ID corrects
            const updatedPosts = await getPosts();
            setPosts(Array.isArray(updatedPosts) ? [...updatedPosts].reverse() : updatedPosts);

            toast.current?.show({ severity: 'success', summary: 'Publié !' });

            setText(''); setTheme(''); setSelectedImages([]);
        } catch (error) {
            console.error(error);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Échec de publication' });
        } finally {
            setLoading(false);
        }
    };

    // --- Gestion de la Navigation (Commentaires) ---
    const handlePostClick = (post: PostData) => {
        if (post.postId) navigate(`/posts/${post.postId}`);
    };

    // --- Gestion du Like ---
    const handleLike = async (e: React.MouseEvent, postIndex: number, post: PostData) => {
        e.stopPropagation(); // Empêche d'ouvrir le détail du post
        if (!post.postId) return;

        const isLiked = post.likedBy?.includes(currentUserId || '');
        const updatedPosts = [...posts];
        const currentPost = { ...updatedPosts[postIndex] };

        // Mise à jour optimiste de l'interface
        let newLikedBy = currentPost.likedBy ? [...currentPost.likedBy] : [];
        if (isLiked) {
            newLikedBy = newLikedBy.filter(id => id !== currentUserId);
        } else if (currentUserId) {
            newLikedBy.push(currentUserId);
        }

        currentPost.likedBy = newLikedBy;
        updatedPosts[postIndex] = currentPost;
        setPosts(updatedPosts);

        try {
            await likePost(post.postId);
        } catch (error) {
            console.error("Erreur like", error);
            // Optionnel : Annuler le changement en cas d'erreur
        }
    };

    // --- Gestion de la Notation ---
    const openRateDialog = (postId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setSelectedPostId(postId);
        setRatingScore(5);
        setRatingComment('');
        setRateDialogVisible(true);
    };

    const handleRateSubmit = async () => {
        if (!selectedPostId || !ratingScore) return;

        try {
            await createNote(selectedPostId, ratingComment, ratingScore);
            toast.current?.show({ severity: 'success', summary: 'Note envoyée !' });
            setRateDialogVisible(false);
        } catch (error) {
            console.error(error);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: "Impossible d'envoyer la note" });
        }
    };

    return (
        <div>
            <Toast ref={toast} />

            <div className="flex justify-between sticky top-0 z-10 bg-white/80 backdrop-blur-md p-4 border-b border-gray-100 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                <h2 className="text-xl font-bold text-black">Accueil</h2>
            </div>

            <div className="p-4 border-b border-gray-100 bg-white">
                <div className="flex gap-4">
                    <Avatar icon="pi pi-user" size="large" shape="circle" className="flex-shrink-0 bg-gray-200 text-gray-500" />

                    <div className="flex-1 flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                            <i className="pi pi-tag text-primary text-gray-400"></i>
                            <InputText value={theme} onChange={(e) => setTheme(e.target.value)} placeholder="Thème" className="p-inputtext-sm border-none shadow-none text-primary font-bold p-0 w-full focus:ring-0" />
                        </div>
                        <InputTextarea value={text} onChange={(e) => setText(e.target.value)} rows={2} autoResize placeholder="Quoi de neuf ?!" className="w-full border-none shadow-none text-xl p-0 focus:ring-0" />

                        {selectedImages.length > 0 && (
                            <div className="flex gap-2 overflow-x-auto py-2">
                                {selectedImages.map((img, i) => (
                                    <div key={i} className="relative w-24 h-24 flex-shrink-0">
                                        <img src={img} className="w-full h-full object-cover rounded-lg border border-gray-200" alt="selected" />
                                        <button onClick={() => removeImage(i)} className="absolute -top-1 -right-1 bg-black/70 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">✕</button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="flex justify-between items-center mt-2 border-t border-gray-50 pt-3">
                            <FileUpload
                                mode="basic" ref={fileUploadRef} name="images[]" accept="image/*" maxFileSize={2000000} multiple auto={false}
                                onSelect={onImageSelect} chooseLabel=" " className="p-0 custom-upload-btn"
                                chooseOptions={{ icon: 'pi pi-image', className: 'p-button-rounded p-button-text p-button-secondary text-primary', iconOnly: true }}
                            />
                            <Button label="Poster" className="bg-[#e63946] border-none px-5 py-2 font-bold rounded-full text-sm" onClick={handlePostSubmit} loading={loading} disabled={!text.trim() && selectedImages.length === 0} />
                        </div>
                    </div>
                </div>
            </div>

            <div>
                {posts.map((post, index) => {
                    const isLiked = post.likedBy?.includes(currentUserId || '');

                    return (
                        <div key={index} className="p-4 border-b border-gray-100 hover:bg-gray-50 transition cursor-pointer" onClick={() => handlePostClick(post)}>
                            <div className="flex gap-4">
                                <Avatar icon="pi pi-user" size="large" shape="circle" className="flex-shrink-0 bg-gray-200 text-gray-500 hover:brightness-90 transition" />
                                <div className="flex-1 min-w-0">
                                    <div className="gap-2 mb-1">
                                        <span className="font-bold text-black hover:underline">Utilisateur</span>
                                        <span className="text-gray-500 text-sm ml-auto py-0.5 bg-gray-100 rounded-full text-xs"> - {post.theme || "Général"}</span>
                                    </div>
                                    <p className="text-gray-900 leading-normal mb-3 whitespace-pre-wrap break-words">{post.text}</p>

                                    <PostImages images={post.images || []} />

                                    {/* --- Barre d'Actions --- */}
                                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100">
                                        {/* Groupe Gauche : Likes & Commentaires */}
                                        <div className="flex gap-4">
                                            <Button
                                                icon={isLiked ? "pi pi-heart-fill" : "pi pi-heart"}
                                                label={post.likedBy?.length && post.likedBy.length > 0 ? post.likedBy.length.toString() : ""}
                                                className={`p-button-text p-button-sm p-0 ${isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}
                                                onClick={(e) => handleLike(e, index, post)}
                                            />
                                            <Button
                                                icon="pi pi-comment"
                                                className="p-button-text p-button-sm text-gray-500 hover:text-blue-500 p-0"
                                                onClick={(e) => {
                                                    e.stopPropagation(); // Évite le double déclenchement si nécessaire, sinon on peut laisser propager
                                                    handlePostClick(post);
                                                }}
                                            />
                                        </div>

                                        {/* Groupe Droite : Notation */}
                                        <div>
                                            <Button
                                                icon="pi pi-star"
                                                label="Noter"
                                                className="p-button-text p-button-sm text-gray-500 hover:text-yellow-500 p-0"
                                                onClick={(e) => openRateDialog(post.postId, e)}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Modal de notation */}
            <Dialog
                header="Noter ce post"
                visible={rateDialogVisible}
                onHide={() => setRateDialogVisible(false)}
                className="w-[90%] max-w-md"
                draggable={false}
                resizable={false}
            >
                <div className="flex flex-col gap-4 pt-2">
                    <div className="flex justify-center">
                        <Rating
                            value={ratingScore || 0}
                            onChange={(e) => setRatingScore(e.value ?? 0)}
                            cancel={false}
                            stars={5}
                        />
                    </div>
                    <InputTextarea
                        value={ratingComment}
                        onChange={(e) => setRatingComment(e.target.value)}
                        rows={3}
                        placeholder="Pourquoi cette note ? (Optionnel)"
                        autoResize
                        className="w-full"
                    />
                    <div className="flex justify-end gap-2 mt-2">
                        <Button label="Annuler" className="p-button-text" onClick={() => setRateDialogVisible(false)} />
                        <Button label="Envoyer" icon="pi pi-check" onClick={handleRateSubmit} autoFocus />
                    </div>
                </div>
            </Dialog>
        </div>
    );
};

export default Feed;