import type {AuthResponse, PostData, PostsData, RegisterData} from "../types/api.ts";
import type {LoginData} from "../types/api.ts";
import { API_URL } from "../utils/constant.ts";

export const getPosts = async (): Promise<PostsData> => {
    const token = localStorage.getItem('authToken');

    if(!token) throw new Error('No auth token found');

    const res = await fetch(`${API_URL}/posts`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

export const createPost = async (postData: PostData, token: string | null) => {
    if (!token) throw new Error("Non authentifié");

    const res = await fetch(`${API_URL}/posts`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(postData)
    });

    if (!res.ok) {
        throw new Error(`Erreur lors de la création du post (${res.status})`);
    }

    return res.json();
};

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
        } catch {
            // Nothing here
        }

        throw new Error(message);
    }
    const data : AuthResponse = await res.json();
    return data.response;
}

export const login = async (credentials: LoginData): Promise<string> => {
    const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials)
    });

    const data = await res.json();

    if (!res.ok) {
        if (res.status === 403 && data.banned) {
            throw new Error(`Compte banni : ${data.response}`);
        }
        throw new Error(data.message || "Nom d'utilisateur ou mot de passe incorrect");
    }

    return data.response;
};
