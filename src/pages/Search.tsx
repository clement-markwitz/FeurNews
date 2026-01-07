import React, { useEffect, useState } from "react";
import { useLocation, useSearchParams, Link } from "react-router"; // J'ai ajouté Link ici
import { searchUsers } from "../services/api.ts";
import type { UserData } from "../types/api.ts";

const Search: React.FC = () => {
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const query = new URLSearchParams(location.search).get('query') ?? searchParams.get('query') ?? '';
    const [users, setUsers] = useState<UserData[]>([])
    const [loading, setLoading] = useState<boolean>(false);
    
    useEffect(() => {
        (async () => {
            try {
                const data = await searchUsers(query);
                setUsers(data);
            } catch (e) {
                console.error(e);
                setUsers([]);
            } finally {
                setLoading(false);
            }
        })();
    }
    , [query]);

    return (
        <div className="max-w-2xl mx-auto p-4">
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Résultats de recherche</h1>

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

            {/* Liste des résultats */}
            {!loading && users.length > 0 && (
                <ul className="space-y-3">
                    {users.map(user => (
                        <li key={user.userId}>
                            {/* C'est ici que la magie opère : Le Link rend toute la carte cliquable */}
                            <Link
                                to={`/${user.userId}`}
                                className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm hover:shadow-md no-underline"
                            >
                                <div className="flex items-center space-x-4">
                                    {/* Avatar */}
                                    <div className="flex-shrink-0">
                                        <i className="pi pi-user p-3 bg-gray-200 rounded-full text-gray-600 text-xl"></i>
                                    </div>

                                    {/* Infos User */}
                                    <div className="flex flex-col">
                                        <span className="font-bold text-lg text-gray-800 leading-tight">
                                            {user.name}
                                        </span>
                                        <span className="text-sm text-gray-500">
                                            @{user.username}
                                        </span>
                                    </div>

                                    {/* Petite flèche optionnelle pour indiquer que c'est cliquable */}
                                    <div className="ml-auto text-gray-400">
                                        <i className="pi pi-chevron-right"></i>
                                    </div>
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default Search;