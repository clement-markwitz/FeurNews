/**
 * Represent a user
 */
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

// === Interface / Types for the users information ===

/**
 * Represent the address of a user
 */
export interface AdressData {
    city?: string;
    country?: string;
    zip?: string;
}

/**
 * Represent the role of a user
 */
export type Role = 'ROLE_ADMIN' | 'ROLE_MODERATOR' | 'ROLE_USER'