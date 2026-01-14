import type { CreatePageData, PageData } from "../types";
import { API_URL } from "../utils/constant";

/**
 * Search pages by theme
 * @param theme The theme to search
 * @returns {Promise<PageData[]>} The pages that match the theme
 * @throws {Error} If the user is not logged in
 */
export const searchPages = async (theme: string): Promise<PageData[]> => {
    const token = localStorage.getItem('authToken');
    const encodedQuery = encodeURIComponent(theme);
    const res = await fetch(`${API_URL}/pages/search?query=${encodedQuery}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

/**
 * Create a page
 * @param pageData The page data to create
 * @returns {Promise<PageData>} The created page
 * @throws {Error} If the user is not logged in
 */
export const createPage = async (pageData: CreatePageData): Promise<PageData> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/pages`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(pageData)
    });

    if (!res.ok) {
        let message = `Erreur HTTP : ${res.status}`;
        try {
            const json = await res.json();
            if (json.message) message = json.message;
            else if (json.details) {
                message = Object.entries(json.details)
                    .map(([key, value]) => `${key}: ${value}`)
                    .join(', ');
            }
        } catch (e) {
            console.error("Une erreur est survenue lors de la creation de la page", e);
        }

        throw new Error(message);
    }

    return res.json();
}

/**
 * Get a page
 * @param pageId The id of the page
 * @returns {Promise<PageData>} The page
 * @throws {Error} If the user is not logged in
 */
export const getPage = async (pageId: string): Promise<PageData> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/pages/${pageId}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

/**
 * Get all pages
 * @returns {Promise<PageData[]>} The pages
 * @throws {Error} If the user is not logged in
 */
export const getPages = async (): Promise<PageData[]> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/pages`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data;
}

/**
 * Check if a user is a member of a page
 * @param pageId The id of the page
 * @param userId The id of the user
 * @returns {Promise<boolean>} True if the user is a member of the page, false otherwise
 * @throws {Error} If the user is not logged in
 */
export const isUserMemberOfPage = async (pageId: string, userId: string): Promise<boolean> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/pages/${pageId}/is-member/${userId}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

/**
 * Join a page
 * @param pageId The id of the page
 * @param userId The id of the user
 * @returns {Promise<PageData>} The page
 * @throws {Error} If the user is not logged in
 */
export const joinPage = async (pageId: string, userId: string): Promise<PageData> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/pages/${pageId}/users/${userId}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data;
}

/**
 * Get the members of a page
 * @param pageId The id of the page
 * @returns {Promise<string[]>} The members of the page
 * @throws {Error} If the user is not logged in
 */
export const getPageMembers = async (pageId: string): Promise<string[]> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/pages/${pageId}/users`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data;
}

/**
 * Update a page
 * @param pageId The id of the page
 * @param pageData The page data to update
 * @returns {Promise<PageData>} The updated page
 * @throws {Error} If the user is not logged in
 */
export const updatePage = async (pageId: string, pageData: Partial<PageData>): Promise<PageData> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/pages/${pageId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(pageData)
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

/**
 * Delete a page
 * @param pageId The id of the page
 * @throws {Error} If the user is not logged in
 */
export const deletePage = async (pageId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/pages/${pageId}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
};

/**
 * Kick a member from a page
 * @param pageId The id of the page
 * @param userId The id of the user
 * @throws {Error} If the user is not logged in
 */
export const kickMemberFromPage = async (pageId: string, userId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/pages/${pageId}/users/${userId}`, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

/**
 * Get my followed pages
 *
 * @returns {Promise<PageData[]>} The followed pages
 * @throws {Error} If the user is not logged in
 */
export const getMyFollowedPages = async (): Promise<PageData[]> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non authentifié");

    const res = await fetch(`${API_URL}/users/me/pages`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });

    if (!res.ok) throw new Error(`Erreur lors de la récupération des pages (${res.status})`);
    return res.json();
}