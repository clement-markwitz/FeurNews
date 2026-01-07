
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { getPage, joinPage, leavePage } from '../services/api';
import type { PageData } from '../types/api';

export default function PageDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [page, setPage] = useState<PageData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchPage = async () => {
        if (!id) return;
        try {
            setLoading(true);
            const data = await getPage(Number(id));
            setPage(data);
        } catch (err: any) {
            setError(err.message || 'Impossible de charger la page');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPage();
    }, [id]);

    const handleJoinLeave = async () => {
        if (!page || !page.id) return;
        try {
            if (page.joined) {
                await leavePage(page.id);
            } else {
                await joinPage(page.id);
            }
            fetchPage(); // Reload to update status
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) return <div className="p-8 text-center">Chargement...</div>;
    if (error) return <div className="p-8 text-center text-red-500">{error}</div>;
    if (!page) return <div className="p-8 text-center">Page introuvable</div>;

    const imageUrl = page.image || (Array.isArray(page.images) && page.images.length > 0 ? page.images[0] : null);

    return (
        <div className="min-h-screen bg-white pb-20">
            <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md p-4 flex items-center gap-4 border-b border-gray-100">
                <Button
                    icon="pi pi-arrow-left"
                    text
                    rounded
                    onClick={() => navigate('/pages')}
                    className="text-black"
                />
                <h1 className="text-xl font-bold capitalize">{page.theme || 'Communauté'}</h1>
            </div>

            <div className="relative h-48 bg-gradient-to-r from-orange-100 to-amber-50">
                {imageUrl && (
                    <img
                        src={imageUrl}
                        alt={page.theme}
                        className="w-full h-full object-cover opacity-80"
                    />
                )}
                <div className="absolute -bottom-10 left-4">
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={page.theme}
                            className="w-24 h-24 rounded-full border-4 border-white object-cover shadow-md"
                        />
                    ) : (
                        <Avatar
                            label={(page.theme || '?').charAt(0).toUpperCase()}
                            size="xlarge"
                            shape="circle"
                            className="w-24 h-24 border-4 border-white bg-gradient-to-br from-primary to-orange-400 text-white text-3xl"
                        />
                    )}
                </div>
            </div>

            <div className="mt-12 px-4">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h2 className="text-2xl font-bold capitalize">{page.theme || 'Sans nom'}</h2>
                        <p className="text-gray-500">{page.membersCount || 0} membres</p>
                    </div>
                    {page.id && (
                        <Button
                            label={page.joined ? "Membre" : "Rejoindre"}
                            icon={page.joined ? "pi pi-check" : "pi pi-plus"}
                            severity={page.joined ? "secondary" : undefined}
                            className={!page.joined ? "bg-black border-none" : ""}
                            rounded
                            onClick={handleJoinLeave}
                        />
                    )}
                </div>

                <div className="prose max-w-none text-gray-700">
                    <p>{page.description || "Bienvenue dans cette communauté !"}</p>
                </div>

                <div className="mt-8 border-t border-gray-100 pt-8 text-center text-gray-400">
                    <p>Les posts de cette communauté apparaîtront ici.</p>
                </div>
            </div>
        </div>
    );
}
