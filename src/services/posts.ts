import type { NoteDTO, PostData, PostsData, PostWithNotes } from "../types";
import { API_URL } from "../utils/constant";

/**
 * Get all posts
 * @returns {Promise<PostsData>} The posts
 * @throws {Error} If the user is not logged in
 */
export const getPosts = async (pageId?: string): Promise<PostsData> => {
    const token = localStorage.getItem('authToken');

    if (!token) throw new Error('No auth token found');

    let url = `${API_URL}/posts`;
    if (pageId) {
        url += `?pageId=${pageId}`;
    }

    const res = await fetch(url, {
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
 * Get posts by user
 *
 * @param id The id of the user
 * @returns {Promise<PostData[]>} The posts of the user
 * @throws {Error} If the user is not logged in
 */
export const getPostByUser = async (id: string): Promise<PostData[]> => {
    const postData: PostData[] = await getPosts();
    return postData.filter(post => post.userId === id);
}

/**
 * Create a post
 *
 * @param postData The post data to create
 * @param token The token of the user
 * @returns {Promise<PostData>} The created post
 * @throws {Error} If the user is not logged in
 */
export const createPost = async (postData: PostData, token: string | null) => {
    if (!token) throw new Error("Non authentifié");

    const res = await fetch(`${API_URL}/posts`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(postData)
    });

    if (!res.ok) {
        throw new Error(`Erreur lors de la création du post (${res.status})`);
    }

    return res.json();
};

/**
 * Search posts
 *
 * @param query The query to search
 * @returns {Promise<PostData[]>} The posts that match the query
 * @throws {Error} If the user is not logged in
 */
export const searchPosts = async (query: string): Promise<PostData[]> => {
    const token = localStorage.getItem('authToken');
    const encodedQuery = encodeURIComponent(query);
    const res = await fetch(`${API_URL}/posts/search?query=${encodedQuery}`, {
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
 * Get a post with its notes
 *
 * @param postId The id of the post
 * @returns {Promise<PostWithNotes>} The post with its notes
 * @throws {Error} If the user is not logged in
 */
export const getPostWithNotes = async (postId: string): Promise<PostWithNotes> => {
    const token = localStorage.getItem('authToken');

    const res = await fetch(`${API_URL}/posts/${postId}/all-notes`, {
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
 * Create a note
 *
 * @param postId The id of the post
 * @param comment The comment of the note
 * @param score The score of the note
 * @returns {Promise<NoteDTO>} The created note
 * @throws {Error} If the user is not logged in
 */
export const createNote = async (postId: string, comment: string, score: number = 5): Promise<NoteDTO> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}/notes`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ comment, score })
    });

    if (!res.ok) throw new Error(`Erreur lors de l'envoi du commentaire: ${res.status}`);
    return res.json();
}

/**
 * Delete a note
 *
 * @param postId The id of the post
 * @param noteId The id of the note
 * @returns {Promise<void>}
 * @throws {Error} If the user is not logged in or authorized
 */
export const deleteNote = async (postId: string, noteId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');

    const res = await fetch(`${API_URL}/posts/${postId}/notes/${noteId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok) {
        throw new Error(`Erreur lors de la suppression du commentaire: ${res.status}`);
    }
};

/**
 * Update a note
 *
 * @param postId The id of the post
 * @param noteId The id of the note
 * @param comment The updated comment
 * @param score The updated score (1-5)
 * @returns {Promise<NoteDTO>} The updated note
 * @throws {Error} If the user is not logged in or authorized
 */
export const updateNote = async (postId: string, noteId: string, comment: string, score: number): Promise<NoteDTO> => {
    const token = localStorage.getItem('authToken');

    const res = await fetch(`${API_URL}/posts/${postId}/notes/${noteId}`, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ comment, score })
    });

    if (!res.ok) {
        throw new Error(`Erreur lors de la modification du commentaire: ${res.status}`);
    }

    return res.json();
};

/**
 * Get the average rating of a post
 *
 * @param postId The id of the post
 * @returns {Promise<number>} The average rating of the post
 * @throws {Error} If the user is not logged in
 */
export const getAverageRating = async (postId: string): Promise<number> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}/notes/average`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });
    if (!res.ok) return 0;
    const data = await res.json();
    return data.averageScore ?? 0;
}

/**
 * Get the comment count of a post
 *
 * @param postId The id of the post
 * @returns {Promise<number>} The comment count of the post
 * @throws {Error} If the user is not logged in
 */
export const getCommentCount = async (postId: string): Promise<number> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}/notes`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!res.ok) return 0;
    const data = await res.json();
    return Array.isArray(data) ? data.filter((note: NoteDTO) => note.comment && note.comment.trim() !== "").length : 0;
}

/**
 * Get the user note of a post
 *
 * @param postId The id of the post
 * @param userId The id of the user
 * @returns {Promise<NoteDTO | null>} The user note of the post
 * @throws {Error} If the user is not logged in
 */
export const getUserNote = async (postId: string, userId: string): Promise<NoteDTO | null> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}/notes/user/${userId}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (res.status === 404) {
        return null;
    }

    if (!res.ok) return null;
    return res.json();
}

/**
 * Update a post
 *
 * @param postId - The id of the post
 * @param data - The post data to update
 * @returns {Promise<PostData>} The updated post
 * @throws {Error} If the user is not logged in
 */
export const updatePost = async (postId: string, data: Partial<PostData>): Promise<PostData> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });

    if (!res.ok) throw new Error("Erreur modification post");
    return res.json();
};

/**
 * Delete a post
 *
 * @param postId - The id of the post
 * @returns {Promise<void>} - void
 * @throws {Error} If the user is not logged in
 */
export const deletePost = async (postId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/${postId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!res.ok) throw new Error("Erreur suppression post");
};

/**
 * Get liked posts by user
 *
 * @param userId - The id of the user
 * @returns {Promise<PostData[]>} The liked posts by the user
 * @throws {Error} If the user is not logged in
 */
export const getLikedPostsByUser = async (userId: string): Promise<PostData[]> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/posts/user/${userId}/liked`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}