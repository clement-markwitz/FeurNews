import type { UserData } from "../types";
import { API_URL } from "./../utils/constant";

// === Auth ===
/**
 * Get the current user id
 * @returns {string | null} The current user id
 * @throws {Error} If the user is not logged in
 */
export const getCurrentUserId = (): string | null => {
    const token = localStorage.getItem('authToken');

    if (!token) return null;
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.userId || payload.id || null;
    } catch (e) {
        return null;
    }
}

// === CRUD ===

/**
 * Delete a user
 * @param userId The id of the user
 * @throws {Error} If the user is not logged in
 */
export const deleteUser = async (userId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté");

    const res = await fetch(`${API_URL}/users/${userId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
        }
    });

    if (res.status === 403) {
        const currentId = getCurrentUserId();
        if (currentId === userId) {
            return;
        }
    }

    if (!res.ok) {
        throw new Error("Impossible de supprimer l'utilisateur");
    }
}


/**
 * Get a user
 * @param id The id of the user
 * @returns {Promise<UserData>} The user
 * @throws {Error} If the user is not logged in
 */
export const getUser = async (id: string | undefined): Promise<UserData> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/users/${id}`, {
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
};


/**
 * Update a user
 * @param userId The id of the user
 * @param data The data to update
 * @returns {Promise<UserData>} The updated user
 * @throws {Error} If the user is not logged in
 */
export const updateUser = async (userId: string, data: Partial<UserData>): Promise<UserData> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté");

    const res = await fetch(`${API_URL}/users/${userId}`, {
        method: 'PUT',
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });

    if (!res.ok) {
        throw new Error(`Erreur lors de la mise à jour (${res.status})`);
    }

    return res.json();
};


// === Search ===

/**
 * Search users by name
 * @param query The query to search
 * @returns {Promise<UserData[]>} The users found
 * @throws {Error} If the user is not logged in
 */
export const searchUsers = async (query: string): Promise<UserData[]> => {
    const token = localStorage.getItem('authToken');
    const encodedQuery = encodeURIComponent(query);
    const res = await fetch(`${API_URL}/users/search/by-name?name=${encodedQuery}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}


// === Ban / Unban ===

/**
 * Ban a user
 * @param userId The id of the user
 * @param reason The reason of the ban
 * @param durationHours The duration of the ban
 * @throws {Error} If the user is not logged in
 */
export const banUser = async (userId: string, reason: string, durationHours: number): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non authentifié");

    const res = await fetch(`${API_URL}/users/${userId}/ban`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ reason, durationHours })
    });

    if (!res.ok) {
        let message = `Erreur lors du bannissement (${res.status})`;
        try {
            const json = await res.json();
            if (json.message) message = json.message;
        } catch (e) { }
        throw new Error(message);
    }
};


/**
 * Unban a user
 * @param userId The id of the user
 * @throws {Error} If the user is not logged in
 */
export const unbanUser = async (userId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non authentifié");

    const res = await fetch(`${API_URL}/users/${userId}/unban`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    });

    if (!res.ok) {
        throw new Error(`Erreur lors du débannissement (${res.status})`);
    }
};

/**
 * List banned users
 * @returns {Promise<UserData[]>} The banned users
 * @throws {Error} If the user is not logged in
 */
export const getListBanUsers = async (): Promise<UserData[]> => {
    const token = localStorage.getItem('authToken');
    if (!token) return [];
    const res = await fetch(`${API_URL}/users/banned`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    if(!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}



// === Like / Unlike ===

/**
 * Check if the user liked a post
 * @param postId The id of the post
 * @returns {Promise<boolean>} True if the user liked the post, false otherwise
 * @throws {Error} If the user is not logged in
 */
export const checkUserLiked = async (postId: string): Promise<boolean> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}/likes/me`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) return false; // In case of error, we consider it not liked
    return res.json();
}

/**
 * Unlike a post
 * @param postId The id of the post
 * @throws {Error} If the user is not logged in
 */
export const unlikePost = async (postId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}/likes`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) throw new Error("Erreur lors du unlike");
}

/**
 * Like a post
 * @param postId The id of the post
 * @throws {Error} If the user is not logged in
 */
export const likePost = async (postId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}/likes`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) throw new Error("Erreur lors du like");
}

// === Blocked / Unblocked === 

/**
 * Block a user
 * @param userId The id of the user
 * @throws {Error} If the user is not logged in
 */
export const blockUser = async (userId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté");

    const res = await fetch(`${API_URL}/users/${userId}/block`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok) {
        throw new Error("Impossible de bloquer l'utilisateur");
    }
}

/**
 * Get the blocked users
 * @returns {Promise<UserData[]>} The blocked users
 * @throws {Error} If the user is not logged in
 */
export const getBlockedUsers = async (): Promise<UserData[]> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté");

    const res = await fetch(`${API_URL}/users/me/blocked`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok) {
        throw new Error("Impossible de récupérer les utilisateurs bloqués");
    }
    return res.json();
}

/**
 * Unblock a user
 * @param userId The id of the user
 * @throws {Error} If the user is not logged in
 */
export const unblockUser = async (userId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté");

    const res = await fetch(`${API_URL}/users/${userId}/unblock`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok) {
        throw new Error("Impossible de débloquer l'utilisateur");
    }
}


// === Recommendation ===

/**
 * Get the user recommendations
 * @param userId The id of the user
 * @returns {Promise<UserData[]>} The user recommendations
 * @throws {Error} If the user is not logged in
 */
export const getUserRecommendations = async (userId: string): Promise<UserData[]> => {
    const token = localStorage.getItem('authToken');

    const res = await fetch(`${API_URL}/users/recommendations/users/${userId}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
    });

    if (res.status === 404) {
        return [];
    }

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    return res.json();
}

/**
 * Get random users
 * @returns {Promise<UserData[]>} The random users
 * @throws {Error} If the user is not logged in
 */
export const getUserRandom = async (): Promise<UserData[]> => {
    const token = localStorage.getItem('authToken');

    const res = await fetch(`${API_URL}/users/random`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}