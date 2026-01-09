import React, {useEffect, useState} from "react";
import {Avatar} from "primereact/avatar";
import {useNavigate} from "react-router";
import type {PostData, UserData} from "../types/api.ts";
import {getCurrentUserId, getUser, likePost} from "../services/api.ts";
import PostImages from "./PostImages.tsx";
import {ProgressSpinner} from "primereact/progressspinner";





interface PostParams {
    post: PostData;
}
const Post:React.FC<PostParams>= ({post}) => {
    const navigate = useNavigate();
    const currentUserId = getCurrentUserId();
    const [user, setUser] = useState<UserData | null>(null);
    const [localPost, setLocalPost] = useState<PostData>(post);
    const [loading, setLoading] = useState<boolean>(true);


    useEffect(() => {
        setLocalPost(post);
    }, [post]);
    const getUserPost = async (post: PostData) => {
        setLoading(true);
        try {
            const userPost= await getUser(post.userId);
            setUser(userPost)
        }
        catch (e){
            throw new Error("Unable to get user");
        }
        setLoading(false);
    }
    useEffect(() => {
        getUserPost(post);
    }, []);

    const handlePostClick = (post: PostData) => {
        if (post.postId) navigate(`/posts/${post.postId}`);
    };


    const handleLike = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!localPost.postId) return;

        const userId = currentUserId || '';
        const isLiked = localPost.likedBy?.includes(userId);

        // 1. Calculer la nouvelle liste de likes
        let newLikedBy = localPost.likedBy ? [...localPost.likedBy] : [];

        if (isLiked) {
            newLikedBy = newLikedBy.filter(id => id !== userId);
        } else if (userId) {
            newLikedBy.push(userId);
        }

        // 2. Mise à jour Optimiste (Update UI immediately)
        const previousPostState = { ...localPost }; // Sauvegarde en cas d'erreur
        setLocalPost({ ...localPost, likedBy: newLikedBy });

        // 3. Appel API
        try {
            await likePost(localPost.postId);
        } catch (error) {
            console.error("Erreur like", error);
            // Si erreur, on remet l'ancien état
            setLocalPost(previousPostState);
        }
    };


    const isLiked = post.likedBy?.includes(currentUserId || '');

    if (loading || !user) {
        return <div className="flex justify-center items-center h-screen"><ProgressSpinner /></div>;
    }

    return (
        <div key={post.postId} onClick={() => handlePostClick(post)} className="p-4 border-b border-gray-100 hover:bg-gray-50 transition cursor-pointer">
            <div className="flex gap-4">
                <Avatar image={user.avatarUrl} icon="pi pi-user" size="large" shape="circle" className="flex-shrink-0 bg-gray-200 text-gray-500 hover:brightness-90 transition" label={!user.avatarUrl ? user.username.charAt(0).toUpperCase() : undefined}/>
                <div className="flex-1 min-w-0">
                    <div className="gap-2 mb-1 flex items-baseline">
                        <span className="font-bold text-black hover:underline">{user.username}</span>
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
                            onClick={(e) => handleLike(e)}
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
}

export default Post;