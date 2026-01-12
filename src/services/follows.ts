import type { UserData } from "../types";
import { API_URL } from "../utils/constant";

/**
 * Get the followers of a user
 * @param id The id of the user
 * @returns {Promise<UserData[] | null>} The followers of the user
 * @throws {Error} If the user is not logged in
 */
export const getAbonnement = async (id: string): Promise<UserData[] | null> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/users/${id}/followers`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

/**
 * Follow a user
 * @param userId The id of the user to follow
 * @throws {Error} If the user is not logged in
 */
export const followUser = async (userId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté");

    const res = await fetch(`${API_URL}/users/${userId}/followers`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok) {
        throw new Error("Impossible de s'abonner");
    }
};

/**
 * Unfollow a user
 * @param userId The id of the user to unfollow
 * @throws {Error} If the user is not logged in
 */
export const unfollowUser = async (userId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté")
    const res = await fetch(`${API_URL}/users/${userId}/unfollowers`, {
        method: 'POST',
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    })
    if (!res.ok) {
        throw new Error("Impossible de se désabonner");
    }
}