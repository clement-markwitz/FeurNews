import React, {useEffect, useState} from "react";
import type {UserData} from "../types/api.ts";
import {getAbonnement} from "../services/api.ts";
import {ProgressSpinner} from "primereact/progressspinner";
import {Avatar} from "primereact/avatar";
import {useNavigate, useParams} from "react-router";
import {Button} from "primereact/button";


const FollowingPage:React.FC = () => {
    const [following, setFollowing] = useState<UserData[] | null>(null);
    const [loading, setFollowLoading] = useState<boolean>(false);
    const navigate = useNavigate();
    const {id} = useParams();
    useEffect(() => {
        if (!id) return;
        const fetchData = async () => {
            setFollowLoading(true);
            try{
                const following =await getAbonnement(id);
                setFollowing(following);
            }catch(e){
                console.error("Erreur chargement profil:", e);
            }
            setFollowLoading(false);
        }
       fetchData();
    },[id])

    if (loading )  {
        return <div className="flex justify-center items-center h-screen"><ProgressSpinner /></div>;
    }
    if (!following || following.length === 0  ) {
        console.log(following);
        return (
            <div className="p-8 text-center">
                <p className="text-xl font-bold text-black">C'est un peu vide ici.</p>
                <p className="text-gray-500">Cet utilisateur n'a pas encore d'abonnements.</p>
            </div>
        );
    }
    console.log(following);
    return (
        <div className="flex flex-col">
            <div className="sticky top-0 z-50 bg-white/85 backdrop-blur-md px-4 py-2 flex items-center gap-4 border-b border-gray-100">
                <Button
                    icon="pi pi-arrow-left"
                    text
                    rounded
                    aria-label="Retour"
                    className="!text-black hover:!bg-gray-100 !w-9 !h-9"
                    onClick={() => { navigate(-1); }}
                />
                <div className="flex flex-col">
                    <span className="text-lg font-bold leading-tight m-0">les abonnés</span>
                </div>
            </div>
            {following.map((user) => (
                <div
                    key={user.userId}
                    className="flex items-start gap-3 p-4 border-b border-gray-100 hover:bg-gray-50 transition cursor-pointer"
                    onClick={() => navigate(`/${user.userId}`)} // Navigation vers le profil
                >
                    {/* Avatar */}
                    <Avatar
                        image={user.avatarUrl}
                        icon={!user.avatarUrl ? "pi pi-user" : undefined}
                        size="large"
                        shape="circle"
                        className="flex-shrink-0 bg-gray-200 text-gray-500 object-cover"
                        style={{ backgroundColor: !user.avatarUrl ? '#fc5522' : undefined, color: '#ffffff' }}
                        label={!user.avatarUrl ? user.username.charAt(0).toUpperCase() : undefined}
                    />

                    {/* Infos Utilisateur */}
                    <div className="flex-1 min-w-0 flex flex-col">
                        <div className="flex justify-between items-start">
                            <div className="flex flex-col">
                                <span className="font-bold text-black text-[15px] hover:underline truncate">
                                    {user.name}
                                </span>
                                <span className="text-gray-500 text-[14px]">
                                    @{user.username}
                                </span>
                            </div>

                            {/* Bouton Voir / Suivre (Décoratif pour l'instant) */}
                            <Button
                                label="Voir"
                                size="small"
                                className="!rounded-full !bg-black !text-white !border-none !px-4 !py-1 !text-sm !font-bold hover:!opacity-80"
                                onClick={(e) => {
                                    e.stopPropagation(); // Empêche le clic sur la ligne entière
                                    navigate(`/${user.userId}`);
                                }}
                            />
                        </div>

                        {/* Bio (optionnel) */}
                        {user.bio && (
                            <p className="text-gray-900 text-[14px] mt-1 whitespace-pre-wrap break-words line-clamp-2">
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