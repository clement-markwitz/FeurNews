import {useNavigate} from "react-router";
import {useEffect, useState} from "react";
import type {PageData} from "../../types";
import {getPages} from "../../services";
import {Button} from "primereact/button";
import {Avatar} from "primereact/avatar";

/**
 * The pages component
 * @returns {JSX.Element} The pages component
 */
export default function Pages() {
    const navigate = useNavigate();
    const [pages, setPages] = useState<PageData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPages = async () => {
            try {
                const data = await getPages();
                setPages(data.reverse());
            } catch (error) {
                console.error("Erreur chargement pages:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchPages();
    }, []);

    if (loading) return <div className="p-4 text-center text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-900 min-h-screen">Chargement des communautés...</div>;

    return (
        <div className="pages-container w-full pb-20 min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">

            <div className="sticky top-0 z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center transition-colors">
                <h2 className="text-xl font-bold text-black dark:text-white">Communautés</h2>
                <Button
                    icon="pi pi-plus"
                    label="Créer"
                    rounded
                    size="small"
                    className="bg-black dark:bg-white border-none hover:bg-zinc-800 dark:hover:bg-gray-200 text-white dark:text-black font-bold"
                    onClick={() => navigate('/pages/create')}
                />
            </div>

            <div className="p-4 border-b border-gray-100 dark:border-gray-800">
                <h1 className="text-2xl font-bold mb-1 text-black dark:text-white">Explorez vos passions</h1>
                <p className="text-gray-500 dark:text-gray-400">Découvrez les thèmes disponibles 🚀</p>
            </div>

            <div>
                {pages.length === 0 ? (
                    <div className="text-center py-10">
                        <i className="pi pi-compass text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
                        <p className="text-gray-500 dark:text-gray-400 font-medium">Aucune communauté pour le moment.</p>
                        <Button
                            label="Créer la première !"
                            link
                            className="dark:text-orange-400"
                            onClick={() => navigate('/pages/create')}
                        />
                    </div>
                ) : (
                    pages.map((page) => (
                        <div
                            key={page.pageId}
                            className="p-4 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition cursor-pointer"
                            onClick={() => navigate(`/pages/${page.pageId}`)}
                        >
                            <div className="flex gap-4 items-center">
                                <div className="flex-shrink-0">
                                    {page.images && page.images.length > 0 ? (
                                        <img
                                            src={page.images[0]}
                                            alt={page.theme}
                                            className="w-12 h-12 rounded-full object-cover border border-gray-100 dark:border-gray-700"
                                            onError={(e) => {
                                                e.currentTarget.style.display = 'none';
                                                e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                            }}
                                        />
                                    ) : (
                                        <Avatar
                                            label={page.theme.charAt(0).toUpperCase()}
                                            size="large"
                                            shape="circle"
                                            className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white"
                                        />
                                    )}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-center">
                                        <h3 className="font-bold text-black dark:text-white text-lg capitalize">
                                            {page.theme}
                                        </h3>
                                        <i className="pi pi-chevron-right text-gray-300 dark:text-gray-600"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}