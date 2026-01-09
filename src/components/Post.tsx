import React, {useEffect, useState} from "react";
import {Avatar} from "primereact/avatar";
import {useNavigate} from "react-router";
import type {PostData} from "../types/api.ts";
import {checkUserLiked, getCountPost,likePost,unlikePost} from "../services/api.ts";
import PostImages from "./PostImages.tsx";





interface PostParams {
    post: PostData;
}
const Post:React.FC<PostParams>= ({post}) => {
    const navigate = useNavigate();
    const [localPost, setLocalPost] = useState<PostData>(post);
    const [countLikePost, setCountLikePost] = useState(0);
    const [isLikedByMe, setIsLikedByMe] = useState(false);


    useEffect(() => {
        setLocalPost(post);
    }, [post]);

    useEffect(() => {
        if (!post.postId) return;

        const fetchData = async () => {
            try {
                const [count, liked] = await Promise.all([
                    getCountPost(post.postId),
                    checkUserLiked(post.postId)
                ]);

                setCountLikePost(count);
                setIsLikedByMe(liked);

            } catch (e) {
                console.error(e);
            }
        };

        fetchData();
    }, [post.postId]);

    const handlePostClick = (post: PostData) => {
        if (post.postId) navigate(`/posts/${post.postId}`);
    };


    const handleLike = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!localPost.postId) return;
        const previousLikedState = isLikedByMe;
        const previousCount = countLikePost;

        const newLikedState = !isLikedByMe;
        setIsLikedByMe(newLikedState);
        setCountLikePost(prev => newLikedState ? prev + 1 : prev - 1);

        try {
            if (previousLikedState) {
                await unlikePost(localPost.postId);
            } else {
                await likePost(localPost.postId);
            }
        } catch (error) {
            console.error("Erreur like/unlike", error);
            setIsLikedByMe(previousLikedState);
            setCountLikePost(previousCount);
        }
    };


    return (
        <div key={post.postId} onClick={() => handlePostClick(post)} className="p-4 border-b border-gray-100 hover:bg-gray-50 transition cursor-pointer">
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
                            className={`flex items-center gap-2 transition group cursor-pointer ${isLikedByMe ? 'text-[#fd5523]' : 'hover:text-[#fd5523]'}`}
                            onClick={(e) => handleLike(e)}
                        >
                            <div className={`p-2 rounded-full group-hover:bg-[#f91880]/10 transition`}>
                                <i className={`pi ${isLikedByMe ? 'pi-heart-fill' : 'pi-heart'}`}></i>
                            </div>
                            <span className="text-sm">{countLikePost }</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Post;