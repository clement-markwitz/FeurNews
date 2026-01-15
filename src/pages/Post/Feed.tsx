import React, {type JSX, useEffect, useRef, useState} from 'react';
import { Avatar } from "primereact/avatar";
import { InputTextarea } from 'primereact/inputtextarea';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { FileUpload, type FileUploadSelectEvent } from 'primereact/fileupload';
import { Toast } from 'primereact/toast';
import Post from "../../components/Post.tsx";
import { getMyFollowedPages } from "../../services/pages.ts";
import type { PostsData, PostData, PageData } from "../../types";
import { getPosts, createPost, getBlockedUsers, getMe } from "../../services";

/**
 * Convert a file to a base64 string
 * @param {File} file The file to convert
 * @returns {Promise<string>} The base64 string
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
 * Feed component displays a feed of posts and allows users to create new posts.
 */
interface Community {
    /**
     * The unique identifier of the community.
     */
    id: string;
    /**
     * The name of the community.
     */
    name: string;
}

/**
 * Feed component that displays posts and allows creating new posts.
 *
 * @returns {JSX.Element} The Feed component.
 */
const Feed: React.FC = (): JSX.Element => {
    const [posts, setPosts] = useState<PostsData>([]);
    const [activeTab, setActiveTab] = useState<string | null>(null);
    const [myCommunities, setMyCommunities] = useState<Community[]>([]);
    const [blockedUserIds, setBlockedUserIds] = useState<string[]>([]);
    const [text, setText] = useState('');
    const [theme, setTheme] = useState('');
    const [selectedImages, setSelectedImages] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    const toast = useRef<Toast>(null);
    const fileUploadRef = useRef<FileUpload>(null);
    const token = localStorage.getItem('authToken');

    const [userAvatar, setUserAvatar] = useState<string | undefined>(undefined);
    const [username, setUsername] = useState<string>("");

    useEffect(() => {
        const fetchMe = async () => {
            try {
                const me = await getMe();
                if (me) {
                    setUserAvatar(me.avatarUrl);
                    setUsername(me.username || "");
                }
            } catch (error) {
                console.error("Impossible de charger le profil utilisateur", error);
            }
        };
        fetchMe();
    }, []);

    useEffect(() => {
        const fetchCommunities = async () => {
            try {
                const pages = await getMyFollowedPages();
                setMyCommunities(pages.map((p: PageData) => ({
                    id: p.pageId,
                    name: p.theme
                })));
            } catch (error) {
                console.error("Impossible de charger les communautés", error);
            }
        };
        fetchCommunities();
    }, []);

    const loadPosts = async () => {
        try {
            const data = await getPosts(activeTab || undefined);
            const postsArray = Array.isArray(data) ? [...data].reverse() : data;
            // Filter out posts from blocked users
            const filteredPosts = postsArray.filter(post => !blockedUserIds.includes(post.userId || ''));
            setPosts(filteredPosts);
        } catch (error) {
            console.error("Erreur feed :", error);
        }
    };

    useEffect(() => {
        const loadBlockedUsers = async () => {
            try {
                const blockedUsers = await getBlockedUsers();
                setBlockedUserIds(blockedUsers.map(u => u.userId));
            } catch (error) {
                console.log("Could not load blocked users", error);
            }
        };
        loadBlockedUsers();
    }, []);

    useEffect(() => {
        loadPosts();
    }, [activeTab, blockedUserIds]);

    useEffect(() => {
        const handleRefresh = () => loadPosts();
        window.addEventListener('refreshFeed', handleRefresh);
        return () => window.removeEventListener('refreshFeed', handleRefresh);
    }, []);

    /** * Add images to the post
     * @param {FileUploadSelectEvent} e The event
     */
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

    /**
     * Remove an image from the post
     * @param {number} index The index of the image to remove
     */
    const removeImage = (index: number) => {
        setSelectedImages(prev => prev.filter((_, i) => i !== index));
    };

    /**
     * Handle the post submission
     */
    const handlePostSubmit = async () => {
        if (!text.trim() && selectedImages.length === 0) return;
        setLoading(true);
        const newPost: PostData = {
            text,
            theme: theme || "Général",
            images: selectedImages,
            likedBy: [],
            userId: "",
            postId: "",
            pageId: activeTab || undefined
        };

        try {
            const createdPost = await createPost(newPost, token);
            setPosts([createdPost, ...posts]);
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

    return (
        <div className="bg-white dark:bg-gray-900 min-h-screen transition-colors duration-300">
            <Toast ref={toast} />

            <div className="sticky top-14 sm:top-0 z-10 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 pt-2 transition-colors">
                <div className="flex overflow-x-auto no-scrollbar px-4 pt-2 gap-6 font-bold text-gray-500 dark:text-gray-400">
                    <button
                        onClick={() => setActiveTab(null)}
                        className={`pb-3 whitespace-nowrap text-xl cursor-pointer transition-colors border-b-4 ${activeTab === null
                            ? 'text-black dark:text-white border-[#e63946]'
                            : 'border-transparent hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                    >
                        Pour vous
                    </button>

                    {myCommunities.map(commu => (
                        <button
                            key={commu.id}
                            onClick={() => setActiveTab(commu.id)}
                            className={`pb-3 whitespace-nowrap text-xl cursor-pointer transition-colors border-b-4 ${activeTab === commu.id
                                ? 'text-black dark:text-white border-[#e63946]'
                                : 'border-transparent hover:bg-gray-50 dark:hover:bg-gray-800'}`}
                        >
                            {commu.name}
                        </button>
                    ))}
                </div>
            </div>

            <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 transition-colors">
                <div className="flex gap-4">
                    <Avatar
                        image={userAvatar}
                        label={!userAvatar && username ? username.charAt(0).toUpperCase() : undefined}
                        icon={!userAvatar && !username ? "pi pi-user" : undefined}
                        size="large"
                        shape="circle"
                        className="flex-shrink-0 object-cover text-white font-bold"
                        style={{
                            backgroundColor: !userAvatar ? '#e63946' : undefined,
                            color: '#ffffff'
                        }}
                    />
                    <div className="flex-1 flex flex-col gap-2">
                        {activeTab && (
                            <div className="text-xs text-[#e63946] font-bold uppercase">
                                Publication dans la communauté : {myCommunities.find(c => c.id === activeTab)?.name}
                            </div>
                        )}

                        <div className="flex items-center gap-2">
                            <i className="pi pi-tag text-primary text-gray-400"></i>
                            <InputText
                                value={theme}
                                onChange={(e) => setTheme(e.target.value)}
                                placeholder="Thème"
                                className="p-inputtext-sm border-none shadow-none text-primary font-bold p-0 w-full focus:ring-0 bg-transparent text-black dark:text-white dark:placeholder-gray-500"
                            />
                        </div>

                        {/* Textarea */}
                        <InputTextarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            rows={2}
                            autoResize
                            placeholder={activeTab ? "Partagez quelque chose avec la communauté..." : "Quoi de neuf ?!"}
                            className="w-full border-none shadow-none text-xl p-0 focus:ring-0 bg-transparent text-black dark:text-white dark:placeholder-gray-500"
                        />

                        {/* Visualization of the images */}
                        {selectedImages.length > 0 && (
                            <div className="flex gap-2 overflow-x-auto py-2">
                                {selectedImages.map((img, i) => (
                                    <div key={i} className="relative w-24 h-24 flex-shrink-0">
                                        <img src={img} className="w-full h-full object-cover rounded-lg border border-gray-200 dark:border-gray-700" alt="upload" />
                                        <button onClick={() => removeImage(i)} className="absolute -top-1 -right-1 bg-black/70 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600 transition">✕</button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Actions button */}
                        <div className="flex justify-between items-center mt-2 border-t border-gray-50 dark:border-gray-800 pt-3">
                            <FileUpload
                                mode="basic" ref={fileUploadRef} name="images[]" accept="image/*" maxFileSize={2000000} multiple auto={false}
                                onSelect={onImageSelect} chooseLabel=" " className="p-0 custom-upload-btn"
                                chooseOptions={{ icon: 'pi pi-image', className: 'p-button-rounded p-button-text p-button-secondary text-primary dark:text-gray-400', iconOnly: true }}
                            />
                            <Button
                                label="Poster"
                                className="!border-none !outline-none px-5 py-2 font-bold rounded-full text-sm shadow-md focus:!shadow-md focus:!outline-none focus:!ring-0 focus:!border-none transition-all hover:opacity-90 disabled:opacity-50"
                                style={{ background: 'linear-gradient(90deg, #e63946, #fca311)' }}
                                onClick={handlePostSubmit}
                                loading={loading}
                                disabled={!text.trim() && selectedImages.length === 0}
                            /></div>
                    </div>
                </div>
            </div>

            <div className="pb-20">
                {posts.length === 0 ? (
                    <div className="text-center text-gray-400 dark:text-gray-500 mt-10">Aucun post ici pour le moment.</div>
                ) : (
                    posts.map((post, index) => (
                        <Post
                            key={post.postId || index}
                            post={post}
                            onPostDeleted={(postId) => {
                                setPosts(prev => prev.filter(p => p.postId !== postId));
                            }}
                            onPostUpdated={(updatedPost) => {
                                setPosts(prev => prev.map(p => p.postId === updatedPost.postId ? updatedPost : p));
                            }}
                        />
                    ))
                )}
            </div>
        </div>
    );
};

export default Feed;