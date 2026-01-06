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

export type PostsData = PostData[];