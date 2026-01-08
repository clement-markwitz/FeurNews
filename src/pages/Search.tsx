import React, { useEffect, useState } from "react";
import { useLocation, useSearchParams, Link } from "react-router";
import {searchPosts, searchUsers} from "../services/api.ts";
import type {PostData, UserData} from "../types/api.ts";
import {Avatar} from "primereact/avatar";

const PostImages = ({ images }: { images: string[] }) => {
    const count = images.length;
    if (count === 0) return null;

    const imgClass = "absolute inset-0 w-full h-full object-cover hover:opacity-95 cursor-pointer transition-opacity";

    if (count === 1) {
        return (
            <div className="mt-3 rounded-xl overflow-hidden border border-gray-100 bg-gray-50">
                <img src={images[0]} alt="Post" className="w-full h-auto max-h-[400px] object-cover hover:opacity-95 cursor-pointer" />
            </div>
        );
    }

    if (count === 2) {
        return (
            <div className="mt-3 flex gap-0.5 h-64 rounded-xl overflow-hidden border border-gray-100">
                {images.map((src, i) => (
                    <div key={i} className="w-1/2 relative h-full"><img src={src} className={imgClass} /></div>
                ))}
            </div>
        );
    }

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

const Search: React.FC = () => {
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const query = new URLSearchParams(location.search).get('query') ?? searchParams.get('query') ?? '';
    const [users, setUsers] = useState<UserData[]>([])
    const [posts, setPosts] = useState<PostData[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    
    useEffect(() => {
        (async () => {
            setLoading(true);
            try {
                const [usersData, postsData] = await Promise.all([
                    searchUsers(query),
                    searchPosts(query)
                ]);

                setUsers(usersData);
                setPosts(postsData);
            } catch (e) {
                console.error(e);
                setUsers([]);
                setPosts([]);
            } finally {
                setLoading(false);
            }
        })();
    }
    , [query]);

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="px-4 py-3 text-2xl font-bold text-gray-800">Résultats de recherche</h1>

            {/* Message si chargement */}
            {loading && (
                <div className="flex justify-center p-4">
                    <i className="pi pi-spin pi-spinner text-2xl text-[#e63946]"></i>
                </div>
            )}

            {/* Si aucun résultat trouvé */}
            {!loading && query && users.length === 0 && (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                    <p className="text-gray-600">Aucun utilisateur trouvé pour "<strong>{query}</strong>".</p>
                </div>
            )}

            {/* --- Section Utilisateurs --- */}
            {!loading && users.length > 0 && (
                <div className="mb-5 ">
                    <h2 className="px-4 py-3 text-xl font-bold border-b text-gray-700">Utilisateurs</h2>
                    <ul>
                        {users
                            .slice()
                            .sort((a, b) => a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }))
                            .slice(0, 5)
                            .map(user => (
                                <li key={user.userId} >
                                    <Link
                                        to={`/${user.userId}`}
                                        className="block p-4 hover:bg-black-alpha-10 transition-colors duration-200 no-underline cursor-pointer"
                                    >
                                        <div className="flex items-center space-x-4">
                                            <div className="flex-shrink-0">
                                                <i className="pi pi-user p-3 bg-gray-200 rounded-full text-gray-600 text-xl"></i>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="font-bold text-lg text-gray-800 leading-tight">
                                                    {user.name}
                                                </span>
                                                <span className="text-sm text-gray-500">
                                                    @{user.username}
                                                </span>
                                            </div>

                                            <div className="ml-auto text-gray-400">
                                                <i className="pi pi-chevron-right"></i>
                                            </div>
                                        </div>
                                    </Link>
                                </li>
                            ))}
                    </ul>
                </div>
            )}

            {/* --- Section Posts --- */}
            {!loading && posts.length > 0 && (
                <div >
                    {users.length > 0 && <h2 className="px-4 py-3 text-lg font-bold text-gray-800 border-b border-gray-100">Publications</h2>}
                    <div>
                        {posts.map((post, index) => (
                            <div key={index} className="p-4 border-b border-gray-100 hover:bg-gray-50 transition cursor-pointer">
                                <div className="flex gap-4">
                                    <Avatar icon="pi pi-user" size="large" shape="circle" className="flex-shrink-0 bg-gray-200 text-gray-500 hover:brightness-90 transition" />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-bold text-black hover:underline">Utilisateur</span>
                                            {/* Style du thème identique au Feed */}
                                            <span className="text-gray-500 text-sm ml-auto py-0.5 bg-gray-100 rounded-full text-xs px-2">
                                                 - {post.theme || "Général"}
                                            </span>
                                        </div>
                                        <p className="text-gray-900 leading-normal mb-3 whitespace-pre-wrap break-words">
                                            {post.text}
                                        </p>
                                        <PostImages images={post.images || []} />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Search;