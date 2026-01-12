import React, { useEffect, useState } from "react";
import { Avatar } from "primereact/avatar";
import { useNavigate } from "react-router";
import { Rating } from "primereact/rating";
import type { PostData, UserData } from "../types";
import { getMe, getUser } from "../services";
import {
    checkUserLiked,
    getCountPost,
    likePost,
    unlikePost,
    createNote,
    getAverageRating,
    getUserNote,
    getCurrentUserId,
    getCommentCount
} from "../services";
import PostImages from "./PostImages.tsx";
import { ProgressSpinner } from "primereact/progressspinner";

interface PostParams {
    post: PostData;
}

const Post: React.FC<PostParams> = ({ post }) => {
    const navigate = useNavigate();
    const [user, setUser] = useState<UserData | null>(null);
    const [localPost, setLocalPost] = useState<PostData>(post);

    const [countLikePost, setCountLikePost] = useState(0);
    const [isLikedByMe, setIsLikedByMe] = useState(false);

    const [averageRating, setAverageRating] = useState<number | null>(null);
    const [hasRated, setHasRated] = useState(false);
    const [showRateInput, setShowRateInput] = useState(false);
    const [commentCount, setCommentCount] = useState(0);

    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        setLocalPost(post);
    }, [post]);

    const getUserPost = async (post: PostData) => {
        setLoading(true);
        try {
            const userPost = await getUser(post.userId);
            setUser(userPost)
        }
        catch (e) {
            throw new Error("Unable to get user");
        }
        setLoading(false);
    }

    useEffect(() => {
        getUserPost(post);
    }, []);

    useEffect(() => {
        if (!post.postId) return;

        const fetchData = async () => {
            try {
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

                let myUserId = getCurrentUserId();

                if (!myUserId || !myUserId.includes('-')) {
                    try {
                        const me = await getMe();
                        if (me && me.userId) {
                            myUserId = me.userId;
                        }
                    } catch (e) {
                    }
                }

                if (myUserId) {
                    const myNote = await getUserNote(post.postId, myUserId);
                    if (myNote) {
                        setHasRated(true);
                    }
                }

            } catch (e) {
                console.error("Erreur chargement données post", e);
            }
        };

        fetchData();
    }, [post.postId]);

    const handlePostClick = (post: PostData) => {
        if (post.postId) navigate(`/posts/${post.postId}`);
    };

    const handleUserClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (user && user.username) {
            navigate(`/${user.userId}`);
        }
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

    const handleRate = async (e: any) => {
        e.originalEvent?.stopPropagation();
        e.stopPropagation?.();

        const value = e.value;
        if (!value || !localPost.postId) return;

        try {
            await createNote(localPost.postId, "", value);

            setHasRated(true);
            setShowRateInput(false);

            const [newAvg, newCount] = await Promise.all([
                getAverageRating(localPost.postId),
                getCommentCount(localPost.postId)
            ]);

            setAverageRating(newAvg);
            setCommentCount(newCount);

        } catch (error) {
            console.error("Erreur lors de la notation", error);
        }
    };

    if (loading || !user) {
        return <div className="flex justify-center items-center h-screen"><ProgressSpinner /></div>;
    }

    return (
        <div key={post.postId} onClick={() => handlePostClick(post)} className="p-4 border-b border-gray-100 hover:bg-gray-50 transition cursor-pointer">
            <style>{`
                .custom-yellow-rating .p-rating-item.p-rating-item-active .p-rating-icon {
                    color: #eab308 !important; 
                }
                .custom-yellow-rating .p-rating-item .p-rating-icon:hover {
                    color: #eab308 !important;
                }
            `}</style>

            <div className="flex gap-4">
                <Avatar
                    image={user.avatarUrl}
                    icon="pi pi-user"
                    size="large"
                    shape="circle"
                    className="flex-shrink-0 bg-gray-200 text-gray-500 hover:brightness-90 transition cursor-pointer"
                    label={!user.avatarUrl ? user.username.charAt(0).toUpperCase() : undefined}
                    onClick={handleUserClick}
                />

                <div className="flex-1 min-w-0">
                    <div className="mb-1">
                        <div className="flex items-baseline gap-2">
                            <span
                                className="font-bold text-black hover:underline cursor-pointer"
                                onClick={handleUserClick}
                            >
                                {user.username}
                            </span>

                            {post.theme && post.theme !== "Général" && (
                                <span className="text-gray-500 text-sm py-0.5 bg-gray-100 rounded-full text-xs px-2 ml-2">
                                    {post.theme}
                                </span>
                            )}
                        </div>
                        <div
                            className="text-gray-500 text-sm cursor-pointer hover:underline"
                            onClick={handleUserClick}
                        >
                            @{user.username}
                        </div>
                    </div>
                    <p className="text-gray-900 leading-normal mb-3 whitespace-pre-wrap break-words">{post.text}</p>
                    <PostImages images={post.images || []} />

                    <div className="flex items-center gap-8 mt-3 text-gray-500">

                        <div className="flex items-center gap-2 hover:text-[#1da1f2] transition group">
                            <div className="p-2 rounded-full group-hover:bg-[#1da1f2]/10 transition">
                                <i className="pi pi-comment"></i>
                            </div>
                            <span className="text-sm">{commentCount > 0 ? commentCount : ""}</span>
                        </div>

                        <div
                            className={`flex items-center gap-2 transition group cursor-pointer ${isLikedByMe ? 'text-[#fd5523]' : 'hover:text-[#fd5523]'}`}
                            onClick={(e) => handleLike(e)}
                        >
                            <div className={`p-2 rounded-full group-hover:bg-[#f91880]/10 transition`}>
                                <i className={`pi ${isLikedByMe ? 'pi-heart-fill' : 'pi-heart'}`}></i>
                            </div>
                            <span className="text-sm">{countLikePost}</span>
                        </div>

                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                            {hasRated ? (
                                <div className="flex items-center gap-1 text-[#eab308] font-semibold" title="Note moyenne">
                                    <i className="pi pi-star-fill"></i>
                                    <span>{averageRating !== null ? averageRating.toFixed(1) : "-"}</span>
                                    <span className="text-gray-400 text-xs font-normal">/5</span>
                                </div>
                            ) : showRateInput ? (
                                <Rating
                                    value={0}
                                    onChange={handleRate}
                                    cancel={false}
                                    stars={5}
                                    className="scale-75 origin-left custom-yellow-rating"
                                />
                            ) : (
                                <div
                                    onClick={() => setShowRateInput(true)}
                                    className="flex items-center gap-2 transition group cursor-pointer hover:text-[#eab308]"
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
        </div>
    );
}

export default Post;