import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button } from 'primereact/button';
import { Avatar } from 'primereact/avatar';
import { Toast } from 'primereact/toast';
import { getPage, joinPage, getCurrentUserId } from '../services/api';
import type { PageData } from '../types/api';

export default function PageDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const toast = useRef<Toast>(null);
    const [page, setPage] = useState<PageData | null>(null);
    const [loading, setLoading] = useState(true);
    const [joining, setJoining] = useState(false);

    const currentUserId = getCurrentUserId();
    const isCreator = page?.userId && currentUserId ? page.userId === currentUserId : false;

    useEffect(() => {
        const fetchPageData = async () => {
            if (!id) return;
            try {
                setLoading(true);
                const data = await getPage(id);
                setPage(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchPageData();
    }, [id]);

    const handleJoin = async () => {
        if (!page) return;
        try {
            setJoining(true);
            await joinPage(page.pageId);
            toast.current?.show({
                severity: 'success',
                summary: 'Succès',
                detail: 'Bienvenue ! Vous avez rejoint la communauté.',
                life: 3000
            });
        } catch (error: any) {
            console.error(error);
            toast.current?.show({
                severity: 'error',
                summary: 'Erreur',
                detail: error.message || "Impossible de rejoindre.",
                life: 5000
            });
        } finally {
            setJoining(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Chargement...</div>;
    if (!page) return <div className="p-8 text-center text-gray-500">Page introuvable</div>;

    const imageUrl = page.images && page.images.length > 0 ? page.images[0] : null;

    return (
        <div className="min-h-screen bg-white pb-20">
            <Toast ref={toast} />
            <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-md p-4 flex items-center gap-4 border-b border-gray-100">
                <Button
                    icon="pi pi-arrow-left"
                    text
                    rounded
                    onClick={() => navigate('/pages')}
                    className="text-black"
                />
                <h1 className="text-xl font-bold capitalize">{page.theme}</h1>
            </div>

            <div className="relative h-48 bg-gradient-to-r from-indigo-100 to-purple-50">
                {imageUrl && (
                    <img
                        src={imageUrl}
                        alt={page.theme}
                        className="w-full h-full object-cover opacity-60"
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
                            label={page.theme.charAt(0).toUpperCase()}
                            size="xlarge"
                            shape="circle"
                            className="w-24 h-24 border-4 border-white bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-3xl"
                        />
                    )}
                </div>
            </div>

            <div className="mt-14 px-4">
                <div className="flex justify-between items-center mb-2">
                    <h2 className="text-2xl font-bold capitalize">{page.theme}</h2>

                    {isCreator ? (
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 text-orange-600 text-sm font-medium border border-orange-100">
                            <i className="pi pi-star-fill"></i>
                            Admin
                        </span>
                    ) : (
                        <Button
                            label="Rejoindre"
                            icon="pi pi-plus"
                            size="small"
                            rounded
                            loading={joining}
                            onClick={handleJoin}
                            className="bg-black border-none text-white hover:bg-zinc-800"
                        />
                    )}
                </div>

                <div className="mt-8 border-t border-gray-100 pt-8 text-center text-gray-400">
                    <i className="pi pi-comments text-3xl mb-2"></i>
                    <p>Le fil d'actualité de ce thème arrivera bientôt.</p>
                </div>
            </div>
        </div>
    );
}