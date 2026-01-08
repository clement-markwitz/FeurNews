import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from "react-router";
import { Avatar } from "primereact/avatar";
import { InputTextarea } from 'primereact/inputtextarea';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { FileUpload, type FileUploadSelectEvent } from 'primereact/fileupload';
import { Toast } from 'primereact/toast';

import type { PostsData, PostData } from "../types/api.ts";
import { getPosts, createPost, likePost, getCurrentUserId } from "../services/api.ts";

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });
};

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
                    <div key={i} className="w-1/2 relative h-full"><img src={src} className={imgClass} /></div>
                ))}
            </div>
        );
    }

    // 3 images
    if (count === 3) {
        return (
            <div className="mt-3 flex gap-0.5 h-64 rounded-xl overflow-hidden border border-gray-100">
                <div className="w-1/2 relative h-full"><img src={images[0]} className={imgClass} /></div>
                <div className="w-1/2 flex flex-col gap-0.5 h-full">
                    <div className="relative h-1/2 w-full"><img src={images[1]} className={imgClass} /></div>
                    <div className="relative h-1/2 w-full"><img src={images[2]} className={imgClass} /></div>
                </div>
            </div>
        );
    }

    // 4+ images
    return (
        <div className="mt-3 grid grid-cols-2 gap-0.5 rounded-xl overflow-hidden border border-gray-100">
            {images.slice(0, 4).map((src, i) => (
                <div key={i} className="relative w-full h-36">
                    <img src={src} className={imgClass} />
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
    const [posts, setPosts] = useState<PostsData>([]);

    const [text, setText] = useState('');
    const [theme, setTheme] = useState('');
    const [selectedImages, setSelectedImages] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    const toast = useRef<Toast>(null);
    const fileUploadRef = useRef<FileUpload>(null);
    const token = localStorage.getItem('authToken');

    const currentUserId = getCurrentUserId();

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

        const newPost: PostData = { text, theme: theme || "Général", images: selectedImages, likedBy: [], userId: ""/** pour l'instant pour eviter les bugs  */ };

        try {
            await createPost(newPost, token);
            setPosts([newPost, ...posts]);
            toast.current?.show({ severity: 'success', summary: 'Publié !' });

            setText(''); setTheme(''); setSelectedImages([]);
            fileUploadRef.current?.clear();
        } catch (error) {
            console.error(error);
            toast.current?.show({ severity: 'error', summary: 'Erreur', detail: 'Échec de publication' });
        } finally {
            setLoading(false);
        }
    };

    const handlePostClick = (post: PostData) => {
        if (post.postId) navigate(`/posts/${post.postId}`);
    };

    const handleLike = async (e: React.MouseEvent, postIndex: number, post: PostData) => {
        e.stopPropagation();
        if (!post.postId) return;
        const isLiked = post.likedBy?.includes(currentUserId || '');
        const updatedPosts = [...posts];
        const currentPost = { ...updatedPosts[postIndex] };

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
                                        <img src={img} className="w-full h-full object-cover rounded-lg border border-gray-200" />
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

            <div className="pb-20">
                {posts.map((post, index) => {
                    const isLiked = post.likedBy?.includes(currentUserId || '');

                    return (
                        <div key={index} onClick={() => handlePostClick(post)} className="p-4 border-b border-gray-100 hover:bg-gray-50 transition cursor-pointer">
                            <div className="flex gap-4">
                                <Avatar icon="pi pi-user" size="large" shape="circle" className="flex-shrink-0 bg-gray-200 text-gray-500 hover:brightness-90 transition" />
                                <div className="flex-1 min-w-0">
                                    <div className="gap-2 mb-1 flex items-baseline">
                                        <span className="font-bold text-black hover:underline">Utilisateur</span>
                                        <span className="text-gray-500 text-sm py-0.5 bg-gray-100 rounded-full text-xs px-2 ml-2">{post.theme || "Général"}</span>
                                    </div>
                                    <p className="text-gray-900 leading-normal mb-3 whitespace-pre-wrap break-words">{post.text}</p>
                                    <PostImages images={post.images || []} />

                                    <div className="flex items-center gap-8 mt-3 text-gray-500">
                                        <div className="flex items-center gap-2 hover:text-[#1da1f2] transition group">
                                            <div className="p-2 rounded-full group-hover:bg-[#1da1f2]/10 transition">
                                                <i className="pi pi-comment"></i>
                                            </div>
                                        </div>

                                        <div
                                            className={`flex items-center gap-2 transition group cursor-pointer ${isLiked ? 'text-[#f91880]' : 'hover:text-[#f91880]'}`}
                                            onClick={(e) => handleLike(e, index, post)}
                                        >
                                            <div className={`p-2 rounded-full group-hover:bg-[#f91880]/10 transition`}>
                                                <i className={`pi ${isLiked ? 'pi-heart-fill' : 'pi-heart'}`}></i>
                                            </div>
                                            <span className="text-sm">{post.likedBy?.length || 0}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Feed;