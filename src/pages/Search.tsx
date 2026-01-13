import React, { useEffect, useState } from "react";
import {useLocation, useSearchParams, Link} from "react-router";
import { searchPages, searchPosts, searchUsers } from "../services";
import type { PageData, PostData, UserData } from "../types";
import Post from "../components/Post.tsx";
import SearchBar from "../components/SearchBar.tsx";

/**
 * The search component
 * @returns {JSX.Element} The search component
 */
const Search: React.FC = () => {
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const query = new URLSearchParams(location.search).get('query') ?? searchParams.get('query') ?? '';
    const [users, setUsers] = useState<UserData[]>([]);
    const [posts, setPosts] = useState<PostData[]>([]);
    const [pages, setPages] = useState<PageData[]>([]);
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        (async () => {
            setLoading(true);
            try {
                const [usersData, postsData, pagesData] = await Promise.all([
                    searchUsers(query),
                    searchPosts(query),
                    searchPages(query)
                ]);

                setUsers(usersData);
                setPosts(postsData);
                setPages(pagesData);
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
            <div className="block lg:hidden px-4 py-2">
                <SearchBar />
            </div>

            {/* Message if loading */}
            {loading && (
                <div className="flex justify-center p-4">
                    <i className="pi pi-spin pi-spinner text-2xl text-[#e63946]"></i>
                </div>
            )}

            {/* Message if no results */}
            {!loading && query && users.length === 0 && (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                    <p className="text-gray-600">Aucun utilisateur trouvé pour "<strong>{query}</strong>".</p>
                </div>
            )}

            {/* === Section Users === */}
            {!loading && users.length > 0 && (
                <div className="mb-5 ">
                    <h2 className="px-4 py-3 text-xl font-bold border-b text-gray-700">Utilisateurs</h2>
                    <ul>
                        {users
                            .slice()
                            // Searches for the users who best match the search first, those with the earliest match in their chain relative to the search.
                            .sort((a, b) => {
                                const lowerQuery = query.toLowerCase();
                                const nameA = a.name.toLowerCase();
                                const nameB = b.name.toLowerCase();

                                // Gets the position of the search in the name
                                const indexA = nameA.indexOf(lowerQuery);
                                const indexB = nameB.indexOf(lowerQuery);

                                // If the position is different, puts the one with the earliest match first
                                if (indexA !== indexB) {
                                    return indexA - indexB;
                                }

                                // If the position is the same (ex: both start with "Ch"),
                                // they are distinguished by alphabetical order
                                return a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' });
                            })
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

            {/* === Section Pages === */}
            {!loading && pages.length > 0 && (
                <div className="mb-5">
                    <h2 className="px-4 py-3 text-xl font-bold border-b text-gray-700">Pages</h2>
                    <ul>
                        {pages.map(page => (
                            <li key={page.pageId}>
                                <Link
                                    to={`/pages/${page.pageId}`}
                                    className="block p-4 hover:bg-black-alpha-10 transition-colors duration-200 no-underline cursor-pointer"
                                >
                                    <div className="flex items-center space-x-4">
                                        <div className="flex-shrink-0">
                                            <i className="pi pi-hashtag p-3 bg-orange-100 rounded-full text-orange-600 text-xl"></i>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="font-bold text-lg text-gray-800 leading-tight capitalize">
                                                {page.theme}
                                            </span>
                                            <span className="text-sm text-gray-500">
                                                Page de discussion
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

            {/* === Section Posts === */}
            {!loading && posts.length > 0 && (
                <div >
                    {users.length > 0 && <h2 className="px-4 py-3 text-xl font-bold text-gray-800 border-b border-gray-100">Publications</h2>}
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