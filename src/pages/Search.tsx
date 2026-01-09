import React, { useEffect, useState } from "react";
import { useLocation, useSearchParams, Link } from "react-router";
import {searchPosts, searchUsers} from "../services/api.ts";
import type {PostData, UserData} from "../types/api.ts";
import Post from "../components/Post.tsx";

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
                            <Post
                                key={post.postId || index}
                                post={post}
                            />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default Search;