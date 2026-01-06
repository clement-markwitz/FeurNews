import type { AuthResponse, PostsData, RegisterData, PageData, CreatePageData } from "../types/api.ts";
import type { LoginData } from "../types/api.ts";
import { API_URL } from "../utils/constant.ts";

// Helper to get the token
const getToken = () => localStorage.getItem('authToken');

export const getPages = async (): Promise<PageData[]> => {
    const token = getToken();
    const res = await fetch(`${API_URL}/pages`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    console.log('[DEBUG] getPages API response:', data);
    return data;
}

export const joinPage = async (pageId: number): Promise<void> => {
    const token = getToken();
    const res = await fetch(`${API_URL}/pages/${pageId}/join`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

export const leavePage = async (pageId: number): Promise<void> => {
    const token = getToken();
    const res = await fetch(`${API_URL}/pages/${pageId}/leave`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
}

export const getPosts = async (): Promise<PostsData> => {
    const token = getToken();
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

export const register = async (userData: RegisterData | null): Promise<string | undefined> => {
    const res = await fetch(`${"http://localhost:8080"}/auth/register`, {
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
        } catch {
            // Nothing here
        }

        throw new Error(message);
    }
    const data: AuthResponse = await res.json();
    return data.response;
}

export const login = async (credentials: LoginData): Promise<string> => {
    const res = await fetch(`${"http://localhost:8080"}/auth/login`, {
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

export const createPage = async (pageData: CreatePageData): Promise<PageData> => {
    const token = getToken();
    const res = await fetch(`${API_URL}/pages`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(pageData)
    });

    if (!res.ok) {
        let message = `Erreur HTTP : ${res.status}`;
        try {
            const json = await res.json();
            if (json.message) message = json.message;
            else if (json.details) {
                message = Object.entries(json.details)
                    .map(([key, value]) => `${key}: ${value}`)
                    .join(', ');
            }
        } catch { }

        throw new Error(message);
    }

    return res.json();
}

export const getPage = async (pageId: number): Promise<PageData> => {
    const token = getToken();
    const res = await fetch(`${API_URL}/pages/${pageId}`, {
        method: "GET",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}
