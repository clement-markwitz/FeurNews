import React, {type JSX, useState} from "react";
import { AutoComplete, type AutoCompleteCompleteEvent } from "primereact/autocomplete";
import { useNavigate, Link } from "react-router";
import { searchUsers } from "../services";
import type { UserData } from "../types";

/**
 * A search bar component that provides user search functionality with autocomplete suggestions.
 *
 * @returns {JSX.Element} The SearchBar component.
 */
const SearchBar: React.FC = (): JSX.Element => {
    const [value, setValue] = useState<string | UserData>("");
    const [items, setItems] = useState<UserData[]>([]);
    const navigate = useNavigate();

    /**
     * Fetches user suggestions based on the input query.
     *
     * @param event - The autocomplete complete event containing the query.
     */
    const searchSuggestions = async (event: AutoCompleteCompleteEvent) => {
        try {
            const users: UserData[] = await searchUsers(event.query);
            setItems(users);
        } catch (e) {
            console.error("Erreur recherche utilisateurs", e);
            setItems([]);
        }
    };

    /**
     * Performs the search action based on the current input value.
     */
    const performSearch = (): void => {
        let query: string = "";

        if (value && typeof value === 'object' && 'name' in value) {
            navigate(`/${value.userId}`)
        }
        else if (typeof value === 'string') {
            query = value;
            if (query && query.trim().length > 0) {
                navigate(`/search?query=${encodeURIComponent(query)}`);
            }
        }
    };

    const handleKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') performSearch();
    };

    /**
     * Renders a single user item in the autocomplete suggestions.
     *
     * @param user - The user data to render.
     */
    const itemTemplate = (user: UserData) => {
        return (
            <Link to={`/${user.userId}`} className="flex items-center gap-2 w-full p-2 text-inherit no-underline hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <i className="pi pi-user p-2 bg-gray-100 dark:bg-gray-600 rounded-full text-gray-600 dark:text-gray-300"></i>
                <div className="flex flex-col">
                    <span className="font-bold text-sm text-gray-800 dark:text-white">{user.name}</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">@{user.username}</span>
                </div>
            </Link>
        );
    };

    return (
            <div className="flex-1 bg-white dark:bg-gray-900 rounded-full relative group shadow-sm transition-colors border border-transparent dark:border-gray-700">
                <AutoComplete
                    value={value}
                    suggestions={items}
                    completeMethod={searchSuggestions}
                    field="name"
                    onChange={(e) => setValue(e.value)}
                    onKeyUp={handleKeyUp}
                    itemTemplate={itemTemplate}
                    placeholder="Chercher..."
                    className="w-full"
                    inputClassName="w-full pl-5 pr-12 py-3 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 border-transparent focus:bg-white dark:focus:bg-gray-900 focus:shadow-none focus:ring-2 focus:ring-[#e63946] rounded-full transition-all placeholder-gray-500 dark:placeholder-gray-400"
                    panelClassName="dark:bg-gray-800 dark:border-gray-700"
                />

                <button
                    onClick={performSearch}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 hover:text-[#e63946] dark:hover:text-[#e63946] cursor-pointer bg-transparent border-none"
                    aria-label="Rechercher"
                >
                    <i className="pi pi-search text-lg" />
                </button>
            </div>
    );
};

export default SearchBar;