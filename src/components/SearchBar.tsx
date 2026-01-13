import React, { useState } from "react";
import { AutoComplete, type AutoCompleteCompleteEvent } from "primereact/autocomplete";
import { useNavigate, Link } from "react-router";
import { searchUsers } from "../services";
import type { UserData } from "../types";

const SearchBar: React.FC = () => {

    const [value, setValue] = useState<string | UserData>("");
    const [items, setItems] = useState<UserData[]>([]);
    const [darkMode, setDarkMode] = useState(false);
    const navigate = useNavigate();

    const toggleDarkMode = () => {
        setDarkMode(!darkMode);
        document.documentElement.classList.toggle('dark');
    };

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
        <div className="flex items-center gap-3 w-full max-w-lg">
            <div className="flex-1 bg-white rounded-full relative group shadow-sm">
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

            {/* Toggle Dark Mode */}
            <button
                onClick={toggleDarkMode}
                className="relative flex items-center w-14 h-7 rounded-full p-1 cursor-pointer transition-all duration-300 hover:scale-105 shrink-0"
                style={{
                    background: darkMode
                        ? 'linear-gradient(90deg, #1d3557 0%, #457b9d 100%)'
                        : 'linear-gradient(90deg, #e63946 0%, #fca311 100%)'
                }}
                aria-label="Toggle dark mode"
            >
                <div
                    className={`w-5 h-5 rounded-full bg-white shadow-md transition-all duration-300 flex items-center justify-center ${darkMode ? 'translate-x-7' : 'translate-x-0'
                        }`}
                >
                    <i className={`pi ${darkMode ? 'pi-moon' : 'pi-sun'} text-xs ${darkMode ? 'text-[#1d3557]' : 'text-[#e63946]'}`}></i>
                </div>
            </button>
        </div>
    );
};

export default SearchBar;