import {useLocation, useSearchParams} from "react-router";
import {searchUsers} from "../services/api.ts";
import {useEffect, useState} from "react";
import type {UserData} from "../types/api.ts";

const Search: React.FC = () => {
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const query = new URLSearchParams(location.search).get('query') ?? searchParams.get('query') ?? '';
    const [users, setUsers] = useState<UserData[]>([])
    useEffect(() => {
        (async () => {
            try {
                const data = await searchUsers(query);
                setUsers(data);
            } catch (e) {
                console.error(e);
            }
        })();
    }
    , [query]);

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold mb-4">Search Results</h1>
            {// à remove
                query ? (
                <p>Displaying results for: <strong>{query}</strong></p>
            ) : (
                <p>Please enter a search query.</p>
            )}
            { //à remove
                query && users.length === 0 && (
                <p className="mt-4 text-gray-600">No users found matching your query.</p>
            ) }
            { users.length > 0 && (
                <ul className="mt-4 space-y-4">
                    {users.map(user => (
                        <li key={user.userId} className="p-4 border rounded-lg hover:bg-gray-50">
                            <div className="flex items-center space-x-4">
                                <i className="pi pi-user p-3 bg-gray-100 rounded-full text-gray-600 text-2xl"></i>
                                <div>
                                    <p className="font-bold text-lg text-gray-800">{user.name}</p>
                                    <p className="text-sm text-gray-500">@{user.username}</p>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            )
            }
        </div>
    );
}

export default Search;