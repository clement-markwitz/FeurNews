/**
 * Represent a message
 */
export interface MessageData {
    messageId?: string;
    from: string;
    text: string;
    sentAt: string;
}

/**
 * Represent a conversation
 */
export interface ConversationData {
    dmId?: string;
    user_id_1: string;
    user_id_2: string;
    messages: MessageData[];
    updatedAt: string;
}