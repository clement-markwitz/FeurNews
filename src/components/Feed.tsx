import {useEffect, useRef, useState} from 'react';
import {Avatar} from "primereact/avatar";
import type {PostsData} from "../types/api.ts";
import {getPosts} from "../services/api.ts";
import { Toast } from 'primereact/toast';

const Feed = () => {
    const [posts, setPosts] = useState<PostsData>([]);

    useEffect(() => {
        (async () => {
            try {
                const data = await getPosts();
                setPosts(data);
            } catch (error) {
                console.error("Erreur lors de la récupération des posts :", error);
            }
        }) ();
    }, []);

    return (
        <div>
            <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md p-4 border-b border-gray-100">
                <h2 className="text-xl font-bold text-black">Accueil</h2>
            </div>

            <div className="p-4 border-b border-gray-100">
                <h1 className="text-2xl font-bold mb-1">Bienvenue sur FeurNews</h1>
                <p className="text-gray-500">Les actus du moment 🔥</p>
            </div>

            <div>
                {posts.map((post, index) => (
                    <div key={index}
                         className="p-4 border-b border-gray-100 hover:bg-gray-50 transition cursor-pointer">
                        <div className="flex gap-4">

                            <div className="flex-shrink-0">
                                <Avatar
                                    icon="pi pi-user"
                                    size="large"
                                    shape="circle"
                                    className="bg-gray-200 text-gray-500"
                                />
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-bold text-black">Utilisateur</span>
                                    <span className="text-gray-500 text-sm">@{index}</span>
                                    <span className="text-gray-500 text-sm">· {post.theme || "Général"}</span>
                                </div>

                                <p className="text-gray-900 leading-normal mb-3 whitespace-pre-wrap break-words">
                                    {post.text}
                                </p>

                                {post.images && post.images.length > 0 && (
                                    <div className="mb-3 rounded-xl overflow-hidden border border-gray-100">
                                        {post.images.map((img, i) => (
                                            <img key={i} src={img} alt="Post" className="w-full object-cover"/>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Feed;