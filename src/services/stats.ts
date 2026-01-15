import type { StatsData } from "../types";
import { API_URL } from "../utils/constant";

/**
 * Fetch a specific stat
 * @param endpoint The endpoint to fetch
 * @param token The token of the user
 * @returns {Promise<number>} The stat
 * @throws {Error} If the user is not logged in
 */
const fetchStat = async (endpoint: string, token: string): Promise<number> => {
    const res = await fetch(`${API_URL}/stats/users/${endpoint}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    });

    if (!res.ok) {
        throw new Error(`Erreur lors de la récupération de ${endpoint}`);
    }

    const text = await res.text();
    return parseInt(text, 10);
};

/**
 * Get the age stats of users
 *
 * @param token The token of the user
 * @returns {Promise<{ plus18: number, plus25: number, plus40: number }>} The age stats of users
 * @throws {Error} If the user is not logged in
 */
export const getUserAgeStats = async (token: string) => {
    const [plus18, plus25, plus40] = await Promise.all([
        fetchStat("18_plus", token),
        fetchStat("25_plus", token),
        fetchStat("40_plus", token)
    ]);

    return { plus18, plus25, plus40 };
};

/**
 * Get the count of users under a specific age
 *
 * @param token - The token of the user
 * @param age - The age to filter users
 */
export const getUsersUnderAge = async (token: string, age: number): Promise<number> => {
    const res = await fetch(`${API_URL}/stats/users/younger/${age}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok) {
        throw new Error('Erreur lors de la récupération des stats âge');
    }

    return res.json();
};

/**
 * Get the count of likes of a post
 *
 * @param postId The id of the post
 * @returns {Promise<number>} The count of likes of the post
 * @throws {Error} If the user is not logged in
 */
export const getCountPost = async (postId: string) => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}/likes/count`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
    if (!res.ok) {
        throw new Error(`Erreur`);
    }
    return await res.json();
}

/**
 * Get the total count of users
 *
 * @param token The token of the user
 * @returns {Promise<number>} The total count of users
 * @throws {Error} If the user is not logged in
 */
export const getTotalUsers = async (token: string | null): Promise<number> => {
    if (!token) return 0;

    try {
        const response = await fetch(`${API_URL}/stats/total/users`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (response.ok) {
            const count = await response.json();
            return Number(count);
        } else {
            console.error("Erreur API stats user");
            return 0;
        }
    } catch (error) {
        console.error("Erreur réseau stats user", error);
        return 0;
    }
};

/**
 * Get the total count of posts
 *
 * @param token The token of the user
 * @returns {Promise<number>} The total count of posts
 * @throws {Error} If the user is not logged in
 */
export const getTotalPosts = async (token: string | null): Promise<number> => {
    if (!token) return 0;

    try {
        const response = await fetch(`${API_URL}/stats/total/posts`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            }
        })
        if (response.ok) {
            const count = await response.json();
            return Number(count);
        } else {
            console.error("Erreur API stats user");
            return 0;
        }
    } catch (error) {
        console.error(error);
        return 0;
    }
}

/**
 * Get all stats
 *
 * @param token The token of the user
 * @returns {Promise<StatsData | null>} The stats
 * @throws {Error} If the user is not logged in
 */
export const getAllStats = async (token: string | null): Promise<StatsData | null> => {
    if (!token) return null;

    try {
        const response = await fetch(`${API_URL}/stats/total/`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (response.ok) {
            return await response.json();
        } else {
            console.error("Erreur API stats global");
            return null;
        }
    } catch (error) {
        console.error("Erreur réseau stats", error);
        return null;
    }
}