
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

}

export interface LoginData {
    username: string;
    password: string;
}

export const register = async (userData: RegisterData | null) : Promise<string | undefined> => {
    const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(userData)
    });
    if(!res.ok){
        let message = `Erreur HTTP : ${res.status}`;
        try {
            const json = await res.json();
            if (json.message) message = json.message;
            else if (json.details) message = Object.values(json.details)[0] as string;
        } catch {}

        throw new Error(message);
    }
    const data : AuthResponse = await res.json();
    return data.response;
}
interface AddressData {
    zip?: string;
    city?: string;
    country?: string;
}
export interface UserData {
    userId: string;
    username: string;
    name: string;
    avatarUrl?: string;
    mail: string;
    address?: AddressData;
    bio?: string;
    birthDate?: string;
    role?: 'USER' | 'ADMIN' | 'MODERATOR';
}

export type PostsData = PostData[];