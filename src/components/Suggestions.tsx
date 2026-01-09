import { useEffect, useState } from 'react';
import { Avatar } from 'primereact/avatar';
import { Button } from 'primereact/button';
import { useNavigate } from 'react-router';
import { getUserRecommendations, followUser, getMe } from '../services/api';
import type { UserData } from '../types/api';

export default function Suggestions() {
    const navigate = useNavigate();
    const [suggestions, setSuggestions] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const me = await getMe();

                const recs = await getUserRecommendations(me.userId);

                setSuggestions(recs.slice(0, 3));
            } catch (error) {
                console.error("Impossible de charger les suggestions", error);
                setSuggestions([]);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleFollow = async (userToFollow: UserData) => {
        try {
            await followUser(userToFollow.userId);
            setSuggestions(prev => prev.filter(u => u.userId !== userToFollow.userId));
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) return <div className="p-4 bg-gray-50 rounded-xl animate-pulse h-40"></div>;

    if (suggestions.length === 0) {
        return (
            <div className="bg-gray-50 rounded-xl p-6 text-center border border-gray-100">
                <i className="pi pi-users text-2xl text-gray-300 mb-2"></i>
                <p className="text-gray-500 text-sm font-medium">Aucune suggestion pour le moment.</p>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 rounded-xl p-4 sticky top-20 border border-gray-100">
            <h2 className="font-bold text-lg mb-4 text-black">Vous pourriez aimer</h2>
            <div className="flex flex-col gap-4">
                {suggestions.map((user) => (
                    <div key={user.userId} className="flex items-center justify-between">
                        <div
                            className="flex items-center gap-2 cursor-pointer group min-w-0"
                            onClick={() => navigate(`/profile/${user.userId}`)}
                        >
                            <Avatar
                                image={user.avatarUrl}
                                label={!user.avatarUrl ? user.username.charAt(0).toUpperCase() : undefined}
                                shape="circle"
                                className="flex-shrink-0 bg-white border border-gray-200"
                            />
                            <div className="flex flex-col overflow-hidden">
                                <span className="font-bold text-sm truncate group-hover:underline text-black">
                                    {user.name}
                                </span>
                                <span className="text-gray-500 text-xs truncate">
                                    @{user.username}
                                </span>
                            </div>
                        </div>
                        <Button
                            icon="pi pi-user-plus"
                            rounded
                            text
                            size="small"
                            className="text-black hover:bg-gray-200 w-8 h-8 !p-0"
                            onClick={() => handleFollow(user)}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}