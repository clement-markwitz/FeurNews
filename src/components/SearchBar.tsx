import React, { useState } from "react";
import { AutoComplete, type AutoCompleteCompleteEvent } from "primereact/autocomplete";
import { useNavigate, Link } from "react-router";
import { searchUsers } from "../services/api";
import type { UserData } from "../types/api";

const SearchBar: React.FC = () => {

    const [value, setValue] = useState<string | UserData>("");
    const [items, setItems] = useState<UserData[]>([]);
    const navigate = useNavigate();

    // 1. Recherche d'utilisateurs (Auto-complétion)
    const searchSuggestions = async (event: AutoCompleteCompleteEvent) => {
        try {
            const users: UserData[] = await searchUsers(event.query);
            setItems(users);
        } catch (e) {
            console.error("Erreur recherche utilisateurs", e);
            setItems([]);
        }
    };

    // 2. Validation de la recherche globale (Entrée ou clic sur la loupe)
    const performSearch = () => {
        let query = "";

        // Si c'est un objet UserData, on redirige vers sa page
        if (value && typeof value === 'object' && 'name' in value) {
            navigate(`/${value.userId}`)
        }
        // Sinon on redirige vers la page de recherche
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

    // Personnalisation de l'affichage des suggestions (avec redirection vers profil)
    const itemTemplate = (user: UserData) => {
        return (
            <Link to={`/${user.userId}`} className="flex items-center gap-2 w-full p-2 text-inherit no-underline">
                <i className="pi pi-user p-2 bg-gray-100 rounded-full text-gray-600"></i>
                <div className="flex flex-col">
                    <span className="font-bold text-sm text-gray-800">{user.name}</span>
                    <span className="text-xs text-gray-500">@{user.username}</span>
                </div>
            </Link>
        );
    };

    return (
        <div className="w-full max-w-md bg-white rounded-full relative group shadow-sm">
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
                inputClassName="w-full pl-5 pr-12 py-3 text-gray-700 bg-gray-100 border-transparent focus:bg-black focus:shadow-none focus:ring-2 focus:ring-[#e63946] rounded-full transition-all"
            />

            <button
                onClick={performSearch}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-[#e63946] cursor-pointer bg-transparent border-none"
                aria-label="Rechercher"
            >
                <i className="pi pi-search text-lg" />
            </button>
        </div>
    );
};

export default SearchBar;