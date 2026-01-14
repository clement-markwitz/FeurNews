import React, { useEffect, useState } from "react";
import type { UserData } from "../../types";
import { getAbonnement } from "../../services";
import { ProgressSpinner } from "primereact/progressspinner";
import { Avatar } from "primereact/avatar";
import { useNavigate, useParams } from "react-router"; // Attention: react-router-dom
import { Button } from "primereact/button";
import GoBack from "../../components/GoBack.tsx";
import PageHeader from "../../components/PageHeader.tsx";

/**
 * The following page component
 * @returns {JSX.Element} The following page component
 */
const FollowingPage: React.FC = () => {
    const [following, setFollowing] = useState<UserData[] | null>(null);
    const [loading, setFollowLoading] = useState<boolean>(false);
    const navigate = useNavigate();
    const { id } = useParams();

    useEffect(() => {
        if (!id) return;
        const fetchData = async () => {
            setFollowLoading(true);
            try {
                const following = await getAbonnement(id);
                setFollowing(following);
            } catch (e) {
                console.error("Erreur chargement profil:", e);
            }
            setFollowLoading(false);
        }
        fetchData();
    }, [id])

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-white dark:bg-gray-900">
                <ProgressSpinner />
            </div>
        );
    }

    if (!following || following.length === 0) {
        return (
            <>
                {/*Utilisation du header*/}
            <div className="sticky top-14 sm:top-0 z-50 bg-white/85 dark:bg-gray-900/85 backdrop-blur-md px-4 py-2 flex items-center gap-4 border-b border-gray-100 dark:border-gray-800 transition-colors">
                <GoBack/>
            </div>
            <div className="p-8 text-center min-h-screen bg-white dark:bg-gray-900 transition-colors">
                <p className="text-xl font-bold text-black dark:text-white">C'est un peu vide ici.</p>
                <p className="text-gray-500 dark:text-gray-400">Cet utilisateur n'a pas encore d'abonnements.</p>
            </div>
            </>
        );
    }

    return (
        <div className="flex flex-col min-h-screen bg-white dark:bg-gray-900 transition-colors duration-300">

            <PageHeader>
                <div className="flex items-center gap-4">
                    <GoBack />
                    <div className="flex flex-col">
                        <span className="leading-tight m-0">Les abonnés</span>
                    </div>
                </div>
            </PageHeader>

            {/* Liste */}
            {following.map((user) => (
                <div
                    key={user.userId}
                    className="flex items-start gap-3 p-4 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 transition cursor-pointer"
                    onClick={() => navigate(`/${user.userId}`)}
                >
                    <Avatar
                        image={user.avatarUrl}
                        icon={!user.avatarUrl ? "pi pi-user" : undefined}
                        size="large"
                        shape="circle"
                        className="flex-shrink-0 bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-300 object-cover"
                        style={{ backgroundColor: !user.avatarUrl ? '#fc5522' : undefined, color: '#ffffff' }}
                        label={!user.avatarUrl ? user.username.charAt(0).toUpperCase() : undefined}
                    />

                    <div className="flex-1 min-w-0 flex flex-col">
                        <div className="flex justify-between items-start">
                            <div className="flex flex-col">
                                <span className="font-bold text-black dark:text-white text-[15px] hover:underline truncate">
                                    {user.name}
                                </span>
                                <span className="text-gray-500 dark:text-gray-400 text-[14px]">
                                    @{user.username}
                                </span>
                            </div>

                            <Button
                                label="Voir"
                                size="small"
                                className="!rounded-full !bg-black dark:!bg-white !text-white dark:!text-black !border-none !px-4 !py-1 !text-sm !font-bold hover:!opacity-80"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    navigate(`/${user.userId}`);
                                }}
                            />
                        </div>

                        {user.bio && (
                            <p className="text-gray-900 dark:text-gray-200 text-[14px] mt-1 whitespace-pre-wrap break-words line-clamp-2">
                                {user.bio}
                            </p>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}

export default FollowingPage;