import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { createPage } from '../services';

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
        <div className="p-4 max-w-lg mx-auto min-h-screen bg-white">
            <div className="flex items-center gap-2 mb-8">
                <Button
                    icon="pi pi-arrow-left"
                    text
                    rounded
                    className="text-black"
                    onClick={() => navigate('/pages')}
                />
                <h1 className="text-2xl font-bold">Nouvelle communauté</h1>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                    <label htmlFor="theme" className="font-semibold text-gray-700">
                        Thème
                    </label>
                    <InputText
                        id="theme"
                        value={theme}
                        onChange={(e) => setTheme(e.target.value)}
                        placeholder="Ex: Jeux Vidéo, Cuisine, Voyage..."
                        className="p-3 w-full"
                        autoFocus
                    />
                    <small className="text-gray-500">
                        C'est le sujet principal de votre communauté.
                    </small>
                </div>

                <Button
                    label="Créer la communauté"
                    icon="pi pi-check"
                    loading={loading}
                    className="bg-black border-none hover:bg-zinc-800 w-full p-3 font-bold"
                    disabled={!theme}
                />
            </form>
        </div>
    );
}