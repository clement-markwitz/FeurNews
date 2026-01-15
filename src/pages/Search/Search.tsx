import React, {type JSX, useEffect, useState} from "react";
import {useLocation, useSearchParams, Link} from "react-router";
import { searchPages, searchPosts, searchUsers } from "../../services";
import type { PageData, PostData, UserData } from "../../types";
import Post from "../../components/Post.tsx";
import SearchBar from "../../components/SearchBar.tsx";
import PageHeader from "../../components/PageHeader.tsx";

/**
 * Search component that allows users to search for users, posts, and pages.
 * 
 * @returns {JSX.Element} The search component
 */
const Search: React.FC = (): JSX.Element => {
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
    }, [query]);

    return (
        <div className="max-w-2xl mx-auto min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">

            <PageHeader>
                <h1>Recherche</h1>
            </PageHeader>
            <div className="block lg:hidden px-4 py-2">
                <SearchBar />
            </div>

            {/* Loading */}
            {loading && (
                <div className="flex justify-center p-4">
                    <i className="pi pi-spin pi-spinner text-2xl text-[#e63946]"></i>
                </div>
            )}

            {/* No Results */}
            {!loading && query && users.length === 0 && posts.length === 0 && pages.length === 0 && (
                <div className="text-center py-8 bg-gray-50 dark:bg-gray-800 rounded-lg mx-4 mt-4">
                    <p className="text-gray-600 dark:text-gray-300">Aucun résultat trouvé pour "<strong>{query}</strong>".</p>
                </div>
            )}

            {/* Section Users */}
            {!loading && users.length > 0 && (
                <div className="mb-5">
                    <h2 className="px-4 py-3 text-xl font-bold border-b border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-200">Utilisateurs</h2>
                    <ul>
                        {users
                            .slice()
                            .sort((a, b) => {
                                const lowerQuery = query.toLowerCase();
                                const nameA = a.name.toLowerCase();
                                const nameB = b.name.toLowerCase();
                                const indexA = nameA.indexOf(lowerQuery);
                                const indexB = nameB.indexOf(lowerQuery);
                                if (indexA !== indexB) return indexA - indexB;
                                return a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' });
                            })
                            .slice(0, 5)
                            .map(user => (
                                <li key={user.userId}>
                                    <Link
                                        to={`/${user.userId}`}
                                        className="block p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200 no-underline cursor-pointer border-b border-gray-50 dark:border-gray-800"
                                    >
                                        <div className="flex items-center space-x-4">
                                            <div className="flex-shrink-0">
                                                <i className="pi pi-user p-3 bg-gray-200 dark:bg-gray-700 rounded-full text-gray-600 dark:text-gray-300 text-xl"></i>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="font-bold text-lg text-gray-800 dark:text-white leading-tight">
                                                    {user.name}
                                                </span>
                                                <span className="text-sm text-gray-500 dark:text-gray-400">
                                                    @{user.username}
                                                </span>
                                            </div>
                                            <div className="ml-auto text-gray-400 dark:text-gray-600">
                                                <i className="pi pi-chevron-right"></i>
                                            </div>
                                        </div>
                                    </Link>
                                </li>
                            ))}
                    </ul>
                </div>
            )}

            {/* Section Pages */}
            {!loading && pages.length > 0 && (
                <div className="mb-5">
                    <h2 className="px-4 py-3 text-xl font-bold border-b border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-200">Pages</h2>
                    <ul>
                        {pages.map(page => (
                            <li key={page.pageId}>
                                <Link
                                    to={`/pages/${page.pageId}`}
                                    className="block p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200 no-underline cursor-pointer border-b border-gray-50 dark:border-gray-800"
                                >
                                    <div className="flex items-center space-x-4">
                                        <div className="flex-shrink-0">
                                            <i className="pi pi-hashtag p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full text-orange-600 dark:text-orange-400 text-xl"></i>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="font-bold text-lg text-gray-800 dark:text-white leading-tight capitalize">
                                                {page.theme}
                                            </span>
                                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                                Page de discussion
                                            </span>
                                        </div>
                                        <div className="ml-auto text-gray-400 dark:text-gray-600">
                                            <i className="pi pi-chevron-right"></i>
                                        </div>
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Section Posts */}
            {!loading && posts.length > 0 && (
                <div>
                    {(users.length > 0 || pages.length > 0) && (
                        <h2 className="px-4 py-3 text-xl font-bold text-gray-800 dark:text-white border-b border-gray-100 dark:border-gray-800">Publications</h2>
                    )}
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
};

export default Search;