
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import type { PageData } from '../types/api';
import { getPages, joinPage, leavePage } from '../services/api';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';

export default function PageList() {
    const navigate = useNavigate();
    const [pages, setPages] = useState<PageData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchPages = async () => {
        try {
            setLoading(true);
            const data = await getPages();
            setPages(data);
        } catch (err: any) {
            setError(err.message || 'Failed to fetch pages');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPages();
    }, []);

    // DEBUG: Monitor data structure
    useEffect(() => {
        if (pages.length > 0) {
            console.log("🔍 DEBUG - Structure des pages reçues:", pages);
            console.log("🔍 DEBUG - Premier élément:", pages[0]);
            console.log("🔍 DEBUG - Type images:", typeof pages[0].images, Array.isArray(pages[0].images));
        }
    }, [pages]);

    const handleJoinLeave = async (pageId: number | undefined, joined: boolean | undefined) => {
        if (!pageId) return;
        try {
            if (joined) {
                await leavePage(pageId);
            } else {
                await joinPage(pageId);
            }
            fetchPages();
        } catch (err: any) {
            console.error('Failed to update page status', err);
        }
    };

    if (loading) return <div className="p-4">Chargement...</div>;
    if (error) return <div className="p-4 text-red-500">Erreur: {error}</div>;

    return (
        <div>
            <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md p-4 border-b border-gray-100 flex justify-between items-center">
                <h2 className="text-xl font-bold text-black">Communautés</h2>
                <Button
                    icon="pi pi-plus"
                    label="Créer"
                    rounded
                    size="small"
                    className="bg-black border-none hover:bg-zinc-800 text-white font-bold"
                    onClick={() => navigate('/pages/create')}
                />
            </div>

            <div className="p-4 border-b border-gray-100">
                <h1 className="text-2xl font-bold mb-1">Explorez vos passions</h1>
                <p className="text-gray-500">Rejoignez des communautés qui vous ressemblent 🚀</p>
            </div>

            <div>
                {pages.length === 0 ? (
                    <div className="text-center py-10">
                        <i className="pi pi-compass text-4xl text-gray-300 mb-4"></i>
                        <p className="text-gray-500 font-medium">Aucune communauté pour le moment.</p>
                        <p className="text-sm text-gray-400">Reviens plus tard !</p>
                    </div>
                ) : (
                    pages.map((page, index) => (
                        <div
                            key={page.id || index}
                            className="p-4 border-b border-gray-100 hover:bg-gray-50 transition cursor-pointer"
                            onClick={() => {
                                console.log("Click on page:", page);
                                if (page.id) {
                                    navigate(`/pages/${page.id}`);
                                } else {
                                    alert("Impossible d'ouvrir cette page : l'ID est manquant dans les données serveur.");
                                }
                            }}
                        >
                            <div className="flex gap-4 items-center">
                                <div className="flex-shrink-0">
                                    {(() => {
                                        // Debug image choice
                                        const imgFromField = page.image;
                                        const imgFromArray = Array.isArray(page.images) && page.images.length > 0 ? page.images[0] : null;
                                        const imageUrl = imgFromField || imgFromArray;

                                        return imageUrl ? (
                                            <img
                                                src={imageUrl}
                                                alt={page.theme || 'Communauté'}
                                                className="w-12 h-12 rounded-full object-cover"
                                                onError={(e) => {
                                                    // Fallback if image fails to load
                                                    e.currentTarget.style.display = 'none';
                                                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                                }}
                                            />
                                        ) : (
                                            <Avatar
                                                label={(page.theme || '?').charAt(0).toUpperCase()}
                                                size="large"
                                                shape="circle"
                                                className="bg-gradient-to-br from-primary to-orange-400 text-white"
                                            />
                                        );
                                    })()}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-center">
                                        <h3 className="font-bold text-black text-lg capitalize">
                                            {page.theme || 'Thème inconnu'}
                                        </h3>
                                        {page.id && (
                                            <Button
                                                label={page.joined ? "Quitter" : "Rejoindre"}
                                                severity={page.joined ? "danger" : undefined}
                                                outlined={page.joined}
                                                rounded
                                                size="small"
                                                onClick={(e) => {
                                                    e.stopPropagation(); // Prevent navigation when clicking button
                                                    handleJoinLeave(page.id, page.joined)
                                                }}
                                                className={!page.joined ? "bg-black border-none hover:bg-zinc-800" : ""}
                                            />
                                        )}
                                    </div>
                                    <p className="text-gray-500 text-sm">
                                        {page.membersCount ? `${page.membersCount} membres` : 'Nouveau'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
