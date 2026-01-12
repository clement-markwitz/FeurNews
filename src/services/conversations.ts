import type { ConversationData } from "../types";
import { API_URL } from "../utils/constant";

// Conversations / Messages

/**
 * Get the conversations of a user
 * @param userId The id of the user
 * @returns {Promise<ConversationData[]>} The conversations of the user
 * @throws {Error} If the user is not logged in
 */
export const getConversations = async (userId: string): Promise<ConversationData[]> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté");

    const res = await fetch(`${API_URL}/messages/conversations/user/${userId}`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok) {
        throw new Error("Impossible de récupérer les conversations");
    }
    return res.json();
}

/**
 * Delete a conversation
 * @param conversationId The id of the conversation
 * @returns {Promise<void>} void
 * @throws {Error} If the user is not logged in
 */
export const deleteConversation = async (conversationId: string): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté");

    const res = await fetch(`${API_URL}/messages/conversations/${conversationId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok) {
        throw new Error("Impossible de supprimer la conversation");
    }
}
