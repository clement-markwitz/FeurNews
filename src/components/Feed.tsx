import {useEffect, useState} from 'react';
import {Avatar} from "primereact/avatar";
import type {PostsData} from "../types/api.ts";
import {getPosts} from "../services/api.ts";

const Feed = () => {
    const [posts, setPosts] = useState<PostsData>([]);

    useEffect(() => {
        (async () => {
            try {
                const data = await getPosts();
                setPosts(Array.isArray(data) ? [...data].reverse() : data);
            } catch (error) {
                console.error("Erreur lors de la récupération des posts :", error);
            }
        }) ();
    }, []);

    // Renders image grid based on number of images
    const renderImageGrid = (images: string[]) => {
        const count = images.length;

        if (count === 1) {
            return (
                <div className="mb-3 rounded-xl overflow-hidden border border-gray-100 cursor-zoom-in">
                    <img src={images[0]} alt="Post" className="w-full h-auto object-cover max-h-[600px]" />
                </div>
            );
        }

        if (count === 2) {
            return (
                <div className="mb-3 rounded-xl overflow-hidden border border-gray-100 cursor-zoom-in grid grid-cols-2 gap-1 h-[300px]">
                    {images.map((src, i) => (
                        <div key={i} className="h-full overflow-hidden">
                            <img src={src} alt={`Post ${i + 1}`} className="w-full h-full object-cover" />
                        </div>
                    ))}
                </div>
            );
        }

        if (count === 3) {
            return (
                <div className="mb-3 rounded-xl overflow-hidden border border-gray-100 cursor-zoom-in grid grid-cols-2 gap-1 h-[300px]">
                    <div className="row-span-2 h-full overflow-hidden">
                        <img src={images[0]} alt="Post 1" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex flex-col gap-1 h-full">
                        <div className="h-1/2 overflow-hidden">
                            <img src={images[1]} alt="Post 2" className="w-full h-full object-cover" />
                        </div>
                        <div className="h-1/2 overflow-hidden">
                            <img src={images[2]} alt="Post 3" className="w-full h-full object-cover" />
                        </div>
                    </div>
                </div>
            );
        }

        return (
            <div className="mb-3 rounded-xl overflow-hidden border border-gray-100 cursor-zoom-in grid grid-cols-3 gap-1">

                <div className="col-span-3 h-[300px] overflow-hidden">
                    <img src={images[0]} alt="Post 1" className="w-full h-full object-cover" />
                </div>

                {images.slice(1, 4).map((src, i) => (
                    <div key={i} className="h-[120px] overflow-hidden relative">
                        <img src={src} alt={`Post ${i + 2}`} className="w-full h-full object-cover" />

                        {i === 2 && count > 4 && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-xl backdrop-blur-sm">
                                +{count - 4}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        );
    };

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
                    <div key={index} className="p-4 border-b border-gray-100 hover:bg-gray-50 transition">
                        <div className="flex gap-4">

                            <div className="flex-shrink-0">
                                <Avatar
                                    icon="pi pi-user"
                                    size="large"
                                    shape="circle"
                                    className="bg-gray-200 text-gray-500 cursor-pointer"
                                />
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-bold text-black">Utilisateur</span>
                                    <span className="text-gray-500 text-sm">· {post.theme || "Général"}</span>
                                </div>

                                <p className="text-gray-900 leading-normal mb-3 whitespace-pre-wrap break-words">
                                    {post.text}
                                </p>

                                {post.images && post.images.length > 0 && renderImageGrid(post.images)}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Feed;