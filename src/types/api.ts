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

export interface PostData {
    text: string;
    theme: string;
    images?: string[];
    likedBy?: string[];
}
interface AddressDTO {
    street?: string;
    city?: string;
    country?: string;
}
export interface UserDTO {
    username: string;
    name: string;
    avatarUrl?: string;
    mail: string;
    address?: AddressDTO;
    bio?: string;
    birthDate?: string;
    role?: 'USER' | 'ADMIN' | 'MODERATOR';
}
export type PostsData = PostData[];