import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { createPage } from '../../services';

/**
 * The create page component
 * @returns {JSX.Element} The create page component
 */
export default function CreatePage() {
    const navigate = useNavigate();
    const [theme, setTheme] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!theme.trim()) return;

        try {
            setLoading(true);
            await createPage({ theme: theme, images: [] });
            navigate('/pages');
        } catch (error) {
            console.error("Erreur création", error);
            alert("Erreur lors de la création de la page");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-4 max-w-lg mx-auto min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">
            <div className="flex items-center gap-2 mb-8">
                <Button
                    icon="pi pi-arrow-left"
                    text
                    rounded
                    className="text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                    onClick={() => navigate('/pages')}
                />
                <h1 className="text-2xl font-bold text-black dark:text-white">Nouvelle communauté</h1>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                    <label htmlFor="theme" className="font-semibold text-gray-700 dark:text-gray-200">
                        Thème
                    </label>
                    <InputText
                        id="theme"
                        value={theme}
                        onChange={(e) => setTheme(e.target.value)}
                        placeholder="Ex: Jeux Vidéo, Cuisine, Voyage..."
                        className="p-3 w-full dark:bg-gray-800 dark:text-white dark:border-gray-700 dark:placeholder-gray-400"
                        autoFocus
                    />
                    <small className="text-gray-500 dark:text-gray-400">
                        C'est le sujet principal de votre communauté.
                    </small>
                </div>

                <Button
                    label="Créer la communauté"
                    icon="pi pi-check"
                    loading={loading}
                    className="bg-black border-none hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-gray-200 w-full p-3 font-bold"
                    disabled={!theme}
                />
            </form>
        </div>
    );
}