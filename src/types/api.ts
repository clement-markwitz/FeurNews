
import { API_URL } from "../utils/constant.ts";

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

export const register = async (userData: RegisterData | null): Promise<string | undefined> => {
    const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData)
    });
    if (!res.ok) {
        let message = `Erreur HTTP : ${res.status}`;
        try {
            const json = await res.json();
            if (json.message) message = json.message;
            else if (json.details) message = Object.values(json.details)[0] as string;
        } catch { }

        throw new Error(message);
    }
    const data: AuthResponse = await res.json();
    return data.response;
}

export type PostsData = PostData[];

export interface CreatePageData {
    name: string;
    description: string;
    image?: string;
    theme: string;
}