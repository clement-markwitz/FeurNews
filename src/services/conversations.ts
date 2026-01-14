import type { ConversationData } from "../types";
import { API_URL } from "../utils/constant";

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
 * Create or get a conversation between two users
 * @param userId1 The id of the first user
 * @param userId2 The id of the second user
 * @returns {Promise<ConversationData>} The conversation
 */
export const createOrGetConversation = async (userId1: string, userId2: string): Promise<ConversationData> => {
    const token = localStorage.getItem('authToken');
    if (!token) throw new Error("Non connecté");

    const res = await fetch(`${API_URL}/messages/conversations?userId1=${userId1}&userId2=${userId2}`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok) {
        throw new Error("Impossible de créer la conversation");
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

/**
 * Get a conversation by its id
 *
 * @param conversationId - The id of the conversation
 * @returns {Promise<ConversationData>} The conversation data
 * @throws {Error} If the conversation cannot be loaded
 */
export const getConversation = async (conversationId: string): Promise<ConversationData> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/messages/conversations/${conversationId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error("Impossible de charger la conversation");
    return res.json();
};

/**
 * Send a message to a conversation
 *
 * @param conversationId - The id of the conversation
 * @param text - The text of the message
 * @param userId - The id of the user sending the message (optional)
 * @returns {Promise<void>} void
 * @throws {Error} If the message cannot be sent
 */
export const sendMessage = async (conversationId: string, text: string, userId?: string | null): Promise<void> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/messages/conversations/${conversationId}/messages?fromUserId=${userId}&text=${encodeURIComponent(text)}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) {
        throw new Error("Impossible d'envoyer un message a la conversation");}
    return res.json();
}

/**
 * Get a conversation between two users
 *
 * @param userId1 - The id of the first user
 * @param userId2 - The id of the second user
 * @returns {Promise<ConversationData | null>} The conversation data or null if not found
 * @throws {Error} If the conversation cannot be retrieved
 */
export const getConversationBetween = async (userId1: string | undefined, userId2: string): Promise<ConversationData | null> => {
    const token = localStorage.getItem('authToken');
    const res = await fetch(`${API_URL}/messages/conversations/between?userId1=${userId1}&userId2=${userId2}`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}`}
    });
    if (res.status === 404) {
        return null;
    }
    if (!res.ok) {
        throw new Error("Impossible de recuperer la conversation");
    }
    return res.json();
}

/**
 * Create a conversation between two users
 *
 * @param userId1 - The id of the first user
 * @param userId2 - The id of the second user
 * @returns {Promise<ConversationData>} The created conversation data
 * @throws {Error} If the conversation cannot be created
 */
export const createConversation = async (userId1: string | undefined, userId2: string | undefined): Promise<ConversationData> => {
    const token = localStorage.getItem('authToken');

    const res = await fetch(`${API_URL}/messages/conversations?userId1=${userId1}&userId2=${userId2}`, {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!res.ok) {
        throw new Error("Impossible de créer ou récupérer la conversation");
    }
    return res.json();
}
