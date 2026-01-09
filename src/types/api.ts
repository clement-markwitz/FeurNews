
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
    banned?: boolean;
    postIds?: string[];
}

export interface PostData {
    postId: string;
    text: string;
    theme: string;
    images?: string[];
    likedBy?: string[];
    userId?: string;
}

export interface NoteDTO {
    score: number;
    comment: string;
    createdAt?: string;
}

export interface PostWithNotes {
    text: string;
    theme: string;
    images: string[];
    notes: NoteDTO[];
}

export interface PageData {
    pageId: string;
    theme: string;
    images?: string[];
    userId?: string;
}

export interface CreatePageData {
    theme: string;
    images?: string[];
}

export interface LoginData {
    username: string;
    password: string;
}

export type PostsData = PostData[];

export interface CreatePageData {
    theme: string;
    images?: string[];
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

export interface MessageData {
    from: string;
    text: string;
    sentAt: string;
}

export interface ConversationData {
    id?: string;
    user_id_1: string;
    user_id_2: string;
    messages: MessageData[];
    updatedAt: string;
}