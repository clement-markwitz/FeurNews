
export interface AuthResponse {
    banned: boolean;
    response: string;
    expiresIn: string;
    username: string;
}

export interface RegisterData {
    name: string;
    password: string;
    mail: string;
    username: string;
    birth_date: string;
}

export interface AdressData {
    city?: string;
    country?: string;
    zip?: string;
}

export type Role = 'ROLE_ADMIN' | 'ROLE_MODERATOR' | 'ROLE_USER'

export interface UserData {
    userId: string;
    username: string;
    name: string;
    avatarUrl?: string;
    mail?: string;
    address?: AdressData;
    bio?: string;
    birthDate?: string;
    role?: Role;
    postIds?: string[];
}

export interface PostData {
    text: string;
    theme: string;
    images?: string[];
    likedBy?: string[];
    userId?: string;
}

export interface PageData {
    id?: number;
    name?: string;
    description?: string;
    image?: string;
    images?: any;
    theme?: string;
    joined?: boolean;
    membersCount?: number;
}

export interface LoginData {
    username: string;
    password: string;
}

export type PostsData = PostData[];

export interface CreatePageData {
    name: string;
    description: string;
    image?: string;
    theme: string;
}

export interface CreateConversationData {
    recipientUsername: string;
    recipientId?: string;
    message: string;
}

export interface Message {
    id: number;
    text: string;
    senderUsername: string;
    sentAt: string;
}

export interface Conversation {
    id: number;
    participant: string;
    lastMessage?: string;
    messages?: Message[];
}

export interface StatsData {
    nbUsers: number;
    nbPosts: number;
    nbPages: number;
    nbFollows: number;
    nbNotes: number;
    nbDms: number;
    nbComments: number;
}