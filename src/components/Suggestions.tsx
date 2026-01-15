import {type JSX, useEffect, useState} from 'react';
import { Avatar } from 'primereact/avatar';
import { Button } from 'primereact/button';
import { useNavigate } from 'react-router';
import { followUser, getMe, getUserRandom, getBlockedUsers, getAbonnement } from '../services';
import type { UserData } from '../types';

/**
 * A component that displays user suggestions to follow.
 *
 * @returns {JSX.Element} The Suggestions component.
 */
const Suggestions = (): JSX.Element=> {
    const navigate = useNavigate();
    const [suggestions, setSuggestions] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [recs, blockedUsers, me] = await Promise.all([
                    getUserRandom(),
                    getBlockedUsers().catch(() => []),
                    getMe().catch(() => null)
                ]);

                const candidates = recs.filter(u => {
                    const isMe = me && me.userId === u.userId;
                    const isBlocked = blockedUsers.some(blocked => blocked.userId === u.userId);
                    return !isMe && !isBlocked;
                });

                const candidatescheck = candidates.slice(0, 10);

                const validSuggestions = await Promise.all(
                    candidatescheck.map(async (u) => {
                        try {
                            const followers = await getAbonnement(u.userId);
                            const amIFollowing = followers && me && followers.some(f => f.userId === me.userId);
                            return amIFollowing ? null : u;
                        } catch (e) {
                            console.error("Erreur lors de la vérification des abonnements", e);
                        }
                    })
                );

                setSuggestions(validSuggestions.filter((u): u is UserData => u !== null).slice(0, 3));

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

    if (loading) return (
        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl animate-pulse h-40 border border-gray-100 dark:border-gray-700"></div>
    );

    if (suggestions.length === 0) {
        return (
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-6 text-center border border-gray-100 dark:border-gray-700 transition-colors">
                <i className="pi pi-users text-2xl text-gray-300 dark:text-gray-600 mb-2"></i>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Aucune suggestion pour le moment.</p>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 sticky top-20 border border-gray-100 dark:border-gray-700 transition-colors">
            <h2 className="font-bold text-lg mb-4 text-black dark:text-white">Vous pourriez aimer</h2>
            <div className="flex flex-col gap-4">
                {suggestions.map((user) => (
                    <div key={user.userId} className="flex items-center justify-between">
                        <div
                            className="flex items-center gap-2 cursor-pointer group min-w-0"
                            onClick={() => navigate(`/${user.userId}`)}
                        >
                            <Avatar
                                image={user.avatarUrl}
                                label={!user.avatarUrl ? user.username.charAt(0).toUpperCase() : undefined}
                                shape="circle"
                                className="flex-shrink-0 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200"
                            />
                            <div className="flex flex-col overflow-hidden">
                                <span className="font-bold text-sm truncate group-hover:underline text-black dark:text-white">
                                    {user.name}
                                </span>
                                <span className="text-gray-500 dark:text-gray-400 text-xs truncate">
                                    @{user.username}
                                </span>
                            </div>
                        </div>
                        <Button
                            icon="pi pi-user-plus"
                            rounded
                            text
                            size="small"
                            className="text-black dark:text-white hover:bg-gray-200 dark:hover:bg-gray-700 w-8 h-8 !p-0"
                            onClick={() => handleFollow(user)}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Suggestions;