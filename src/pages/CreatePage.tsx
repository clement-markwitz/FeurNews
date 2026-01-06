
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { createPage } from '../services/api';
import type { CreatePageData } from '../types/api';

export default function CreatePage() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        theme: '',
        image: ''
    });


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // Auto-fill required fields that are hidden from user
            const payload: CreatePageData = {
                name: formData.theme, // Use theme as name
                description: `Communauté sur le thème ${formData.theme}`, // Default description
                theme: formData.theme,
                image: formData.image?.trim() || undefined
            };

            await createPage(payload);
            navigate('/pages');
        } catch (err: any) {
            setError(err.message || 'Une erreur est survenue lors de la création de la communauté');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto p-4">
            <div className="mb-6">
                <Button
                    icon="pi pi-arrow-left"
                    text
                    className="mb-4 pl-0 text-gray-600 hover:bg-transparent hover:text-black"
                    onClick={() => navigate('/pages')}
                    label="Retour"
                />
                <h1 className="text-3xl font-bold text-black mb-2">Créer une communauté</h1>
                <p className="text-gray-500">Rassemblez des gens autour d'une passion commune.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                {error && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-lg flex items-center gap-2">
                        <i className="pi pi-exclamation-circle"></i>
                        {error}
                    </div>
                )}

                <div className="flex flex-col gap-2">
                    <label htmlFor="theme" className="font-semibold text-gray-700">Thème</label>
                    <InputText
                        id="theme"
                        value={formData.theme}
                        onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                        placeholder="Ex: Cuisine, Sport, Cinéma..."
                        className="w-full p-3 border-gray-200 rounded-xl focus:ring-primary"
                        required
                        autoFocus
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <label htmlFor="image" className="font-semibold text-gray-700">URL de l'image (optionnel)</label>
                    <InputText
                        id="image"
                        value={formData.image}
                        onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                        placeholder="https://example.com/image.jpg"
                        className="w-full p-3 border-gray-200 rounded-xl focus:ring-primary"
                    />
                    <small className="text-gray-400">Une belle image attire plus de membres !</small>
                </div>

                <div className="pt-4">
                    <Button
                        label={loading ? "Création en cours..." : "Créer la communauté"}
                        icon={loading ? "pi pi-spin pi-spinner" : "pi pi-check"}
                        className="w-full py-3 font-bold text-white border-none rounded-full bg-gradient-to-r from-[#e63946] to-[#fca311] hover:opacity-90 transition-all shadow-md"
                        type="submit"
                        disabled={loading}
                    />
                </div>
            </form>
        </div>
    );
}
